/* =========================================
   EAGLE ARENA — LOGIN PAGE
   Frontend Validation
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const loginForm = document.getElementById("loginForm");

    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");

    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");

    const togglePassword = document.getElementById("togglePassword");

    const loginButton = document.getElementById("loginButton");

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
       CLEAR MESSAGES
    ===================================== */

    function clearMessages() {

        emailError.textContent = "";
        passwordError.textContent = "";

        emailInput.closest(".input-wrapper").classList.remove("invalid");

        passwordInput.closest(".input-wrapper").classList.remove("invalid");

        formMessage.hidden = true;

    }


    /* =====================================
       VALIDATE EMAIL
    ===================================== */

    function validateEmail() {

        const email = emailInput.value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!email) {

            emailError.textContent = "Email address is required.";

            emailInput.closest(".input-wrapper").classList.add("invalid");

            return false;

        }

        if (!emailPattern.test(email)) {

            emailError.textContent = "Enter a valid email address.";

            emailInput.closest(".input-wrapper").classList.add("invalid");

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

            passwordError.textContent = "Password is required.";

            passwordInput.closest(".input-wrapper").classList.add("invalid");

            return false;

        }

        return true;

    }


    /* =====================================
       TOGGLE PASSWORD VISIBILITY
    ===================================== */

    togglePassword.addEventListener("click", () => {

        const isPassword = passwordInput.type === "password";

        passwordInput.type = isPassword ? "text" : "password";

        togglePassword.innerHTML = isPassword
            ? '<i class="far fa-eye-slash"></i>'
            : '<i class="far fa-eye"></i>';

        togglePassword.setAttribute(
            "aria-label",
            isPassword ? "Hide password" : "Show password"
        );

    });


    /* =====================================
       CLEAR FIELD ERRORS
    ===================================== */

    emailInput.addEventListener("input", () => {

        emailError.textContent = "";

        emailInput.closest(".input-wrapper").classList.remove("invalid");

    });


    passwordInput.addEventListener("input", () => {

        passwordError.textContent = "";

        passwordInput.closest(".input-wrapper").classList.remove("invalid");

    });


    /* =====================================
       LOGIN FORM SUBMISSION
    ===================================== */

    loginForm.addEventListener("submit", event => {

        event.preventDefault();

        clearMessages();

        const emailValid = validateEmail();

        const passwordValid = validatePassword();


        if (!emailValid || !passwordValid) {

            showMessage(
                "Please correct the highlighted fields.",
                "error"
            );

            return;

        }


        /*
           BACKEND NOT READY

           This page currently validates the form.
           It does not authenticate users yet.

           We will connect this form to Victor's
           Django login endpoint when available.
        */

        showMessage(
            "Your details are valid. Account authentication will be available when the backend is connected.",
            "success"
        );

    });

});