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
        await navigator.clipboard.writeText(output.textContent);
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
