document.getElementById("saveBtn").addEventListener("click", async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) {
        alert("Please login first.");
        window.open("login.html", "_blank"); // keeps this lesson open
        return;
    }
    const text = output.innerText.trim();
    if (generateBtn.disabled || !text || text.startsWith("Error:") || text.startsWith("Network error")) {
        alert("Please generate a lesson plan first.");
        return;
    }
    const val = (id) => document.getElementById(id).value.trim();
    const extra = (el) => {
        const t = el.innerText.trim();
        return el.classList.contains("hidden") || /^(Error:|Network error|Please wait)/.test(t) ? null : t;
    };
    const { error } = await db.from("lesson_plans").insert({
        topic: val("topic"),
                                                           subject: val("subject"),
                                                           grade: val("grade"),
                                                           lesson_plan: text,
                                                           quiz: extra(quizOutput),
                                                           worksheet: extra(worksheetOutput),
    });
    alert(error ? error.message : "Saved!");
});
