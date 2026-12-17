/* =========================================
   EAGLE ARENA — FORGOT PASSWORD
   Frontend Validation
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const forgotPasswordForm = document.getElementById("forgotPasswordForm");

    const emailInput = document.getElementById("email");

    const emailError = document.getElementById("emailError");

    const resetButton = document.getElementById("resetButton");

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
       CLEAR ERROR
    ===================================== */

    emailInput.addEventListener("input", () => {

        emailError.textContent = "";

        emailInput.closest(".input-wrapper").classList.remove("invalid");

        formMessage.hidden = true;

    });


    /* =====================================
       FORM SUBMISSION
    ===================================== */

    forgotPasswordForm.addEventListener("submit", event => {

        event.preventDefault();

        emailError.textContent = "";

        formMessage.hidden = true;

        emailInput.closest(".input-wrapper").classList.remove("invalid");


        if (!validateEmail()) {

            showMessage(
                "Please enter a valid email address.",
                "error"
            );

            return;

        }


        /*
           BACKEND NOT READY

           This is frontend validation only.

           No reset email is sent yet.
           Django password-reset API and email
           delivery will be connected later.
        */

        showMessage(
            "Your email address is valid. Password reset requests will be available when the backend is connected.",
            "success"
        );

    });

});