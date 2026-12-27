const $ = (id) => document.getElementById(id);

function show(register) {
    $("track").classList.toggle("register", register);
    $("loginForm").inert = register;
    $("registerForm").inert = !register;
    $("message").textContent = "";
}

$("toRegister").onclick = (e) => { e.preventDefault(); show(true); };
$("toLogin").onclick = (e) => { e.preventDefault(); show(false); };

function finish(error) {
    if (error) $("message").textContent = error.message;
    else window.location.href = sessionStorage.getItem("keepDraft") ? "/" : "dashboard.html"
}

$("loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const { error } = await db.auth.signInWithPassword({
        email: $("loginEmail").value.trim(),
        password: $("loginPassword").value,
    });
    finish(error);
});

$("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("password").value !== $("confirm").value) {
        $("message").textContent = "Passwords do not match.";
        return;
    }
    const { error } = await db.auth.signUp({
        email: $("email").value.trim(),
        password: $("password").value,
        options: { data: { name: $("name").value.trim() } },
    });
    finish(error);
});
window.addEventListener("pageshow", () => {
    $("loginForm").reset();
    $("registerForm").reset();
});
window.addEventListener("pageshow", () => {
    $("loginForm").reset();
    $("registerForm").reset();
});
