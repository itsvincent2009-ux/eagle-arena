/* =========================================
   EAGLE ARENA — AUTHENTICATION SERVICE
   Django REST API + SimpleJWT
========================================= */

const Auth = (() => {
    "use strict";

    const USER_KEY = "eagle_user";

    /* =====================================
       USER MANAGEMENT
    ===================================== */

    function saveUser(user) {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    }

    function getUser() {
        const user = localStorage.getItem(USER_KEY);

        if (!user) return null;

        try {
            return JSON.parse(user);
        } catch (error) {
            localStorage.removeItem(USER_KEY);
            return null;
        }
    }

    function clearUser() {
        localStorage.removeItem(USER_KEY);
    }

    /* =====================================
       GET AUTHENTICATED USER
       GET /accounts/me/
    ===================================== */

    async function getCurrentUser() {
        if (!API.isAuthenticated()) {
            throw new Error("Please log in first.");
        }

        const user = await API.get("/accounts/me/");

        if (
            !user ||
            typeof user.id === "undefined" ||
            typeof user.username !== "string" ||
            typeof user.email !== "string" ||
            typeof user.is_staff !== "boolean"
        ) {
            throw new Error("Invalid user profile response.");
        }

        saveUser(user);

        return user;
    }

    /* =====================================
       REGISTRATION
       POST /accounts/register/
    ===================================== */

    async function register(customerData) {
        try {
            const response = await API.post(
                "/accounts/register/",
                {
                    username: customerData.username,
                    email: customerData.email,
                    password: customerData.password
                }
            );

            return {
                success: true,
                data: response,
                message: "Your account has been created successfully."
            };

        } catch (error) {
            return {
                success: false,
                message: error.message,
                errors: error.data || null
            };
        }
    }

    /* =====================================
       LOGIN
       POST /token/
       GET /accounts/me/
    ===================================== */

    async function login(username, password) {
        try {
            const response = await API.post(
                "/token/",
                {
                    username,
                    password
                }
            );

            if (!response.access || !response.refresh) {
                throw new Error("Invalid authentication response.");
            }

            API.saveTokens(
                response.access,
                response.refresh
            );

            const user = await getCurrentUser();

            return {
                success: true,
                user,
                message: "Login successful."
            };

        } catch (error) {
            API.clearTokens();
            clearUser();

            return {
                success: false,
                message: error.message,
                errors: error.data || null
            };
        }
    }

    /* =====================================
       LOGOUT
    ===================================== */

    function logout() {
        API.clearTokens();
        clearUser();

        window.location.href = "login.html";
    }

    /* =====================================
       AUTHENTICATION CHECK
    ===================================== */

    function isLoggedIn() {
        return API.isAuthenticated();
    }

    /* =====================================
       REQUIRE AUTHENTICATION
    ===================================== */

    function requireLogin() {
        if (!isLoggedIn()) {
            window.location.href = "login.html";
            return false;
        }

        return true;
    }

    /* =====================================
       REQUIRE ADMIN ACCESS
       GET /accounts/me/
       CHECK is_staff
    ===================================== */

    async function requireAdmin() {
        if (!isLoggedIn()) {
            window.location.href = "login.html";
            return false;
        }

        try {
            const user = await getCurrentUser();

            if (user.is_staff !== true) {
                window.location.href = "../customer/index.html";
                return false;
            }

            return true;

        } catch (error) {
            console.error("Admin verification failed:", error);

            return false;
        }
    }

    /* =====================================
       SESSION EXPIRY
    ===================================== */

    window.addEventListener(
        "eagle:session-expired",
        () => {
            API.clearTokens();
            clearUser();

            window.location.href = "login.html";
        }
    );

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {
        register,
        login,
        logout,

        getUser,
        getCurrentUser,

        isLoggedIn,
        requireLogin,
        requireAdmin
    };

})();
