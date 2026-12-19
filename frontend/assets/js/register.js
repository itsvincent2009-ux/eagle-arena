/* =========================================
   EAGLE ARENA — REGISTRATION PAGE
   Django Registration Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const registerForm = document.getElementById("registerForm");

    const usernameInput = document.getElementById("username");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const agreeTerms = document.getElementById("agreeTerms");

    const registerButton = document.getElementById("registerButton");
    const formMessage = document.getElementById("formMessage");


    /* =====================================
       SHOW MESSAGE
    ===================================== */

    function showMessage(message, type) {

        formMessage.textContent = message;
        formMessage.className = `form-message ${type}`;
        formMessage.hidden = false;

    }


    /* =====================================
       FIELD ERRORS
    ===================================== */

    function clearFieldError(input, errorId) {

        document.getElementById(errorId).textContent = "";

        input.closest(".input-wrapper").classList.remove("invalid");

    }


    function setFieldError(input, errorId, message) {

        document.getElementById(errorId).textContent = message;

        input.closest(".input-wrapper").classList.add("invalid");

    }


    /* =====================================
       PASSWORD VISIBILITY
    ===================================== */

    document.querySelectorAll("[data-toggle]").forEach(button => {

        button.addEventListener("click", () => {

            const input = document.getElementById(button.dataset.toggle);

            const showPassword = input.type === "password";

            input.type = showPassword ? "text" : "password";

            button.innerHTML = showPassword
                ? '<i class="far fa-eye-slash"></i>'
                : '<i class="far fa-eye"></i>';

            button.setAttribute(
                "aria-label",
                showPassword ? "Hide password" : "Show password"
            );

        });

    });


    /* =====================================
       VALIDATE USERNAME
    ===================================== */

    function validateUsername() {

        const username = usernameInput.value.trim();

        if (!username) {

            setFieldError(
                usernameInput,
                "usernameError",
                "Username is required."
            );

            return false;
        }

        if (username.length < 3) {

            setFieldError(
                usernameInput,
                "usernameError",
                "Username must contain at least 3 characters."
            );

            return false;
        }

        return true;
    }


    /* =====================================
       VALIDATE EMAIL
    ===================================== */

    function validateEmail() {

        const email = emailInput.value.trim();

        const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email || !pattern.test(email)) {

            setFieldError(
                emailInput,
                "emailError",
                "Enter a valid email address."
            );

            return false;
        }

        return true;
    }


    /* =====================================
       VALIDATE PASSWORD
    ===================================== */

    function validatePassword() {

        const password = passwordInput.value;

        if (!password || password.length < 8) {

            setFieldError(
                passwordInput,
                "passwordError",
                "Password must contain at least 8 characters."
            );

            return false;
        }

        return true;
    }


    /* =====================================
       CONFIRM PASSWORD
    ===================================== */

    function validateConfirmPassword() {

        if (!confirmPasswordInput.value) {

            setFieldError(
                confirmPasswordInput,
                "confirmPasswordError",
                "Please confirm your password."
            );

            return false;
        }

        if (passwordInput.value !== confirmPasswordInput.value) {

            setFieldError(
                confirmPasswordInput,
                "confirmPasswordError",
                "Passwords do not match."
            );

            return false;
        }

        return true;
    }


    /* =====================================
       VALIDATE TERMS
    ===================================== */

    function validateTerms() {

        const termsError = document.getElementById("termsError");

        if (!agreeTerms.checked) {

            termsError.textContent =
                "You must agree to the Terms and Conditions.";

            return false;
        }

        termsError.textContent = "";

        return true;
    }


    /* =====================================
       CLEAR ERRORS WHEN TYPING
    ===================================== */

    usernameInput.addEventListener("input", () => {
        clearFieldError(usernameInput, "usernameError");
    });

    emailInput.addEventListener("input", () => {
        clearFieldError(emailInput, "emailError");
    });

    passwordInput.addEventListener("input", () => {

        clearFieldError(passwordInput, "passwordError");

        if (confirmPasswordInput.value) {
            clearFieldError(confirmPasswordInput, "confirmPasswordError");
        }

    });

    confirmPasswordInput.addEventListener("input", () => {
        clearFieldError(confirmPasswordInput, "confirmPasswordError");
    });

    agreeTerms.addEventListener("change", () => {
        document.getElementById("termsError").textContent = "";
    });


    /* =====================================
       REGISTRATION SUBMISSION
    ===================================== */

    registerForm.addEventListener("submit", async event => {

        event.preventDefault();

        formMessage.hidden = true;

        const valid =
            validateUsername() &&
            validateEmail() &&
            validatePassword() &&
            validateConfirmPassword() &&
            validateTerms();

        if (!valid) {

            showMessage(
                "Please correct the highlighted fields.",
                "error"
            );

            return;
        }

        registerButton.disabled = true;

        const originalHTML = registerButton.innerHTML;

        registerButton.innerHTML = `
            <span>Creating account...</span>
            <i class="fas fa-spinner fa-spin"></i>
        `;

        try {

            const result = await Auth.register({

                username: usernameInput.value.trim(),
                email: emailInput.value.trim(),
                password: passwordInput.value

            });

            if (!result.success) {

                showMessage(
                    result.message || "Unable to create your account.",
                    "error"
                );

                return;
            }

            showMessage(
                "Account created successfully. Redirecting to login...",
                "success"
            );

            registerForm.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {

            showMessage(
                "Something went wrong. Please try again.",
                "error"
            );

        } finally {

            registerButton.disabled = false;
            registerButton.innerHTML = originalHTML;

        }

    });

});
