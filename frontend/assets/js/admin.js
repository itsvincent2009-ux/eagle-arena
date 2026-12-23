/* =========================================
   EAGLE ARENA — ADMIN SERVICE
   Django REST API Integration
   JWT Authentication
========================================= */

const Admin = (() => {
    "use strict";

    const API_BASE_URL =
        window.EAGLE_ARENA_CONFIG.API_BASE_URL.replace(/\/+$/, "");

    /* =====================================
       ERROR HANDLING
    ===================================== */

    function unavailable(feature) {
        throw new Error(
            `${feature} API has not yet been confirmed by the backend.`
        );
    }

    function validateId(id, label = "ID") {
        if (
            id === undefined ||
            id === null ||
            String(id).trim() === ""
        ) {
            throw new Error(`${label} is required.`);
        }
    }

    function validatePayload(payload, label = "information") {
        if (
            !payload ||
            typeof payload !== "object" ||
            Array.isArray(payload) ||
            payload instanceof FormData
        ) {
            throw new Error(`Valid ${label} is required.`);
        }
    }

    /* =====================================
       DASHBOARD
       GET /api/v1/admin/dashboard/
    ===================================== */

    async function getDashboard() {
        return API.get("/admin/dashboard/");
    }

    /* =====================================
       PRODUCTS
       GET /api/v1/admin/products/

       Supports Django REST Framework
       pagination:
       count, next, previous, results
    ===================================== */

    async function getProducts() {
        const products = [];
        const visitedPages = new Set();

        let currentUrl = new URL(
            `${API_BASE_URL}/admin/products/`
        );

        const baseUrl = new URL(API_BASE_URL);
        const basePath = baseUrl.pathname.replace(/\/+$/, "");

        while (currentUrl) {
            if (
                currentUrl.origin !== baseUrl.origin ||
                !currentUrl.pathname.startsWith(`${basePath}/`)
            ) {
                throw new Error(
                    "Invalid product pagination URL."
                );
            }

            const pageKey =
                currentUrl.pathname + currentUrl.search;

            if (visitedPages.has(pageKey)) {
                throw new Error(
                    "Repeated product pagination page detected."
                );
            }

            visitedPages.add(pageKey);

            const endpoint =
                currentUrl.pathname.slice(basePath.length) +
                currentUrl.search;

            const response = await API.get(endpoint);

            if (Array.isArray(response)) {
                products.push(...response);
                break;
            }

            if (
                !response ||
                !Array.isArray(response.results)
            ) {
                throw new Error(
                    "Invalid products response from the server."
                );
            }

            products.push(...response.results);

            if (!response.next) {
                break;
            }

            currentUrl = new URL(
                response.next,
                currentUrl
            );
        }

        return products;
    }

    async function getProduct(productId) {
        validateId(productId, "Product ID");

        return API.get(
            `/admin/products/${encodeURIComponent(productId)}/`
        );
    }

    async function addProduct(payload) {
        validatePayload(payload, "product information");

        return API.post("/admin/products/", payload);
    }

    async function updateProduct(productId, payload) {
        validateId(productId, "Product ID");
        validatePayload(payload, "product information");

        return API.patch(
            `/admin/products/${encodeURIComponent(productId)}/`,
            payload
        );
    }

    async function deleteProduct(productId) {
        validateId(productId, "Product ID");

        return API.delete(
            `/admin/products/${encodeURIComponent(productId)}/`
        );
    }

    /* =====================================
       PRODUCT IMAGE UPLOAD
    ===================================== */

    async function uploadProductImage(productId, formData) {
        validateId(productId, "Product ID");

        if (!(formData instanceof FormData)) {
            throw new Error("Valid image data is required.");
        }

        if (!formData.has("image")) {
            throw new Error("Please select an image to upload.");
        }

        return API.upload(
            `/admin/products/${encodeURIComponent(productId)}/images/`,
            formData
        );
    }

    /* =====================================
       CATEGORIES

       GET    /api/v1/admin/categories/
       POST   /api/v1/admin/categories/
       PATCH  /api/v1/admin/categories/<id>/
       DELETE /api/v1/admin/categories/<id>/
    ===================================== */

    async function getCategories() {
        return API.get("/admin/categories/");
    }

    async function addCategory(payload) {
        validatePayload(payload, "category information");

        const name = String(payload.name || "").trim();

        if (!name) {
            throw new Error("Category name is required.");
        }

        return API.post("/admin/categories/", {
            name: name,
            description: String(payload.description || "").trim()
        });
    }

    async function updateCategory(categoryId, payload) {
        validateId(categoryId, "Category ID");
        validatePayload(payload, "category information");

        const data = {};

        if (payload.name !== undefined) {
            data.name = String(payload.name).trim();

            if (!data.name) {
                throw new Error("Category name is required.");
            }
        }

        if (payload.description !== undefined) {
            data.description = String(payload.description).trim();
        }

        return API.patch(
            `/admin/categories/${encodeURIComponent(categoryId)}/`,
            data
        );
    }

    async function deleteCategory(categoryId) {
        validateId(categoryId, "Category ID");

        return API.delete(
            `/admin/categories/${encodeURIComponent(categoryId)}/`
        );
    }

    /* =====================================
       ORDERS
    ===================================== */

    const ORDER_STATUSES = [
        "pending",
        "paid",
        "processing",
        "ready_for_pickup",
        "shipped",
        "delivered",
        "cancelled"
    ];

    async function getOrders() {
        return API.get("/orders/admin/");
    }
    async function getOrder(orderId) {
    validateId(orderId, "Order ID");

    return API.get(`/orders/${encodeURIComponent(orderId)}/`);
}

    async function updateOrderStatus(orderId, status) {
        validateId(orderId, "Order ID");

        if (!ORDER_STATUSES.includes(status)) {
            throw new Error("Invalid order status.");
        }

        return API.patch(
            `/orders/admin/${encodeURIComponent(orderId)}/`,
            {
                status: status
            }
        );
    }

    /* =====================================
       CUSTOMERS

       GET /api/v1/admin/customers/

       Supports:
       - Username search
       - First name search
       - Last name search
       - Email search
       - Pagination
    ===================================== */

    async function getCustomers(params = {}) {
        if (
            !params ||
            typeof params !== "object" ||
            Array.isArray(params)
        ) {
            throw new Error("Invalid customer request parameters.");
        }

        const query = new URLSearchParams();

        const search = String(params.search || "").trim();

        if (search) {
            query.set("search", search);
        }

        const page = Number(params.page || 1);
        const pageSize = Number(params.page_size || 10);

        if (!Number.isInteger(page) || page < 1) {
            throw new Error("Invalid customer page number.");
        }

        if (
            !Number.isInteger(pageSize) ||
            pageSize < 1 ||
            pageSize > 50
        ) {
            throw new Error("Page size must be between 1 and 50.");
        }

        query.set("page", String(page));
        query.set("page_size", String(pageSize));

        return API.get(
            `/admin/customers/?${query.toString()}`
        );
    }

    /* =====================================
       PUBLIC SERVICE METHODS
    ===================================== */

    return {
        // Dashboard
        getDashboard,

        // Products
        getProducts,
        getProduct,
        addProduct,
        updateProduct,
        deleteProduct,
        uploadProductImage,

        // Categories
        getCategories,
        addCategory,
        updateCategory,
        deleteCategory,

       // Orders
getOrders,
getOrder,
updateOrderStatus,
ORDER_STATUSES,
        // Customers
        getCustomers
    };

})();
