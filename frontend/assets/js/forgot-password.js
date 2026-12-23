/* =========================================
   EAGLE ARENA — FORGOT PASSWORD
   Backend API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const forgotPasswordForm =
        document.getElementById("forgotPasswordForm");

    const emailInput = document.getElementById("email");
    const emailError = document.getElementById("emailError");
    const resetButton = document.getElementById("resetButton");
    const formMessage = document.getElementById("formMessage");

    if (!forgotPasswordForm || !emailInput || !emailError) {
        console.error(
            "Eagle Arena: Forgot password form elements are missing."
        );
        return;
    }

    /* =====================================
       SHOW MESSAGE
    ===================================== */

    function showMessage(message, type = "error") {
        if (!formMessage) return;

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
       FIELD ERROR HANDLING
    ===================================== */

    function setEmailError(message) {
        emailError.textContent = message;

        const wrapper = emailInput.closest(".input-wrapper");

        if (wrapper) {
            wrapper.classList.add("invalid");
        }
    }

    function clearEmailError() {
        emailError.textContent = "";

        const wrapper = emailInput.closest(".input-wrapper");

        if (wrapper) {
            wrapper.classList.remove("invalid");
        }
    }

    /* =====================================
       VALIDATE EMAIL
    ===================================== */

    function validateEmail() {
        const email = emailInput.value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {
            setEmailError("Email address is required.");
            return false;
        }

        if (!emailPattern.test(email)) {
            setEmailError("Enter a valid email address.");
            return false;
        }

        return true;
    }

    /* =====================================
       BUTTON LOADING STATE
    ===================================== */

    function setLoading(isLoading) {
        if (!resetButton) return;

        if (isLoading) {
            resetButton.disabled = true;
            resetButton.dataset.originalText =
                resetButton.innerHTML;

            resetButton.innerHTML =
                '<i class="fas fa-spinner fa-spin"></i> Sending...';
        } else {
            resetButton.disabled = false;

            if (resetButton.dataset.originalText) {
                resetButton.innerHTML =
                    resetButton.dataset.originalText;
            }
        }
    }

    /* =====================================
       CLEAR ERRORS WHEN TYPING
    ===================================== */

    emailInput.addEventListener("input", () => {
        clearEmailError();
        hideMessage();
    });

    /* =====================================
       PASSWORD RESET REQUEST
    ===================================== */

    forgotPasswordForm.addEventListener("submit", async event => {
        event.preventDefault();

        clearEmailError();
        hideMessage();

        if (!validateEmail()) {
            showMessage(
                "Please enter a valid email address.",
                "error"
            );
            return;
        }

        if (typeof API === "undefined" ||
            typeof API.post !== "function") {

            console.error("Eagle Arena: API service is unavailable.");

            showMessage(
                "Unable to connect to the server. Please try again later.",
                "error"
            );

            return;
        }

        const email = emailInput.value.trim();

        setLoading(true);

        try {
            await API.post(
                "/accounts/password-reset/",
                {
                    email: email
                }
            );

            showMessage(
                "If an account exists with this email address, password-reset instructions will be sent when email delivery is available.",
                "success"
            );

        } catch (error) {
            console.error(
                "Eagle Arena password reset error:",
                error
            );

            showMessage(
                "We couldn't process your request right now. Please try again later.",
                "error"
            );

        } finally {
            setLoading(false);
        }
    });

});