const list = document.getElementById("list");

async function load() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return location.replace("login.html");
    document.getElementById("welcome").textContent =
    "Welcome, " + (session.user.user_metadata.name || session.user.email);

    const { data, error } = await db.from("lesson_plans")
    .select("*").order("created_at", { ascending: false });
    if (error) return (list.textContent = error.message);

    list.textContent = data.length ? "" : "No saved lessons yet.";
    data.forEach((row) => {
        const item = document.createElement("details");
        const title = document.createElement("summary");
        title.textContent = `${row.topic} (${row.subject}, ${row.grade})`;
        const date = document.createElement("small");
        date.textContent = new Date(row.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
        title.append(date);
        item.append(title);

        const boxes = {};
        ["lesson_plan", "quiz", "worksheet"].forEach((key) => {
            if (!row[key]) return;
            const box = document.createElement("div");
            box.className = "part";
            box.textContent = row[key];
            boxes[key] = box;
            item.append(box);
        });

        const button = (text, cls, onClick) => {
            const b = document.createElement("button");
            b.type = "button";
            b.textContent = text;
            b.className = cls;
            b.onclick = onClick;
            return b;
        };

        let editing = false;
        const editBtn = button("Edit", "btn-light", async () => {
            if (editing) {
                const changes = {};
                for (const key in boxes) changes[key] = boxes[key].innerText.trim();
                editBtn.disabled = true;
                const { error } = await db.from("lesson_plans").update(changes).eq("id", row.id);
                editBtn.disabled = false;
                if (error) return alert(error.message);
            }
            editing = !editing;
            editBtn.textContent = editing ? "Save Changes" : "Edit";
            Object.values(boxes).forEach((b) => (b.contentEditable = editing ? "plaintext-only" : "false"));
        });

        const pdfBtn = button("Download PDF", "btn-light", () => {
            item.classList.add("print-me");
            document.body.classList.add("print-one");
            window.print();
        });

        const delBtn = button("Delete", "btn-danger", async () => {
            if (!confirm("Delete this lesson?")) return;
            const { error } = await db.from("lesson_plans").delete().eq("id", row.id);
            if (error) alert(error.message);
            else load();
        });

            const actions = document.createElement("div");
            actions.className = "actions";
            actions.append(editBtn, pdfBtn, delBtn);
            item.append(actions);
            list.append(item);
    });
}

document.getElementById("logoutBtn").onclick = async () => {
    await db.auth.signOut();
    localStorage.removeItem("slpDraft");
    location.replace("login.html");
};

load();
window.addEventListener("afterprint", () => {
    document.body.classList.remove("print-one");
    document.querySelector(".print-me")?.classList.remove("print-me");
});
