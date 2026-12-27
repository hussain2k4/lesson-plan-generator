const stage = document.getElementById("stage");
const path = document.getElementById("path");
const back = document.getElementById("backBtn");
const COLORS = ["#1e3a8a", "#15803d", "#b45309", "#7c3aed", "#be123c"];

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
}

function button(className, text, onClick) {
    const b = make("button", className, text);
    b.type = "button";
    b.onclick = onClick;
    return b;
}

function screen(title, goBack, content) {
    path.textContent = title;
    back.classList.toggle("hidden", !goBack);
    back.onclick = goBack;
    stage.replaceChildren(content);
}

function showClasses() {
    const grid = make("div", "class-grid");
    for (let n = 1; n <= 12; n++) {
        const card = button("class-card", `Class ${n}`, () => showBooks(n));
        if (!NCTB[n]) {
            card.disabled = true;
            card.append(make("small", "", "Coming Soon"));
        }
        grid.append(card);
    }
    screen("আপনার class বেছে নিন", null, grid);
}

function showBooks(cls) {
    const grid = make("div", "book-grid");
    Object.keys(NCTB[cls]).forEach((name, i) => {
        const card = button("book-card", "", () => showChapters(cls, name));
        const cover = make("div", "cover");
        cover.style.background = COLORS[i % COLORS.length];
        cover.append(make("strong", "", name), make("span", "", `Class ${cls}`));

        // real cover, if you add one later: covers/7-Science.jpg
        const img = make("img");
        img.alt = "";
        img.onerror = () => img.remove();
        img.src = `assets/covers/${cls}-${name}.jpg`;
        cover.append(img);

        card.append(cover, make("span", "book-name", name));
        grid.append(card);
    });
    screen(`Class ${cls} › বই বেছে নিন`, showClasses, grid);
}

function showChapters(cls, book) {
    const list = make("div", "chapter-list");
    Object.keys(NCTB[cls][book]).forEach((chapter, i) => {
        const item = button("chapter-item", "", () => showOutcomes(cls, book, chapter));
        item.append(make("b", "", String(i + 1)), make("span", "", chapter));
        list.append(item);
    });
    screen(`Class ${cls} › ${book} › অধ্যায় বেছে নিন`, () => showBooks(cls), list);
}

function showOutcomes(cls, book, chapter) {
    const wrap = make("div");
    const next = button("continue", "Continue →", () => {
        sessionStorage.setItem("nctbPick", JSON.stringify({
            grade: `class ${cls}`,
            subject: book,
            topic: chapter,
            outcome: [...wrap.querySelectorAll("input:checked")].map((c) => c.value).join("\n"),
        }));
        location.href = "/";
    });
    next.disabled = true;

    NCTB[cls][book][chapter].forEach((text) => {
        const label = make("label", "outcome-item");
        const check = make("input");
        check.type = "checkbox";
        check.value = text;
        check.disabled = text.startsWith("["); // placeholder, not real data yet
        label.append(check, make("span", "", text));
        wrap.append(label);
    });
    wrap.onchange = () => (next.disabled = !wrap.querySelector("input:checked"));
    wrap.append(next);
    screen(`${book} › ${chapter} › শিখনফল বেছে নিন`, () => showChapters(cls, book), wrap);
}

showClasses();
