
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const emailInput = document.getElementById("email");

// Get email passed from the registration page
const params = new URLSearchParams(window.location.search);

emailInput.value = params.get("email") || "";

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    loginMessage.textContent = "Signing in...";

    const email = emailInput.value.trim();
    const password = document.getElementById("password").value;

    try {
        const response = await fetch(
            "http://localhost:5000/api/auth/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        sessionStorage.setItem(
            "gadTechAccessToken",
            result.accessToken
        );

        sessionStorage.setItem(
            "gadTechRefreshToken",
            result.refreshToken
        );

        sessionStorage.setItem(
            "gadTechUserId",
            result.user.id
        );

        window.location.href = "dashboard.html";

    } catch (error) {
        loginMessage.textContent =
            error.message || "Login failed. Please try again.";
    }
});