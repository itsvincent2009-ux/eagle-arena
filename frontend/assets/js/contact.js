/* =========================================
   EAGLE ARENA — CONTACT PAGE
   Contact Form & FAQ Functionality
========================================= */

const Contact = (() => {

    "use strict";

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


        if (name.length < 2) {

            showFieldError("nameError", "Please enter your full name.");
            valid = false;

        }


        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            showFieldError("emailError", "Please enter a valid email address.");
            valid = false;

        }


        if (phone) {

            const digits = phone.replace(/\D/g, "");

            if (digits.length < 10 || digits.length > 15) {

                showFieldError("phoneError", "Please enter a valid phone number.");
                valid = false;

            }

        }


        if (!subject) {

            showFieldError("subjectError", "Please select an enquiry type.");
            valid = false;

        }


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

        if (!validateForm()) return;

        if (!window.API || typeof API.post !== "function") {

            showFormMessage(
                "The contact service is temporarily unavailable. Please try again later.",
                "error"
            );

            return;

        }

        const originalButtonText = submitButton
            ? submitButton.innerHTML
            : "";

        const payload = {
            name: document.getElementById("contactName").value.trim(),
            email: document.getElementById("contactEmail").value.trim(),
            subject: document.getElementById("contactSubject").value,
            message: messageInput.value.trim()
        };

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.innerHTML =
                    '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';
            }

            showFormMessage("Sending your message...", "info");

            const response = await API.post("/contact/", payload);

            showFormMessage(
                response?.message || "Your message has been sent successfully. Thank you for contacting Eagle Arena!",
                "success"
            );

            form.reset();

            if (characterCount) {
                characterCount.textContent = "0";
            }

        } catch (error) {

            console.error("Contact form submission failed:", error);

            showFormMessage(
                error.message || "Unable to send your message. Please try again.",
                "error"
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = originalButtonText;
            }

        }

    }


    /* =====================================
       FAQ ACCORDION
    ===================================== */

    function initializeFAQ() {

        const questions = document.querySelectorAll(".faq-question");

        questions.forEach(question => {

            question.addEventListener("click", () => {

                const currentItem = question.closest(".faq-item");

                if (!currentItem) return;

                const isOpen = currentItem.classList.contains("active");

                document.querySelectorAll(".faq-item").forEach(item => {

                    item.classList.remove("active");

                    const button = item.querySelector(".faq-question");

                    if (button) {
                        button.setAttribute("aria-expanded", "false");
                    }

                });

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

        if (form) {
            form.addEventListener("submit", handleSubmit);
        }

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