/* =========================================
   EAGLE ARENA — CONTACT PAGE
   Contact Form & FAQ Functionality
========================================= */

const Contact = (() => {

    /* =====================================
       ELEMENTS
    ===================================== */

    const form = document.getElementById("contactFormElement");

    const submitButton = document.getElementById("submitButton");

    const formMessage = document.getElementById("formMessage");

    const messageInput = document.getElementById("contactMessage");

    const characterCount = document.getElementById("characterCount");


    /* =====================================
       DISPLAY FIELD ERROR
    ===================================== */

    function showFieldError(elementId, message) {

        const element = document.getElementById(elementId);

        if (element) {
            element.textContent = message;
        }

    }


    /* =====================================
       CLEAR ERRORS
    ===================================== */

    function clearErrors() {

        document.querySelectorAll(".field-error").forEach(element => {
            element.textContent = "";
        });

        if (formMessage) {
            formMessage.textContent = "";
            formMessage.className = "form-message";
        }

    }


    /* =====================================
       DISPLAY FORM MESSAGE
    ===================================== */

    function showFormMessage(message, type) {

        if (!formMessage) return;

        formMessage.textContent = message;

        formMessage.className = "form-message " + type;

    }


    /* =====================================
       CHARACTER COUNTER
    ===================================== */

    function initializeCharacterCounter() {

        if (!messageInput || !characterCount) return;

        messageInput.addEventListener("input", () => {

            characterCount.textContent = messageInput.value.length;

        });

    }


    /* =====================================
       VALIDATE CONTACT FORM
    ===================================== */

    function validateForm() {

        clearErrors();

        let valid = true;

        const name = document.getElementById("contactName").value.trim();

        const email = document.getElementById("contactEmail").value.trim();

        const phone = document.getElementById("contactPhone").value.trim();

        const subject = document.getElementById("contactSubject").value;

        const message = messageInput.value.trim();


        // NAME
        if (name.length < 2) {

            showFieldError(
                "nameError",
                "Please enter your full name."
            );

            valid = false;

        }


        // EMAIL
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            showFieldError(
                "emailError",
                "Please enter a valid email address."
            );

            valid = false;

        }


        // PHONE (OPTIONAL)
        if (phone) {

            const digits = phone.replace(/\D/g, "");

            if (digits.length < 10 || digits.length > 15) {

                showFieldError(
                    "phoneError",
                    "Please enter a valid phone number."
                );

                valid = false;

            }

        }


        // SUBJECT
        if (!subject) {

            showFieldError(
                "subjectError",
                "Please select an enquiry type."
            );

            valid = false;

        }


        // MESSAGE
        if (message.length < 10) {

            showFieldError(
                "messageError",
                "Your message must contain at least 10 characters."
            );

            valid = false;

        }

        return valid;

    }


    /* =====================================
       SUBMIT CONTACT FORM
    ===================================== */

    async function handleSubmit(event) {

        event.preventDefault();

        if (!validateForm()) {
            return;
        }


        /*
            BACKEND NOT CONNECTED YET

            The contact form is currently frontend-only.

            Do not display a successful submission message
            until the Django contact endpoint is available.
        */

        showFormMessage(
            "Your message has been validated, but it has not been sent yet. Contact form submission will be available when the backend is connected.",
            "info"
        );

    }


    /* =====================================
       FAQ ACCORDION
    ===================================== */

    function initializeFAQ() {

        const questions = document.querySelectorAll(".faq-question");

        questions.forEach(question => {

            question.addEventListener("click", () => {

                const currentItem = question.closest(".faq-item");

                const isOpen = currentItem.classList.contains("active");


                // Close all FAQ items
                document.querySelectorAll(".faq-item").forEach(item => {

                    item.classList.remove("active");

                    const button = item.querySelector(".faq-question");

                    if (button) {
                        button.setAttribute("aria-expanded", "false");
                    }

                });


                // Open selected item
                if (!isOpen) {

                    currentItem.classList.add("active");

                    question.setAttribute("aria-expanded", "true");

                }

            });

        });

    }


    /* =====================================
       INITIALIZE CONTACT PAGE
    ===================================== */

    function init() {

        if (!form) return;

        form.addEventListener("submit", handleSubmit);

        initializeCharacterCounter();

        initializeFAQ();

    }


    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {
        init,
        validateForm
    };

})();


/* =========================================
   START CONTACT PAGE
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    Contact.init();

});