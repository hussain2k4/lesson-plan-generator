const DRAFT = "slpDraft";
const fields = ["subject", "grade", "topic", "duration", "language", "objective", "outcome"];
const boxes = ["output", "quizOutput", "worksheetOutput"];
const $id = (id) => document.getElementById(id);

if (new URLSearchParams(location.search).has("new")) {
    localStorage.removeItem(DRAFT);
    history.replaceState(null, "", "/");
}
if (!sessionStorage.getItem("keepDraft")) localStorage.removeItem(DRAFT);
sessionStorage.removeItem("keepDraft");
const saved = JSON.parse(localStorage.getItem(DRAFT) || "null");
if (saved) {
    fields.forEach((id) => ($id(id).value = saved[id] || $id(id).value));
    document.querySelectorAll('input[name="bloom"]').forEach((c) => (c.checked = saved.bloom.includes(c.value)));
    boxes.forEach((id) => {
        $id(id).textContent = saved[id];
        $id(id).classList.toggle("hidden", !saved[id]);
    });
    resultSection.classList.remove("hidden");
}

function saveDraft() {
    const text = output.innerText.trim();
    if (generateBtn.disabled || !text || /^(Error:|Network error)/.test(text)) return;
    const data = {};
    fields.forEach((id) => (data[id] = $id(id).value));
    data.bloom = [...document.querySelectorAll('input[name="bloom"]:checked')].map((c) => c.value);
    boxes.forEach((id) => {
        const el = $id(id);
        const t = el.innerText.trim();
        data[id] = el.classList.contains("hidden") || /^(Error:|Network error|Please wait)/.test(t) ? "" : t;
    });
    localStorage.setItem(DRAFT, JSON.stringify(data));
}

new MutationObserver(saveDraft).observe(resultSection, {
    subtree: true, childList: true, characterData: true, attributes: true,
});
