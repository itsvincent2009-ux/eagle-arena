/* =========================================
   EAGLE ARENA — ADMIN SERVICE
   Django REST API Integration
   JWT Authentication
========================================= */

const Admin = (() => {
    "use strict";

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
    ===================================== */

    async function getProducts() {
        return API.get("/admin/products/");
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
    ===================================== */

    async function getCustomers() {
        unavailable("Admin customers");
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

        // Orders
        getOrders,
        updateOrderStatus,
        ORDER_STATUSES,

        // Customers
        getCustomers

    };

})();
