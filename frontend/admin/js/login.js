document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");
    const loginMessage = document.getElementById("loginMessage");
    const loginButton = document.getElementById("loginButton");

    if (!loginForm) {
        console.error("Login form not found.");
        return;
    }

    loginForm.addEventListener("submit", async function (e) {

        e.preventDefault();

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        loginMessage.textContent = "Checking login details...";
        loginMessage.style.color = "#a78bfa";

        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";

        try {

            const response = await fetch("http://localhost:5000/api/admin/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Invalid username or password.");
            }

            localStorage.setItem("adminToken", result.token);
            localStorage.setItem("adminUsername", result.username || username);

            loginMessage.textContent = "Login successful! Redirecting...";
            loginMessage.style.color = "#8df0ae";

            setTimeout(function () {
                window.location.href = "dashboard.html";
            }, 700);

        } catch (error) {

            console.error("Login error:", error);

            loginMessage.textContent = error.message || "Unable to connect to server.";
            loginMessage.style.color = "#ff8585";

        } finally {

            loginButton.disabled = false;
            loginButton.textContent = "Login";

        }

    });

});