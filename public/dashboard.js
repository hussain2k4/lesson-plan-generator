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
        const body = document.createElement("div");
        body.style.whiteSpace = "pre-wrap";
        body.textContent = [row.lesson_plan, row.quiz, row.worksheet].filter(Boolean).join("\n\n");
        const del = document.createElement("button");
        del.textContent = "Delete";
        del.onclick = async () => {
            const { error } = await db.from("lesson_plans").delete().eq("id", row.id);
            if (error) alert(error.message);
            else load();
        };
            item.append(title, body, del);
            list.append(item);
    });
}

document.getElementById("logoutBtn").onclick = async () => {
    await db.auth.signOut();
    location.replace("login.html");
};

load();
