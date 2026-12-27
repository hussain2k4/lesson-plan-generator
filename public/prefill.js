const pick = JSON.parse(sessionStorage.getItem("nctbPick") || "null");
if (pick) {
    sessionStorage.removeItem("nctbPick");
    localStorage.removeItem("slpDraft"); // start a fresh lesson

    const get = (id) => document.getElementById(id);
    ["grade", "subject", "topic", "outcome"].forEach((id) => (get(id).value = pick[id]));

    const duration = get("duration");
    const language = get("language");
    language.add(new Option("Select language", ""), 0);
    [duration, language].forEach((field) => {
        field.value = "";
        field.required = true;
        field.classList.add("need");
        field.addEventListener("change", () => field.classList.toggle("need", !field.value));
    });

    const banner = document.createElement("div");
    banner.className = "nctb";
    banner.textContent = `🇧🇩 NCTB Mode · ${pick.grade} · ${pick.subject} · ${pick.topic}. Time ও Language বেছে নিয়ে Generate চাপুন।`;
    get("lessonForm").before(banner);
    duration.focus();
}
