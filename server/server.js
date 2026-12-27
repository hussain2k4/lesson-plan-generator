require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const API_KEY = (process.env.GEMINI_API_KEY || "").trim().replace(/^["']|["']$/g, "");

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "..", "public")));

function buildPrompt({ subject, grade, topic, duration, objective, language, bloom, outcome }) {
    return `You are an expert teacher and curriculum designer.
    Create a detailed lesson plan using these details:

    - Subject: ${subject}
    - Grade: ${grade}
    - Topic: ${topic}
    - Duration: ${duration} minutes
    - Learning objective: ${objective || "Decide an appropriate objective"}
    - NCTB learning outcome given by the teacher: ${outcome || "Not provided"}. If provided, align the objectives, activities and assessment with it. Do not invent curriculum codes or page references.
    - Bloom's Taxonomy levels: ${bloom?.length ? bloom.join(", ") + ". Label each objective and assessment question with its level." : "Choose suitable levels"}

    Use exactly these sections with clear headings:
    1. Learning Objectives
    2. Materials Needed
    3. Warm-up (with minutes)
    4. Main Activity (step-by-step, with minutes)
    5. Assessment (3 questions)
    6. Homework
    ${outcome ? "Add a final section titled NCTB Outcome Alignment (translate the title if needed). Repeat the teacher's outcome, then list which activity and which assessment question address it. State honestly if any part is not covered." : ""}
    Make sure the total time matches ${duration} minutes.
    Write in plain text, no markdown symbols.
    Write the ENTIRE lesson plan, including all headings, in ${language || "English"}.
    If the language is Bangla, follow the Bangladesh national curriculum (NCTB) style and use examples familiar to students in Bangladesh.
    Write everything in your own original words. Do not copy or quote text from textbooks or any existing source.`;
}

app.post("/api/generate", async (req, res) => {
    const { subject, grade, topic, duration, objective, language, bloom, outcome } = req.body;

    if (!subject || !grade || !topic || !duration) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const prompt = buildPrompt({ subject, grade, topic, duration, objective, language, bloom, outcome });

    try {
        res.json({ lessonPlan: await askGemini(prompt, 0.9) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "AI is busy. Please try again." });
    }
});

app.post("/api/quiz", async (req, res) => {
    const { lessonPlan, language } = req.body;
    if (!lessonPlan) {
        return res.status(400).json({ error: "Lesson plan is required" });
    }

    const prompt = `Create a quiz based only on the lesson plan below.
    Include 5 MCQs (options labelled ক, খ, গ, ঘ if Bangla, otherwise A-D) and 3 short questions, matching its learning objectives.
    Put the answer key at the end.
    Write in plain text, no markdown symbols, entirely in ${language || "English"}.

    Lesson plan:
    ${lessonPlan}`;

    try {
        res.json({ quiz: await askGemini(prompt) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "AI is busy. Please try again." });
    }
});
const MODELS = [...new Set([MODEL, "gemini-3.5-flash-lite", "gemini-3.8-flash"])];

async function askGemini(prompt, temperature = 0.7) {
    for (const model of MODELS) {
        for (let attempt = 1; attempt <= 2; attempt++) {
            try {
                const response = await fetch(
                    "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
                    {
                        method: "POST",
                        headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
                        body: JSON.stringify({ model, messages: [{ role: "user", content: prompt }], max_tokens: 4000, temperature }),
                                             signal: AbortSignal.timeout(40000),
                    }
                );
                if (response.ok) {
                    const data = await response.json();
                    const text = data.choices?.[0]?.message?.content;
                    if (text) return text;
                } else {
                    console.error(model, response.status, await response.text());
                    if (response.status < 500) break; // try the next model
                }
            } catch (err) {
                console.error(model, err.message);
            }
            if (attempt < 2) await new Promise((r) => setTimeout(r, 2000));
        }
    }
    throw new Error("All models failed");
}

app.post("/api/worksheet", async (req, res) => {
    const { lessonPlan, language } = req.body;
    if (!lessonPlan) return res.status(400).json({ error: "Lesson plan is required" });

    const prompt = `Create a student worksheet based only on the lesson plan below.
    Include one individual activity, one group activity and 5 practice exercises.
    Leave blank lines for answers. Put the answer key at the end.
    Write in plain text, no markdown symbols, entirely in ${language || "English"}.

    Lesson plan:
    ${lessonPlan}`;

    try {
        res.json({ worksheet: await askGemini(prompt) });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "AI is busy. Please try again." });
    }
});
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Using model: ${MODEL}`);
    console.log(API_KEY ? `API key loaded (length: ${API_KEY.length})` : "API key is MISSING");
});
