/* =========================================
   EAGLE ARENA — CUSTOMER ACCOUNT
   Django REST API + SimpleJWT
========================================= */

const Account = (() => {

    "use strict";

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

        const element = document.getElementById("profileMessage");

        if (!element) {
            showMessage(message, type);
            return;
        }

        element.textContent = message;
        element.className = "form-message";

        if (message) {
            element.classList.add(type);
        }

    }

    /* =====================================
       HTML ESCAPING
    ===================================== */

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);

    }

    /* =====================================
       CURRENCY FORMATTING
    ===================================== */

    function formatCurrency(amount) {

        const value = Number(amount ?? 0);

        if (!Number.isFinite(value)) {
            return "₦0";
        }

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0
        }).format(value);

    }

    /* =====================================
       DATE FORMATTING
    ===================================== */

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Date unavailable";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "Date unavailable";
        }

        return date.toLocaleDateString("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    }

    /* =====================================
       STATUS FORMATTING
    ===================================== */

    function formatStatus(status) {

        const value = String(status || "pending")
            .toLowerCase()
            .replace(/[_-]/g, " ");

        return value.replace(/\b\w/g, character => {
            return character.toUpperCase();
        });

    }

    function getStatusClass(status) {

        const value = String(status || "pending").toLowerCase();

        if (
            value === "delivered" ||
            value === "completed"
        ) {
            return "delivered";
        }

        if (
            value === "cancelled" ||
            value === "canceled" ||
            value === "failed"
        ) {
            return "cancelled";
        }

        if (
            value === "paid" ||
            value === "processing" ||
            value === "ready_for_pickup" ||
            value === "shipped"
        ) {
            return "processing";
        }

        return "pending";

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

        if (overviewName) {
            overviewName.textContent = name;
        }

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
       LOAD CUSTOMER INFORMATION
       GET /accounts/me/
    ===================================== */

    async function loadProfile() {

        if (!Auth.requireLogin()) {
            return null;
        }

        try {

            let user;

            // Retrieve the latest authenticated user.
            if (typeof Auth.getCurrentUser === "function") {

                user = await Auth.getCurrentUser();

            } else {

                user = Auth.getUser();

            }

            if (!user) {

                showMessage(
                    "Unable to retrieve your account information.",
                    "error"
                );

                return null;

            }

            displayProfile(user);

            return user;

        } catch (error) {

            console.error("Account profile error:", error);

            showMessage(
                "Unable to load your account information. Please try again.",
                "error"
            );

            return null;

        }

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
       RECENT ORDERS — EMPTY STATE
    ===================================== */

    function renderEmptyOrders() {

        const container = document.getElementById("recentOrdersContainer");

        if (!container) return;

        container.innerHTML = `

            <div class="empty-orders">

                <div class="empty-orders-icon">
                    <i class="fas fa-shopping-bag"></i>
                </div>

                <h3>Your orders will appear here</h3>

                <p>
                    Once you place an order, you can track
                    its progress from this section.
                </p>

                <a href="products.html" class="shop-button">
                    Start Shopping
                    <i class="fas fa-arrow-right"></i>
                </a>

            </div>

        `;

    }

    /* =====================================
       RECENT ORDERS — ERROR STATE
    ===================================== */

    function renderOrdersError() {

        const container = document.getElementById("recentOrdersContainer");

        if (!container) return;

        container.innerHTML = `

            <div class="empty-orders">

                <div class="empty-orders-icon">
                    <i class="fas fa-exclamation-circle"></i>
                </div>

                <h3>Unable to load recent orders</h3>

                <p>
                    We couldn't retrieve your orders right now.
                    Please try again.
                </p>

                <button
                    type="button"
                    class="shop-button"
                    id="retryRecentOrders"
                >
                    Try Again
                    <i class="fas fa-rotate-right"></i>
                </button>

            </div>

        `;

        document
            .getElementById("retryRecentOrders")
            ?.addEventListener("click", loadRecentOrders);

    }

    /* =====================================
       RECENT ORDERS — RENDER
    ===================================== */

    function renderRecentOrders(orders) {

        const container = document.getElementById("recentOrdersContainer");

        if (!container) return;

        if (!Array.isArray(orders) || orders.length === 0) {

            renderEmptyOrders();

            return;

        }

        // Newest orders first.
        const sortedOrders = [...orders].sort((a, b) => {

            const dateA = new Date(
                a.created_at || a.created || 0
            ).getTime();

            const dateB = new Date(
                b.created_at || b.created || 0
            ).getTime();

            return dateB - dateA;

        });

        // Show only the three most recent orders.
        const recentOrders = sortedOrders.slice(0, 3);

        container.innerHTML = recentOrders.map(order => {

            const orderId = order.id || order.order_id || "N/A";

            const status = order.status || "pending";

            const total =
                order.total_amount ??
                order.total_price ??
                order.total ??
                0;

            const date = formatDate(
                order.created_at || order.created || order.date
            );

            const statusClass = getStatusClass(status);

            return `

                <div class="recent-order-item">

                    <div class="recent-order-info">

                        <div class="recent-order-icon">
                            <i class="fas fa-box"></i>
                        </div>

                        <div class="recent-order-details">

                            <h4>
                                Order #${escapeHTML(orderId)}
                            </h4>

                            <p>
                                ${escapeHTML(date)}
                            </p>

                        </div>

                    </div>

                    <div class="recent-order-meta">

                        <strong>
                            ${escapeHTML(formatCurrency(total))}
                        </strong>

                        <span class="recent-order-status ${statusClass}">
                            ${escapeHTML(formatStatus(status))}
                        </span>

                    </div>

                </div>

            `;

        }).join("");

    }

    /* =====================================
       LOAD RECENT ORDERS
       GET /orders/my-orders/
    ===================================== */

    async function loadRecentOrders() {

        const container = document.getElementById("recentOrdersContainer");

        if (!container) return;

        if (
            typeof Orders === "undefined" ||
            typeof Orders.getAll !== "function"
        ) {

            renderOrdersError();

            return;

        }

        container.innerHTML = `

            <div class="empty-orders">
                <p>Loading your recent orders...</p>
            </div>

        `;

        try {

            const response = await Orders.getAll();

            let orders = [];

            if (Array.isArray(response)) {

                orders = response;

            } else if (Array.isArray(response?.results)) {

                orders = response.results;

            } else if (Array.isArray(response?.orders)) {

                orders = response.orders;

            }

            renderRecentOrders(orders);

        } catch (error) {

            console.error("Recent orders error:", error);

            renderOrdersError();

        }

    }

    /* =====================================
       LOGOUT
    ===================================== */

    function initializeLogoutButtons() {

        const logoutButtons = document.querySelectorAll("[data-logout]");

        logoutButtons.forEach(button => {

            if (button.dataset.logoutInitialized === "true") {
                return;
            }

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

        await loadRecentOrders();

    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        displayProfile,
        loadProfile,
        loadRecentOrders,
        initializeNavigation,
        initializeProfileEditing,
        initializeLogoutButtons,
        init

    };

})();
