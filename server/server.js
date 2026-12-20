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

function buildPrompt({ subject, grade, topic, duration, objective, language }) {
    return `You are an expert teacher and curriculum designer.
    Create a detailed lesson plan using these details:

    - Subject: ${subject}
    - Grade: ${grade}
    - Topic: ${topic}
    - Duration: ${duration} minutes
    - Learning objective: ${objective || "Decide an appropriate objective"}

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
    const { subject, grade, topic, duration, objective, language } = req.body;

    if (!subject || !grade || !topic || !duration) {
        return res.status(400).json({ error: "Missing required fields" });
    }

    const prompt = buildPrompt({ subject, grade, topic, duration, objective, language });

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

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Using model: ${MODEL}`);
    console.log(API_KEY ? `API key loaded (length: ${API_KEY.length})` : "API key is MISSING");
});
