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
       Admin JWT required.
    ===================================== */

    async function getDashboard() {
        return API.get("/admin/dashboard/");
    }


    /* =====================================
       PRODUCTS

       GET    /api/v1/admin/products/
       POST   /api/v1/admin/products/
       GET    /api/v1/admin/products/<id>/
       PATCH  /api/v1/admin/products/<id>/
       DELETE /api/v1/admin/products/<id>/

       Admin JWT required.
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

       POST /api/v1/admin/products/<id>/images/

       Content-Type: multipart/form-data
       Admin JWT required.

       FormData fields:
       - image (required)
       - is_primary (optional)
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

       Admin category CRUD endpoints have
       not yet been confirmed by the backend.
    ===================================== */

    async function getCategories() {
        unavailable("Admin categories");
    }

    async function addCategory(payload) {
        if (!payload?.name) {
            throw new Error("Category name is required.");
        }

        unavailable("Add category");
    }

    async function updateCategory(categoryId, payload) {
        validateId(categoryId, "Category ID");

        if (!payload?.name) {
            throw new Error("Category name is required.");
        }

        unavailable("Update category");
    }


    /* =====================================
       ORDERS

       GET:
       /api/v1/orders/admin/

       PATCH:
       /api/v1/orders/admin/<id>/

       Admin JWT required.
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

       Admin customer endpoint has not yet
       been confirmed by the backend.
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

        // Order status constants
        ORDER_STATUSES,

        // Customers
        getCustomers

    };

})();
