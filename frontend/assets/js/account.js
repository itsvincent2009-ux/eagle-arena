/* =========================================
   EAGLE ARENA — CUSTOMER ACCOUNT
   Django REST API + SimpleJWT
========================================= */

const Account = (() => {

    let currentUser = null;
    let originalProfile = {};
    let initialized = false;

    /* =====================================
       MESSAGES
    ===================================== */

    function showMessage(message, type = "info") {

        if (
            typeof Utils !== "undefined" &&
            typeof Utils.showToast === "function"
        ) {
            Utils.showToast(message, type);
        } else {
            console.log(message);
        }

    }

    function showProfileMessage(message, type = "info") {

        const profileMessage = document.getElementById("profileMessage");

        if (!profileMessage) {
            showMessage(message, type);
            return;
        }

        profileMessage.textContent = message;
        profileMessage.className = "form-message";
        profileMessage.classList.add(type);

    }

    /* =====================================
       DISPLAY CUSTOMER INFORMATION
    ===================================== */

    function displayProfile(user) {

        if (!user) return;

        currentUser = user;

        const name = user.name || user.username || "Customer";
        const email = user.email || "";
        const phone = user.phone || "";

        // Sidebar and welcome information
        document.querySelectorAll("[data-user-name]").forEach(element => {
            element.textContent = name;
        });

        document.querySelectorAll("[data-user-email]").forEach(element => {
            element.textContent = email || "Email not available";
        });

        // Overview information
        const overviewName = document.getElementById("overviewName");
        const overviewEmail = document.getElementById("overviewEmail");
        const overviewPhone = document.getElementById("overviewPhone");

        if (overviewName) overviewName.textContent = name;

        if (overviewEmail) {
            overviewEmail.textContent = email || "Not provided";
        }

        if (overviewPhone) {
            overviewPhone.textContent = phone || "Not provided";
        }

        // Profile form
        const fullNameInput = document.getElementById("fullName");
        const emailInput = document.getElementById("profileEmail");
        const phoneInput = document.getElementById("profilePhone");

        if (fullNameInput) fullNameInput.value = name;
        if (emailInput) emailInput.value = email;
        if (phoneInput) phoneInput.value = phone;

        saveOriginalProfile();

    }

    /* =====================================
       SAVE ORIGINAL PROFILE VALUES
    ===================================== */

    function saveOriginalProfile() {

        originalProfile = {

            fullName: document.getElementById("fullName")?.value || "",
            email: document.getElementById("profileEmail")?.value || "",
            phone: document.getElementById("profilePhone")?.value || ""

        };

    }

    /* =====================================
       LOAD CUSTOMER INFORMATION
       Uses Auth.getUser()
       No profile endpoint exists yet.
    ===================================== */

    async function loadProfile() {

        if (!Auth.requireLogin()) return null;

        const user = Auth.getUser();

        if (!user) {

            showMessage(
                "Unable to retrieve your account information. Please log in again.",
                "error"
            );

            return null;

        }

        displayProfile(user);

        return user;

    }

    /* =====================================
       ACCOUNT NAVIGATION
    ===================================== */

    function initializeNavigation() {

        const navigationButtons = document.querySelectorAll("[data-section]");
        const targetButtons = document.querySelectorAll("[data-target]");

        function showSection(sectionName) {

            const sections = document.querySelectorAll(".account-section");

            const navigationLinks = document.querySelectorAll(
                ".account-nav-link[data-section]"
            );

            const targetSection = document.getElementById(sectionName);

            if (!targetSection) return;

            sections.forEach(section => {
                section.classList.remove("active");
            });

            targetSection.classList.add("active");

            navigationLinks.forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.section === sectionName
                );

            });

        }

        navigationButtons.forEach(button => {

            button.addEventListener("click", () => {
                showSection(button.dataset.section);
            });

        });

        targetButtons.forEach(button => {

            button.addEventListener("click", () => {
                showSection(button.dataset.target);
            });

        });

    }

    /* =====================================
       PROFILE EDITING
       Backend update endpoint unavailable.
    ===================================== */

    function initializeProfileEditing() {

        const profileForm = document.getElementById("profileForm");

        const fullNameInput = document.getElementById("fullName");
        const emailInput = document.getElementById("profileEmail");
        const phoneInput = document.getElementById("profilePhone");

        const editButton = document.getElementById("editProfileButton");
        const saveButton = document.getElementById("saveProfileButton");
        const cancelButton = document.getElementById("cancelProfileButton");

        if (
            !profileForm ||
            !fullNameInput ||
            !emailInput ||
            !phoneInput ||
            !editButton ||
            !saveButton ||
            !cancelButton
        ) {
            return;
        }

        const inputs = [
            fullNameInput,
            emailInput,
            phoneInput
        ];

        // Keep profile fields read-only until backend support exists.
        inputs.forEach(input => {
            input.disabled = true;
        });

        saveButton.hidden = true;
        cancelButton.hidden = true;

        editButton.addEventListener("click", () => {

            showProfileMessage(
                "Profile editing is not available yet because the backend does not currently support profile updates.",
                "info"
            );

        });

        cancelButton.addEventListener("click", () => {

            restoreOriginalProfile();

            inputs.forEach(input => {
                input.disabled = true;
            });

            editButton.hidden = false;
            saveButton.hidden = true;
            cancelButton.hidden = true;

            showProfileMessage("", "info");

        });

        profileForm.addEventListener("submit", event => {

            event.preventDefault();

            showProfileMessage(
                "Profile updates are not available yet. Your existing account information has not been changed.",
                "info"
            );

        });

    }

    /* =====================================
       RESTORE ORIGINAL PROFILE
    ===================================== */

    function restoreOriginalProfile() {

        const fullNameInput = document.getElementById("fullName");
        const emailInput = document.getElementById("profileEmail");
        const phoneInput = document.getElementById("profilePhone");

        if (fullNameInput) {
            fullNameInput.value = originalProfile.fullName;
        }

        if (emailInput) {
            emailInput.value = originalProfile.email;
        }

        if (phoneInput) {
            phoneInput.value = originalProfile.phone;
        }

    }

    /* =====================================
       LOGOUT
    ===================================== */

    function initializeLogoutButtons() {

        const logoutButtons = document.querySelectorAll("[data-logout]");

        logoutButtons.forEach(button => {

            if (button.dataset.logoutInitialized === "true") return;

            button.dataset.logoutInitialized = "true";

            button.addEventListener("click", event => {

                event.preventDefault();

                if (button.disabled) return;

                button.disabled = true;

                const buttonText = button.querySelector("span");

                if (buttonText) {
                    buttonText.textContent = "Logging out...";
                } else {
                    button.textContent = "Logging out...";
                }

                Auth.logout();

            });

        });

    }

    /* =====================================
       INITIALIZE ACCOUNT PAGE
    ===================================== */

    async function init() {

        if (initialized) return;

        if (!Auth.requireLogin()) return;

        initialized = true;

        initializeNavigation();

        initializeProfileEditing();

        initializeLogoutButtons();

        await loadProfile();

    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        displayProfile,
        loadProfile,
        initializeNavigation,
        initializeProfileEditing,
        initializeLogoutButtons,
        init

    };

})();
