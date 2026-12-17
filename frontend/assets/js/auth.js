/* =========================================
   EAGLE ARENA — AUTHENTICATION SERVICE
   Django REST API + SimpleJWT
========================================= */

const Auth = (() => {

    const USER_KEY = "eagle_user";

    /* =====================================
       USER MANAGEMENT
    ===================================== */

    function saveUser(user) {

        localStorage.setItem(
            USER_KEY,
            JSON.stringify(user)
        );

    }

    function getUser() {

        const user = localStorage.getItem(USER_KEY);

        if (!user) {
            return null;
        }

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
       CUSTOMER REGISTRATION
       POST /api/v1/auth/register/
    ===================================== */

    async function register(customerData) {

        try {

            const response = await API.post(
                "/auth/register/",
                customerData
            );

            return {
                success: true,
                data: response,
                message: "Registration successful."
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
       CUSTOMER LOGIN
       POST /api/v1/auth/login/
    ===================================== */

    async function login(email, password) {

        try {

            const response = await API.post(
                "/auth/login/",
                {
                    email: email,
                    password: password
                }
            );

            if (!response.access || !response.refresh || !response.user) {

                throw new Error(
                    "Invalid login response from server."
                );

            }

            API.saveTokens(
                response.access,
                response.refresh
            );

            saveUser(response.user);

            return {
                success: true,
                user: response.user,
                message: "Login successful."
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
       CUSTOMER LOGOUT
       POST /api/v1/auth/logout/
    ===================================== */

    async function logout() {

        const refresh = API.getRefreshToken();

        try {

            if (refresh) {

                await API.post(
                    "/auth/logout/",
                    {
                        refresh: refresh
                    }
                );

            }

        } catch (error) {

            console.error(
                "Server logout request failed:",
                error.message
            );

        } finally {

            API.clearTokens();
            clearUser();

            window.location.href = "login.html";

        }

    }

    /* =====================================
       GET CUSTOMER PROFILE
       GET /api/v1/auth/me
    ===================================== */

    async function getProfile() {

        try {

            const user = await API.get("/auth/me/");

            saveUser(user);

            return {
                success: true,
                user: user
            };

        } catch (error) {

            return {
                success: false,
                message: error.message
            };

        }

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
       SESSION EXPIRY EVENT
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
       PUBLIC AUTH METHODS
    ===================================== */

    return {

        register,
        login,
        logout,

        getProfile,
        getUser,

        isLoggedIn,
        requireLogin

    };

})();
