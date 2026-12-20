/* =========================================
   EAGLE ARENA — LOGIN PAGE
   Django Authentication Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    const loginForm = document.getElementById("loginForm");

    const usernameInput = document.getElementById("username");
    const passwordInput = document.getElementById("password");

    const usernameError = document.getElementById("usernameError");
    const passwordError = document.getElementById("passwordError");

    const togglePassword = document.getElementById("togglePassword");

    const loginButton = document.getElementById("loginButton");

    const formMessage = document.getElementById("formMessage");

    const rememberMe = document.getElementById("rememberMe");


    if (
        !loginForm ||
        !usernameInput ||
        !passwordInput ||
        !loginButton ||
        !formMessage ||
        typeof Auth === "undefined"
    ) {
        console.error("Login page initialization failed.");
        return;
    }


    /* =====================================
       SHOW MESSAGE
    ===================================== */

    function showMessage(message, type) {

        formMessage.textContent = message;

        formMessage.className = `form-message ${type}`;

        formMessage.hidden = false;
    }


    /* =====================================
       CLEAR MESSAGES
    ===================================== */

    function clearMessages() {

        if (usernameError) {
            usernameError.textContent = "";
        }

        if (passwordError) {
            passwordError.textContent = "";
        }

        usernameInput.closest(".input-wrapper")
            ?.classList.remove("invalid");

        passwordInput.closest(".input-wrapper")
            ?.classList.remove("invalid");

        formMessage.hidden = true;
    }


    /* =====================================
       VALIDATE USERNAME
    ===================================== */

    function validateUsername() {

        if (!usernameInput.value.trim()) {

            if (usernameError) {
                usernameError.textContent =
                    "Username is required.";
            }

            usernameInput.closest(".input-wrapper")
                ?.classList.add("invalid");

            return false;
        }

        return true;
    }


    /* =====================================
       VALIDATE PASSWORD
    ===================================== */

    function validatePassword() {

        if (!passwordInput.value) {

            if (passwordError) {
                passwordError.textContent =
                    "Password is required.";
            }

            passwordInput.closest(".input-wrapper")
                ?.classList.add("invalid");

            return false;
        }

        return true;
    }


    /* =====================================
       PASSWORD VISIBILITY
    ===================================== */

    if (togglePassword) {

        togglePassword.addEventListener("click", () => {

            const isPassword =
                passwordInput.type === "password";

            passwordInput.type =
                isPassword ? "text" : "password";

            togglePassword.innerHTML = isPassword
                ? '<i class="far fa-eye-slash"></i>'
                : '<i class="far fa-eye"></i>';

            togglePassword.setAttribute(
                "aria-label",
                isPassword ? "Hide password" : "Show password"
            );

        });

    }


    /* =====================================
       CLEAR ERRORS WHEN TYPING
    ===================================== */

    usernameInput.addEventListener("input", () => {

        if (usernameError) {
            usernameError.textContent = "";
        }

        usernameInput.closest(".input-wrapper")
            ?.classList.remove("invalid");

        formMessage.hidden = true;
    });


    passwordInput.addEventListener("input", () => {

        if (passwordError) {
            passwordError.textContent = "";
        }

        passwordInput.closest(".input-wrapper")
            ?.classList.remove("invalid");

        formMessage.hidden = true;
    });


    /* =====================================
       LOGIN SUBMISSION
    ===================================== */

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();

        clearMessages();

        const usernameValid = validateUsername();
        const passwordValid = validatePassword();

        if (!usernameValid || !passwordValid) {

            showMessage(
                "Please correct the highlighted fields.",
                "error"
            );

            return;
        }

        const originalHTML = loginButton.innerHTML;

        loginButton.disabled = true;

        loginButton.innerHTML = `
            <span>Signing in...</span>
            <i class="fas fa-spinner fa-spin"></i>
        `;

        try {

            const result = await Auth.login(
                usernameInput.value.trim(),
                passwordInput.value,
                rememberMe ? rememberMe.checked : false
            );

            if (!result.success) {

                showMessage(
                    result.message ||
                    "Unable to sign in. Check your details.",
                    "error"
                );

                return;
            }

            showMessage(
                "Login successful. Redirecting...",
                "success"
            );

            setTimeout(() => {
                window.location.href = "account.html";
            }, 700);

        } catch (error) {

            console.error("Login error:", error);

            showMessage(
                error.message ||
                "Something went wrong. Please try again.",
                "error"
            );

        } finally {

            loginButton.disabled = false;

            loginButton.innerHTML = originalHTML;
        }

    });

});
