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

        const storedUser = localStorage.getItem(USER_KEY);

        if (!storedUser) return null;

        try {
            return JSON.parse(storedUser);
        } catch (error) {
            clearUser();
            return null;
        }
    }

    function clearUser() {
        localStorage.removeItem(USER_KEY);
    }

    function clearSession() {
        API.clearTokens();
        clearUser();
    }

    /* =====================================
       GET AUTHENTICATED USER
       GET /accounts/me/
    ===================================== */

    async function getCurrentUser() {

        if (!API.isAuthenticated()) {
            clearUser();
            throw new Error("Please log in first.");
        }

        try {

            const user = await API.get("/accounts/me/");

            if (
                !user ||
                typeof user.id === "undefined" ||
                typeof user.username !== "string" ||
                typeof user.email !== "string" ||
                typeof user.is_staff !== "boolean"
            ) {
                throw new Error(
                    "Invalid user profile response."
                );
            }

            saveUser(user);

            return user;

        } catch (error) {

            if (!API.isAuthenticated()) {
                clearUser();
            }

            throw error;
        }
    }

    /* =====================================
       REGISTRATION
       POST /accounts/register/
    ===================================== */

    async function register(customerData) {

        try {

            if (
                !customerData ||
                !customerData.username ||
                !customerData.email ||
                !customerData.password
            ) {
                throw new Error(
                    "Please complete all required registration fields."
                );
            }

            const response = await API.post(
                "/accounts/register/",
                {
                    username: customerData.username.trim(),
                    email: customerData.email.trim(),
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
                message: error.message || "Registration failed.",
                errors: error.data || null
            };
        }
    }

    /* =====================================
       LOGIN
       POST /token/
       GET /accounts/me/
    ===================================== */

    async function login(username, password, rememberMe = true) {

        try {

            if (
                typeof username !== "string" ||
                !username.trim() ||
                typeof password !== "string" ||
                !password
            ) {
                throw new Error(
                    "Enter your username and password."
                );
            }

            const response = await API.post(
                "/token/",
                {
                    username: username.trim(),
                    password
                }
            );

            if (
                !response ||
                typeof response.access !== "string" ||
                typeof response.refresh !== "string"
            ) {
                throw new Error(
                    "Invalid authentication response."
                );
            }

            API.saveTokens(
                response.access,
                response.refresh,
                rememberMe === true
            );

            const user = await getCurrentUser();

            return {
                success: true,
                user,
                message: "Login successful."
            };

        } catch (error) {

            clearSession();

            return {
                success: false,
                message: error.message || "Login failed.",
                errors: error.data || null
            };
        }
    }

    /* =====================================
       LOGOUT
    ===================================== */

    function logout() {

        clearSession();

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
    ===================================== */

    async function requireAdmin() {

        if (!isLoggedIn()) {

            clearSession();

            window.location.href = "login.html";

            return false;
        }

        try {

            const user = await getCurrentUser();

            if (user.is_staff !== true) {

                clearSession();

                window.location.href =
                    "../customer/index.html";

                return false;
            }

            return true;

        } catch (error) {

            console.error(
                "Admin verification failed:",
                error
            );

            clearSession();

            window.location.href = "login.html";

            return false;
        }
    }

    /* =====================================
       SESSION EXPIRY
    ===================================== */

    window.addEventListener(
        "eagle:session-expired",
        () => {

            clearSession();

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
