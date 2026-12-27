const el = (id) => document.getElementById(id);
const cls = el("cls"), book = el("book"), chapter = el("chapter");
const box = el("outcomes"), next = el("nextBtn");

function fill(select, placeholder, items) {
    select.replaceChildren(new Option(placeholder, ""));
    items.forEach(([text, value, off]) => {
        const o = new Option(text, value);
        o.disabled = off;
        select.add(o);
    });
}

function resetOutcomes() {
    box.textContent = "আগে অধ্যায় বেছে নিন।";
    next.disabled = true;
}

fill(cls, "Select class", Array.from({ length: 12 }, (_, i) => {
    const n = i + 1;
    return [NCTB[n] ? `Class ${n}` : `Class ${n} (Coming Soon)`, n, !NCTB[n]];
}));
fill(book, "Select book", []);
fill(chapter, "Select chapter", []);

cls.onchange = () => {
    fill(book, "Select book", Object.keys(NCTB[cls.value] || {}).map((b) => [b, b]));
    fill(chapter, "Select chapter", []);
    book.disabled = !cls.value;
    chapter.disabled = true;
    resetOutcomes();
};

book.onchange = () => {
    fill(chapter, "Select chapter", Object.keys(NCTB[cls.value][book.value] || {}).map((c) => [c, c]));
    chapter.disabled = !book.value;
    resetOutcomes();
};

chapter.onchange = () => {
    resetOutcomes();
    if (!chapter.value) return;
    box.textContent = "";
    NCTB[cls.value][book.value][chapter.value].forEach((text) => {
        const label = document.createElement("label");
        label.className = "outcome-item";
        const check = document.createElement("input");
        check.type = "checkbox";
        check.value = text;
        check.disabled = text.startsWith("["); // placeholder, not real data yet
        label.append(check, " " + text);
        box.append(label);
    });
};

box.onchange = () => (next.disabled = !box.querySelector("input:checked"));

next.onclick = () => {
    sessionStorage.setItem("nctbPick", JSON.stringify({
        grade: `class ${cls.value}`,
        subject: book.value,
        topic: chapter.value,
        outcome: [...box.querySelectorAll("input:checked")].map((c) => c.value).join("\n"),
    }));
    location.href = "/";
};
