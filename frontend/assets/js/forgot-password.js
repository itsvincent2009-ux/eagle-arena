/* =========================================
   EAGLE ARENA — FORGOT PASSWORD
   Frontend Validation
   Backend Integration Pending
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
        console.error("Eagle Arena: Forgot password form elements are missing.");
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
       CLEAR ERRORS WHEN TYPING
    ===================================== */

    emailInput.addEventListener("input", () => {
        clearEmailError();
        hideMessage();
    });

    /* =====================================
       FORM SUBMISSION
    ===================================== */

    forgotPasswordForm.addEventListener("submit", event => {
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

        /*
           BACKEND INTEGRATION PENDING

           No password-reset request is sent.

           Django password-reset endpoint and
           email delivery must be confirmed
           before implementing this feature.
        */

        showMessage(
            "Your email address is valid. Password reset requests will be available when the backend is connected.",
            "success"
        );
    });

});
