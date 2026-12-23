/* =========================================
   EAGLE ARENA — RESET PASSWORD
   Backend API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const form = document.getElementById("resetPasswordForm");

    const newPasswordInput = document.getElementById("newPassword");
    const confirmPasswordInput = document.getElementById("confirmPassword");

    const newPasswordError = document.getElementById("newPasswordError");
    const confirmPasswordError = document.getElementById("confirmPasswordError");

    const resetButton = document.getElementById("resetPasswordButton");
    const formMessage = document.getElementById("formMessage");

    if (
        !form ||
        !newPasswordInput ||
        !confirmPasswordInput ||
        !resetButton
    ) {
        console.error("Eagle Arena: Reset password form elements are missing.");
        return;
    }

    /* =====================================
       READ RESET CREDENTIALS
    ===================================== */

    const params = new URLSearchParams(window.location.search);

    const uid = params.get("uid");
    const token = params.get("token");

    const credentialsAvailable = Boolean(uid && token);

    if (!credentialsAvailable) {
        showMessage(
            "This password-reset link is incomplete. Please request a new password-reset email.",
            "error"
        );

        resetButton.disabled = true;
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
        if (!formMessage) return;

        formMessage.hidden = true;
        formMessage.textContent = "";
    }

    /* =====================================
       FIELD ERRORS
    ===================================== */

    function setFieldError(input, errorElement, message) {
        errorElement.textContent = message;

        const wrapper = input.closest(".input-wrapper");

        if (wrapper) {
            wrapper.classList.add("invalid");
        }
    }

    function clearFieldError(input, errorElement) {
        errorElement.textContent = "";

        const wrapper = input.closest(".input-wrapper");

        if (wrapper) {
            wrapper.classList.remove("invalid");
        }
    }

    function clearAllErrors() {
        clearFieldError(newPasswordInput, newPasswordError);

        clearFieldError(
            confirmPasswordInput,
            confirmPasswordError
        );
    }

    /* =====================================
       PASSWORD VALIDATION
    ===================================== */

    function validatePasswords() {
        clearAllErrors();

        const password = newPasswordInput.value;
        const confirmation = confirmPasswordInput.value;

        let valid = true;

        if (!password) {
            setFieldError(
                newPasswordInput,
                newPasswordError,
                "Please enter your new password."
            );

            valid = false;
        }

        if (!confirmation) {
            setFieldError(
                confirmPasswordInput,
                confirmPasswordError,
                "Please confirm your new password."
            );

            valid = false;
        }

        if (
            password &&
            confirmation &&
            password !== confirmation
        ) {
            setFieldError(
                confirmPasswordInput,
                confirmPasswordError,
                "Your passwords do not match."
            );

            valid = false;
        }

        return valid;
    }

    /* =====================================
       PASSWORD VISIBILITY
    ===================================== */

    document.querySelectorAll(".password-toggle").forEach(button => {

        button.addEventListener("click", () => {

            const targetId = button.dataset.target;
            const input = document.getElementById(targetId);

            if (!input) return;

            const showing = input.type === "text";

            input.type = showing ? "password" : "text";

            button.innerHTML = showing
                ? '<i class="far fa-eye"></i>'
                : '<i class="far fa-eye-slash"></i>';

            button.setAttribute(
                "aria-label",
                showing ? "Show password" : "Hide password"
            );

        });

    });

    /* =====================================
       BUTTON LOADING STATE
    ===================================== */

    function setLoading(isLoading) {

        if (isLoading) {

            resetButton.disabled = true;

            resetButton.dataset.originalHTML =
                resetButton.innerHTML;

            resetButton.innerHTML =
                '<i class="fas fa-spinner fa-spin"></i> Resetting password...';

        } else {

            resetButton.disabled = false;

            if (resetButton.dataset.originalHTML) {
                resetButton.innerHTML =
                    resetButton.dataset.originalHTML;
            }

        }

    }

    /* =====================================
       CLEAR ERRORS WHEN TYPING
    ===================================== */

    newPasswordInput.addEventListener("input", () => {
        clearFieldError(newPasswordInput, newPasswordError);
        hideMessage();
    });

    confirmPasswordInput.addEventListener("input", () => {
        clearFieldError(
            confirmPasswordInput,
            confirmPasswordError
        );

        hideMessage();
    });

    /* =====================================
       PASSWORD RESET REQUEST
    ===================================== */

    form.addEventListener("submit", async event => {

        event.preventDefault();

        hideMessage();

        if (!credentialsAvailable) {
            showMessage(
                "Your password-reset link is invalid. Please request another email.",
                "error"
            );

            return;
        }

        if (!validatePasswords()) {
            showMessage(
                "Please correct the errors in the form.",
                "error"
            );

            return;
        }

        if (
            typeof API === "undefined" ||
            typeof API.post !== "function"
        ) {
            console.error("Eagle Arena: API service is unavailable.");

            showMessage(
                "Unable to connect to the server. Please try again later.",
                "error"
            );

            return;
        }

        const password = newPasswordInput.value;

        const endpoint =
            `/accounts/password-reset-confirm/` +
            `${encodeURIComponent(uid)}/` +
            `${encodeURIComponent(token)}/`;

        setLoading(true);

        try {

            await API.post(endpoint, {
                new_password: password
            });

            form.reset();

            showMessage(
                "Your password has been reset successfully. You can now sign in using your new password.",
                "success"
            );

            form.querySelectorAll("input").forEach(input => {
                input.disabled = true;
            });

            document.querySelectorAll(".password-toggle").forEach(button => {
                button.disabled = true;
            });

            resetButton.style.display = "none";

        } catch (error) {

            console.error(
                "Eagle Arena password reset error:",
                error
            );

            let message =
                "We couldn't reset your password. Please try again.";

            if (error.status === 400) {
                message =
                    "Your reset link may have expired or your password does not meet the account security requirements. Request a new reset email if necessary.";
            } else if (error.status === 404) {
                message =
                    "The password-reset link is invalid. Please request a new email.";
            } else if (error.status >= 500) {
                message =
                    "The server is temporarily unavailable. Please try again later.";
            }

            showMessage(message, "error");

        } finally {

            if (!formMessage.classList.contains("success")) {
                setLoading(false);
            }

        }

    });

});