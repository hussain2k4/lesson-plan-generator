const form = document.getElementById("lessonForm");
const generateBtn = document.getElementById("generateBtn");
const resultSection = document.getElementById("result");
const output = document.getElementById("output");
const copyBtn = document.getElementById("copyBtn");
const pdfBtn = document.getElementById("pdfBtn");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
        subject: document.getElementById("subject").value.trim(),
                      grade: document.getElementById("grade").value.trim(),
                      topic: document.getElementById("topic").value.trim(),
                      duration: document.getElementById("duration").value,
                      objective: document.getElementById("objective").value.trim(),
                      language: document.getElementById("language").value,
                      bloom:[...document.querySelectorAll('input[name="bloom"]:checked')].map(c => c.value),
                      outcome: document.getElementById("outcome").value.trim(),
    };

    generateBtn.disabled = true;
    generateBtn.textContent = "Generating...";
    resultSection.classList.remove("hidden");
    output.textContent = "Please wait, creating your lesson plan...";

    try {
        const res = await fetch("/api/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
        });

        const data = await res.json();

        if (!res.ok) {
            output.textContent = "Error: " + (data.error || "Something went wrong.");
        } else {
            output.textContent = data.lessonPlan;
        }
    } catch (err) {
        output.textContent = "Network error. Is the server running?";
    } finally {
        generateBtn.disabled = false;
        generateBtn.textContent = "Generate Lesson Plan";
    }
});

copyBtn.addEventListener("click", async () => {
    try {
        const parts = [output, ...document.querySelectorAll("#quizOutput:not(.hidden), #worksheetOutput:not(.hidden)")];
        await navigator.clipboard.writeText(parts.map(el => el.innerText.trim()).join("\n\n"));
        copyBtn.textContent = "Copied!";
        setTimeout(() => (copyBtn.textContent = "Copy"), 1500);
    } catch (err) {
        alert("Copy failed. Please select the text and copy manually.");
    }
});

pdfBtn.addEventListener("click", () => {
    const oldTitle = document.title;
    const topic = document.getElementById("topic").value.trim() || "lesson-plan";
    document.title = "Lesson Plan - " + topic;
    window.print();
    document.title = oldTitle;
});
const quizBtn = document.getElementById("quizBtn");
const quizOutput = document.getElementById("quizOutput");

// Clear the old quiz when a new lesson is generated
form.addEventListener("submit", () => {
    quizOutput.textContent = "";
    quizOutput.classList.add("hidden");
});

quizBtn.addEventListener("click", async () => {
    const lessonPlan = output.innerText.trim();
    if (generateBtn.disabled || !lessonPlan || lessonPlan.startsWith("Error:") || lessonPlan.startsWith("Network error")) {
        alert("Please generate a lesson plan first.");
        return;
    }

    quizBtn.disabled = true;
    quizBtn.textContent = "Creating...";
    quizOutput.classList.remove("hidden");
    quizOutput.textContent = "Please wait, creating your quiz...";

    try {
        const res = await fetch("/api/quiz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                lessonPlan,
                language: document.getElementById("language").value,
            }),
        });
        const data = await res.json();
        quizOutput.textContent = res.ok ? data.quiz : "Error: " + data.error;
    } catch (err) {
        quizOutput.textContent = "Network error. Please try again.";
    } finally {
        quizBtn.disabled = false;
        quizBtn.textContent = "Create Quiz";
    }
});
const worksheetBtn = document.getElementById("worksheetBtn");
const worksheetOutput = document.getElementById("worksheetOutput");

form.addEventListener("submit", () => {
    worksheetOutput.textContent = "";
    worksheetOutput.classList.add("hidden");
});

worksheetBtn.addEventListener("click", async () => {
    const lessonPlan = output.innerText.trim();
    if (generateBtn.disabled || !lessonPlan || lessonPlan.startsWith("Error:") || lessonPlan.startsWith("Network error")) {
        alert("Please generate a lesson plan first.");
        return;
    }

    worksheetBtn.disabled = true;
    worksheetBtn.textContent = "Creating...";
    worksheetOutput.classList.remove("hidden");
    worksheetOutput.textContent = "Please wait, creating your worksheet...";

    try {
        const res = await fetch("/api/worksheet", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lessonPlan, language: document.getElementById("language").value }),
        });
        const data = await res.json();
        worksheetOutput.textContent = res.ok ? data.worksheet : "Error: " + data.error;
    } catch (err) {
        worksheetOutput.textContent = "Network error. Please try again.";
    } finally {
        worksheetBtn.disabled = false;
        worksheetBtn.textContent = "Create Worksheet";
    }
});
