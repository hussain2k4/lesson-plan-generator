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

function buildPrompt({ subject, grade, topic, duration, objective, language, bloom }) {
    return `You are an expert teacher and curriculum designer.
    Create a detailed lesson plan using these details:

    - Subject: ${subject}
    - Grade: ${grade}
    - Topic: ${topic}
    - Duration: ${duration} minutes
    - Learning objective: ${objective || "Decide an appropriate objective"}
    - Bloom's Taxonomy levels: ${bloom?.length ? bloom.join(", ") + ". Label each objective and assessment question with its level." : "Choose suitable levels"}

    Use exactly these sections with clear headings:
    1. Learning Objectives
    2. Materials Needed
    3. Warm-up (with minutes)
    4. Main Activity (step-by-step, with minutes)
    5. Assessment (3 questions)
    6. Homework

    Make sure the total time matches ${duration} minutes.
    Write in plain text, no markdown symbols.
    Write the ENTIRE lesson plan, including all headings, in ${language || "English"}.
    If the language is Bangla, follow the Bangladesh national curriculum (NCTB) style and use examples familiar to students in Bangladesh.
    Write everything in your own original words. Do not copy or quote text from textbooks or any existing source.`;
}

app.post("/api/generate", async (req, res) => {
    const { subject, grade, topic, duration, objective, language, bloom } = req.body;

    if (!subject || !grade || !topic || !duration) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const prompt = buildPrompt({ subject, grade, topic, duration, objective, language, bloom });

    try {
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
            {
                method: "POST",
                headers: {
          "Authorization": `Bearer ${API_KEY}`,                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: MODEL,
                    messages: [{ role: "user", content: prompt }],
                    max_tokens: 4000,
                    temperature: 0.9,
                }),
            }
        );

        if (!response.ok) {
            const errText = await response.text();
            console.error("Gemini error:", response.status, errText);
            return res.status(500).json({
                error: `AI service error (${response.status}). Check server logs.`,
            });
        }

        const data = await response.json();
        const choice = data.choices?.[0];
        const lessonPlan = choice?.message?.content;

        if (!lessonPlan) {
            console.error("Empty AI response. finish_reason:", choice?.finish_reason);
            return res.status(500).json({
                error: `AI returned an empty answer (reason: ${choice?.finish_reason || "unknown"}). Please try again.`,
            });
        }

        res.json({ lessonPlan });
    } catch (err) {
        console.error("Server error:", err);
        res.status(500).json({ error: "Something went wrong." });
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
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
            {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${API_KEY}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    model: MODEL,
                    messages: [{ role: "user", content: prompt }],
                    max_tokens: 4000,
                }),
            }
        );

        if (!response.ok) {
            console.error("Gemini error:", response.status, await response.text());
            return res.status(500).json({ error: `AI service error (${response.status})` });
        }

        const data = await response.json();
        const quiz = data.choices?.[0]?.message?.content;
        if (!quiz) {
            return res.status(500).json({ error: "Empty answer. Please try again." });
        }
        res.json({ quiz });
    } catch (err) {
        console.error("Server error:", err);
        res.status(500).json({ error: "Something went wrong." });
    }
});
async function askGemini(prompt) {
    for (let attempt = 1; attempt <= 3; attempt++) {
        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
            {
                method: "POST",
                headers: { "Authorization": `Bearer ${API_KEY}`, "Content-Type": "application/json" },
                body: JSON.stringify({ model: MODEL, messages: [{ role: "user", content: prompt }], max_tokens: 4000 }),
            }
        );
        if (response.ok) {
            const data = await response.json();
            const text = data.choices?.[0]?.message?.content;
            if (text) return text;
        } else {
            console.error("Gemini error:", response.status, await response.text());
            if (response.status < 500 && response.status !== 429) break;
        }
        if (attempt < 3) await new Promise(r => setTimeout(r, attempt * 2000));
    }
    throw new Error("AI request failed");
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
