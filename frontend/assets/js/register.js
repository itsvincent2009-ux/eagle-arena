/* =========================================
   EAGLE ARENA — REGISTRATION PAGE
   Frontend Validation
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const registerForm = document.getElementById("registerForm");

    const fullNameInput = document.getElementById("fullName");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");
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
       CLEAR ERROR
    ===================================== */

    function clearFieldError(inputId, errorId) {

        const input = document.getElementById(inputId);

        const error = document.getElementById(errorId);

        error.textContent = "";

        input.closest(".input-wrapper").classList.remove("invalid");

    }


    /* =====================================
       SHOW FIELD ERROR
    ===================================== */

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
       VALIDATE FULL NAME
    ===================================== */

    function validateFullName() {

        const name = fullNameInput.value.trim();

        if (!name) {

            setFieldError(
                fullNameInput,
                "fullNameError",
                "Full name is required."
            );

            return false;

        }

        if (name.length < 3) {

            setFieldError(
                fullNameInput,
                "fullNameError",
                "Please enter your full name."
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

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {

            setFieldError(
                emailInput,
                "emailError",
                "Email address is required."
            );

            return false;

        }

        if (!emailPattern.test(email)) {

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
       VALIDATE PHONE
    ===================================== */

    function validatePhone() {

        const phone = phoneInput.value.trim();

        const digits = phone.replace(/[\s()+-]/g, "");

        if (!phone) {

            setFieldError(
                phoneInput,
                "phoneError",
                "Phone number is required."
            );

            return false;

        }

        if (!/^\d{10,15}$/.test(digits)) {

            setFieldError(
                phoneInput,
                "phoneError",
                "Enter a valid phone number."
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

        if (!password) {

            setFieldError(
                passwordInput,
                "passwordError",
                "Password is required."
            );

            return false;

        }

        if (password.length < 8) {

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

        const password = passwordInput.value;

        const confirmPassword = confirmPasswordInput.value;

        if (!confirmPassword) {

            setFieldError(
                confirmPasswordInput,
                "confirmPasswordError",
                "Please confirm your password."
            );

            return false;

        }

        if (password !== confirmPassword) {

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

    fullNameInput.addEventListener("input", () => {
        clearFieldError("fullName", "fullNameError");
    });

    emailInput.addEventListener("input", () => {
        clearFieldError("email", "emailError");
    });

    phoneInput.addEventListener("input", () => {
        clearFieldError("phone", "phoneError");
    });

    passwordInput.addEventListener("input", () => {

        clearFieldError("password", "passwordError");

        if (confirmPasswordInput.value) {
            clearFieldError("confirmPassword", "confirmPasswordError");
        }

    });

    confirmPasswordInput.addEventListener("input", () => {
        clearFieldError("confirmPassword", "confirmPasswordError");
    });

    agreeTerms.addEventListener("change", () => {
        document.getElementById("termsError").textContent = "";
    });


    /* =====================================
       FORM SUBMISSION
    ===================================== */

    registerForm.addEventListener("submit", event => {

        event.preventDefault();

        formMessage.hidden = true;

        const fullNameValid = validateFullName();

        const emailValid = validateEmail();

        const phoneValid = validatePhone();

        const passwordValid = validatePassword();

        const confirmPasswordValid = validateConfirmPassword();

        const termsValid = validateTerms();


        if (
            !fullNameValid ||
            !emailValid ||
            !phoneValid ||
            !passwordValid ||
            !confirmPasswordValid ||
            !termsValid
        ) {

            showMessage(
                "Please correct the highlighted fields.",
                "error"
            );

            return;

        }


        /*
           BACKEND NOT READY

           This form currently performs frontend
           validation only.

           Do not store passwords in localStorage.

           Django registration API integration
           will be added when Victor completes
           the backend.
        */

        showMessage(
            "Your information is valid. Account creation will be available when the backend is connected.",
            "success"
        );

    });

});