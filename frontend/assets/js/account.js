/* =========================================
   EAGLE ARENA — CUSTOMER ACCOUNT
   Customer Dashboard Functionality
========================================= */

const Account = (() => {

    let currentUser = null;
    let originalProfile = {};
    let initialized = false;


    /* =====================================
       HELPER: SHOW MESSAGE
    ===================================== */

    function showMessage(message, type = "info") {

        if (typeof Utils !== "undefined" &&
            typeof Utils.showToast === "function") {

            Utils.showToast(message, type);

        } else {
            console.log(message);
        }

    }


    /* =====================================
       DISPLAY CUSTOMER INFORMATION
    ===================================== */

    function displayProfile(user) {

        if (!user) return;

        currentUser = user;

        const name = user.name || "Customer";
        const email = user.email || "";
        const phone = user.phone || "";

        // Sidebar and welcome name
        document.querySelectorAll("[data-user-name]").forEach(element => {
            element.textContent = name;
        });

        // Sidebar email
        document.querySelectorAll("[data-user-email]").forEach(element => {
            element.textContent = email;
        });


        // Overview information
        const overviewName = document.getElementById("overviewName");
        const overviewEmail = document.getElementById("overviewEmail");
        const overviewPhone = document.getElementById("overviewPhone");

        if (overviewName) {
            overviewName.textContent = name;
        }

        if (overviewEmail) {
            overviewEmail.textContent = email;
        }

        if (overviewPhone) {
            overviewPhone.textContent = phone || "Not provided";
        }


        // Profile form fields
        const fullNameInput = document.getElementById("fullName");
        const emailInput = document.getElementById("profileEmail");
        const phoneInput = document.getElementById("profilePhone");

        if (fullNameInput) {
            fullNameInput.value = name;
        }

        if (emailInput) {
            emailInput.value = email;
        }

        if (phoneInput) {
            phoneInput.value = phone;
        }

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
       LOAD CUSTOMER PROFILE
    ===================================== */

    async function loadProfile() {

        if (!Auth.requireLogin()) {
            return null;
        }

        try {

            const result = await Auth.getProfile();

            if (!result || !result.success) {

                showMessage(
                    result?.message || "Unable to load your profile.",
                    "error"
                );

                return null;
            }

            displayProfile(result.user);

            return result.user;

        } catch (error) {

            console.error("Account profile error:", error);

            showMessage(
                "Unable to load your account information.",
                "error"
            );

            return null;

        }

    }


    /* =====================================
       ACCOUNT SECTION NAVIGATION
    ===================================== */

    function initializeNavigation() {

        const navigationButtons = document.querySelectorAll(
            "[data-section]"
        );

        const targetButtons = document.querySelectorAll(
            "[data-target]"
        );

        function showSection(sectionName) {

            const sections = document.querySelectorAll(
                ".account-section"
            );

            const navigationLinks = document.querySelectorAll(
                ".account-nav-link[data-section]"
            );

            const targetSection = document.getElementById(sectionName);

            if (!targetSection) return;

            // Hide all sections
            sections.forEach(section => {
                section.classList.remove("active");
            });

            // Show selected section
            targetSection.classList.add("active");

            // Update active navigation link
            navigationLinks.forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.section === sectionName
                );

            });

        }


        // Sidebar navigation
        navigationButtons.forEach(button => {

            button.addEventListener("click", () => {

                showSection(button.dataset.section);

            });

        });


        // Dashboard shortcut buttons
        targetButtons.forEach(button => {

            button.addEventListener("click", () => {

                showSection(button.dataset.target);

            });

        });

    }


    /* =====================================
       PROFILE EDIT MODE
    ===================================== */

    function initializeProfileEditing() {

        const profileForm = document.getElementById("profileForm");

        const fullNameInput = document.getElementById("fullName");
        const emailInput = document.getElementById("profileEmail");
        const phoneInput = document.getElementById("profilePhone");

        const editButton = document.getElementById("editProfileButton");
        const saveButton = document.getElementById("saveProfileButton");
        const cancelButton = document.getElementById("cancelProfileButton");

        const profileMessage = document.getElementById("profileMessage");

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


        // Enable profile editing
        editButton.addEventListener("click", () => {

            inputs.forEach(input => {
                input.disabled = false;
            });

            editButton.hidden = true;
            saveButton.hidden = false;
            cancelButton.hidden = false;

            if (profileMessage) {
                profileMessage.textContent = "";
            }

            fullNameInput.focus();

        });


        // Cancel profile editing
        cancelButton.addEventListener("click", () => {

            restoreOriginalProfile();

            inputs.forEach(input => {
                input.disabled = true;
            });

            editButton.hidden = false;
            saveButton.hidden = true;
            cancelButton.hidden = true;

            if (profileMessage) {
                profileMessage.textContent = "";
            }

        });


        // Handle profile submission
        profileForm.addEventListener("submit", event => {

            event.preventDefault();

            const fullName = fullNameInput.value.trim();
            const email = emailInput.value.trim();
            const phone = phoneInput.value.trim();


            // Basic validation
            if (!fullName || !email) {

                showProfileMessage(
                    "Please enter your full name and email address.",
                    "error"
                );

                return;
            }


            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (!emailPattern.test(email)) {

                showProfileMessage(
                    "Please enter a valid email address.",
                    "error"
                );

                return;
            }


            /*
                Backend profile update is not connected yet.

                Do not pretend that the information has been saved.
                The actual update will use the backend API later.
            */

            showProfileMessage(
                "Profile updates will be available when the backend is connected.",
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
       PROFILE MESSAGE
    ===================================== */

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
       LOGOUT BUTTONS
    ===================================== */

    function initializeLogoutButtons() {

        const logoutButtons = document.querySelectorAll(
            "[data-logout]"
        );

        logoutButtons.forEach(button => {

            if (button.dataset.logoutInitialized === "true") {
                return;
            }

            button.dataset.logoutInitialized = "true";

            button.addEventListener("click", async event => {

                event.preventDefault();

                if (button.disabled) return;

                button.disabled = true;

                const buttonText = button.querySelector("span");

                if (buttonText) {
                    buttonText.textContent = "Logging out...";
                } else {
                    button.textContent = "Logging out...";
                }

                try {

                    await Auth.logout();

                } catch (error) {

                    console.error("Logout error:", error);

                    button.disabled = false;

                    if (buttonText) {
                        buttonText.textContent = "Logout";
                    }

                    showMessage(
                        "Unable to log out. Please try again.",
                        "error"
                    );

                }

            });

        });

    }


    /* =====================================
       INITIALIZE ACCOUNT PAGE
    ===================================== */

    async function init() {

        if (initialized) return;

        if (!Auth.requireLogin()) {
            return;
        }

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