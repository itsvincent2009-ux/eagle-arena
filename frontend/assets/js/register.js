/* =========================================
   EAGLE ARENA — REGISTRATION PAGE
   Django Registration Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const registerForm = document.getElementById("registerForm");

    const usernameInput = document.getElementById("username");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const agreeTerms = document.getElementById("agreeTerms");

    const registerButton = document.getElementById("registerButton");
    const formMessage = document.getElementById("formMessage");

    if (
        !registerForm ||
        !usernameInput ||
        !emailInput ||
        !passwordInput ||
        !confirmPasswordInput ||
        !agreeTerms ||
        !registerButton
    ) {
        console.error("Eagle Arena: Registration form elements are missing.");
        return;
    }

    /* =====================================
       SHOW MESSAGE
    ===================================== */

    function showMessage(message, type = "error") {
        if (!formMessage) {
            console[type === "error" ? "error" : "log"](message);
            return;
        }

        formMessage.textContent = message;
        formMessage.className = `form-message ${type}`;
        formMessage.hidden = false;
    }

    function hideMessage() {
        if (formMessage) {
            formMessage.hidden = true;
            formMessage.textContent = "";
        }
    }

    /* =====================================
       FIELD ERRORS
    ===================================== */

    function setFieldError(input, errorId, message) {
        const errorElement = document.getElementById(errorId);
        const wrapper = input.closest(".input-wrapper");

        if (errorElement) {
            errorElement.textContent = message;
        }

        if (wrapper) {
            wrapper.classList.add("invalid");
        }
    }

    function clearFieldError(input, errorId) {
        const errorElement = document.getElementById(errorId);
        const wrapper = input.closest(".input-wrapper");

        if (errorElement) {
            errorElement.textContent = "";
        }

        if (wrapper) {
            wrapper.classList.remove("invalid");
        }
    }

    function clearAllErrors() {
        clearFieldError(usernameInput, "usernameError");
        clearFieldError(emailInput, "emailError");
        clearFieldError(passwordInput, "passwordError");
        clearFieldError(confirmPasswordInput, "confirmPasswordError");

        const termsError = document.getElementById("termsError");

        if (termsError) {
            termsError.textContent = "";
        }
    }

    /* =====================================
       PASSWORD VISIBILITY
    ===================================== */

    document.querySelectorAll("[data-toggle]").forEach(button => {
        button.addEventListener("click", () => {
            const input = document.getElementById(button.dataset.toggle);

            if (!input) return;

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
            if (termsError) {
                termsError.textContent =
                    "You must agree to the Terms and Conditions.";
            }

            return false;
        }

        if (termsError) {
            termsError.textContent = "";
        }

        return true;
    }

    /* =====================================
       CLEAR ERRORS WHEN TYPING
    ===================================== */

    usernameInput.addEventListener("input", () => {
        clearFieldError(usernameInput, "usernameError");
        hideMessage();
    });

    emailInput.addEventListener("input", () => {
        clearFieldError(emailInput, "emailError");
        hideMessage();
    });

    passwordInput.addEventListener("input", () => {
        clearFieldError(passwordInput, "passwordError");

        if (confirmPasswordInput.value) {
            validateConfirmPassword();
        }

        hideMessage();
    });

    confirmPasswordInput.addEventListener("input", () => {
        clearFieldError(confirmPasswordInput, "confirmPasswordError");
        hideMessage();
    });

    agreeTerms.addEventListener("change", () => {
        validateTerms();
        hideMessage();
    });

    /* =====================================
       HANDLE DJANGO VALIDATION ERRORS
    ===================================== */

    function displayServerErrors(errors) {
        if (!errors || typeof errors !== "object") {
            return;
        }

        const fieldMap = {
            username: {
                input: usernameInput,
                errorId: "usernameError"
            },

            email: {
                input: emailInput,
                errorId: "emailError"
            },

            password: {
                input: passwordInput,
                errorId: "passwordError"
            }
        };

        let displayedError = false;

        Object.entries(fieldMap).forEach(([field, config]) => {
            const messages = errors[field];

            if (messages) {
                const message = Array.isArray(messages)
                    ? messages.join(" ")
                    : String(messages);

                setFieldError(
                    config.input,
                    config.errorId,
                    message
                );

                displayedError = true;
            }
        });

        const generalErrors =
            errors.non_field_errors ||
            errors.detail ||
            errors.message;

        if (generalErrors) {
            const message = Array.isArray(generalErrors)
                ? generalErrors.join(" ")
                : String(generalErrors);

            showMessage(message, "error");
            displayedError = true;
        }

        if (!displayedError) {
            showMessage(
                "Unable to create your account. Please check your details.",
                "error"
            );
        }
    }

    /* =====================================
       REGISTRATION SUBMISSION
    ===================================== */

    registerForm.addEventListener("submit", async event => {
        event.preventDefault();

        hideMessage();
        clearAllErrors();

        // Validate every field.
        const usernameValid = validateUsername();
        const emailValid = validateEmail();
        const passwordValid = validatePassword();
        const confirmPasswordValid = validateConfirmPassword();
        const termsValid = validateTerms();

        const isValid =
            usernameValid &&
            emailValid &&
            passwordValid &&
            confirmPasswordValid &&
            termsValid;

        if (!isValid) {
            showMessage(
                "Please correct the highlighted fields.",
                "error"
            );

            return;
        }

        const originalHTML = registerButton.innerHTML;

        registerButton.disabled = true;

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

            if (!result || !result.success) {
                if (result && result.errors) {
                    displayServerErrors(result.errors);
                } else {
                    showMessage(
                        result?.message ||
                        "Unable to create your account. Please try again.",
                        "error"
                    );
                }

                return;
            }

            showMessage(
                "Account created successfully. Redirecting to login...",
                "success"
            );

            registerForm.reset();
            clearAllErrors();

            registerButton.disabled = true;

            setTimeout(() => {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            console.error("Registration error:", error);

            showMessage(
                "Something went wrong. Please try again.",
                "error"
            );

        } finally {
            if (!window.location.href.includes("login.html")) {
                registerButton.disabled = false;
                registerButton.innerHTML = originalHTML;
            }
        }
    });

});
