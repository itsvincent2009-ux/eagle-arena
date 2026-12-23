/* =========================================
   EAGLE ARENA — API SERVICE
   Django REST API + JWT Authentication
========================================= */

const API = (() => {
    "use strict";

    const BASE_URL = window.EAGLE_ARENA_CONFIG.API_BASE_URL;

    const ACCESS_TOKEN_KEY = "eagle_access_token";
    const REFRESH_TOKEN_KEY = "eagle_refresh_token";

    let refreshPromise = null;

    /* =====================================
       TOKEN MANAGEMENT
    ===================================== */

    function getAccessToken() {
        return (
            sessionStorage.getItem(ACCESS_TOKEN_KEY) ||
            localStorage.getItem(ACCESS_TOKEN_KEY)
        );
    }

    function getRefreshToken() {
        return (
            sessionStorage.getItem(REFRESH_TOKEN_KEY) ||
            localStorage.getItem(REFRESH_TOKEN_KEY)
        );
    }

    function isRemembered() {
        return Boolean(
            localStorage.getItem(REFRESH_TOKEN_KEY)
        );
    }

    function saveTokens(access, refresh, remember = true) {

        const storage = remember ? localStorage : sessionStorage;
        const otherStorage = remember ? sessionStorage : localStorage;

        otherStorage.removeItem(ACCESS_TOKEN_KEY);
        otherStorage.removeItem(REFRESH_TOKEN_KEY);

        if (access) {
            storage.setItem(ACCESS_TOKEN_KEY, access);
        }

        if (refresh) {
            storage.setItem(REFRESH_TOKEN_KEY, refresh);
        }
    }

    function clearTokens() {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);

        sessionStorage.removeItem(ACCESS_TOKEN_KEY);
        sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    }

    /* =====================================
       RESPONSE HANDLER
    ===================================== */

    async function parseResponse(response) {

        const contentType = response.headers.get("content-type") || "";

        let data = null;

        if (contentType.includes("application/json")) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        if (!response.ok) {

            const message =
                typeof data === "object" && data !== null
                    ? data.detail ||
                      data.message ||
                      "Request failed."
                    : data || "Request failed.";

            const error = new Error(
                typeof message === "string"
                    ? message
                    : JSON.stringify(message)
            );

            error.status = response.status;
            error.data = data;

            throw error;
        }

        return data;
    }

    /* =====================================
       REFRESH ACCESS TOKEN
    ===================================== */

    async function refreshAccessToken() {

        const refresh = getRefreshToken();

        if (!refresh) {
            clearTokens();
            return false;
        }

        try {

            const response = await fetch(
                `${BASE_URL}/token/refresh/`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json"
                    },
                    body: JSON.stringify({ refresh })
                }
            );

            const data = await parseResponse(response);

            if (!data.access) {
                clearTokens();
                return false;
            }

            saveTokens(
                data.access,
                data.refresh || refresh,
                isRemembered()
            );

            return true;

        } catch (error) {

            clearTokens();
            return false;
        }
    }

    /* =====================================
       MAIN REQUEST FUNCTION
    ===================================== */

    async function request(endpoint, options = {}, retry = true) {

        const headers = new Headers(options.headers || {});

        const isFormData = options.body instanceof FormData;

        if (!isFormData && !headers.has("Content-Type")) {
            headers.set("Content-Type", "application/json");
        }

        headers.set("Accept", "application/json");

     const isPublicEndpoint =
    endpoint === "/accounts/password-reset/" ||
    endpoint.startsWith("/accounts/password-reset-confirm/") ||
    endpoint === "/contact/";

const token = getAccessToken();

if (token && !isPublicEndpoint) {
    headers.set("Authorization", `Bearer ${token}`);
}        let response;

        try {

            response = await fetch(`${BASE_URL}${endpoint}`, {
                ...options,
                headers
            });

        } catch (error) {

            throw new Error(
                "Unable to connect to Eagle Arena's server. Please check your internet connection and try again."
            );
        }

      if (
    response.status === 401 &&
    retry &&
    !isPublicEndpoint &&
    getRefreshToken()
) {
            if (!refreshPromise) {

                refreshPromise = refreshAccessToken()
                    .finally(() => {
                        refreshPromise = null;
                    });

            }

            const refreshed = await refreshPromise;

            if (refreshed) {
                return request(endpoint, options, false);
            }

            clearTokens();

            window.dispatchEvent(
                new CustomEvent("eagle:session-expired")
            );
        }

        return parseResponse(response);
    }

    /* =====================================
       HTTP METHODS
    ===================================== */

    function get(endpoint) {
        return request(endpoint, {
            method: "GET"
        });
    }

   function post(endpoint, body = {}, headers = {}) {
    return request(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(body)
    });
}

    function patch(endpoint, body = {}) {
        return request(endpoint, {
            method: "PATCH",
            body: JSON.stringify(body)
        });
    }

    function put(endpoint, body = {}) {
        return request(endpoint, {
            method: "PUT",
            body: JSON.stringify(body)
        });
    }

    function deleteRequest(endpoint) {
        return request(endpoint, {
            method: "DELETE"
        });
    }

    function upload(endpoint, formData) {
        return request(endpoint, {
            method: "POST",
            body: formData
        });
    }

    /* =====================================
       PUBLIC API
    ===================================== */

    return {

        get,
        post,
        patch,
        put,

        delete: deleteRequest,
        upload,

        getAccessToken,
        getRefreshToken,

        saveTokens,
        clearTokens,

        isAuthenticated() {
            return Boolean(getAccessToken());
        }

    };

})();
