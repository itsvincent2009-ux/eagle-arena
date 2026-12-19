/* =========================================
   EAGLE ARENA — ADMIN SERVICE
   Django REST API Integration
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


    /* =====================================
       DASHBOARD
       Backend endpoint not yet confirmed.
    ===================================== */

    async function getDashboard() {
        unavailable("Dashboard");
    }


    /* =====================================
       PRODUCTS
       Admin product endpoints not yet confirmed.
    ===================================== */

    async function getProducts() {
        unavailable("Admin products");
    }

    async function getProduct(productId) {
        if (!productId) {
            throw new Error("Product ID is required.");
        }

        unavailable("Product details");
    }

    async function addProduct(payload) {
        if (!payload || typeof payload !== "object") {
            throw new Error("Valid product information is required.");
        }

        unavailable("Add product");
    }

    async function updateProduct(productId, payload) {
        if (!productId) {
            throw new Error("Product ID is required.");
        }

        if (!payload || typeof payload !== "object") {
            throw new Error("Valid product information is required.");
        }

        unavailable("Update product");
    }

    async function deleteProduct(productId) {
        if (!productId) {
            throw new Error("Product ID is required.");
        }

        unavailable("Delete product");
    }

    async function uploadProductImage(productId, formData) {
        if (!productId) {
            throw new Error("Product ID is required.");
        }

        if (!(formData instanceof FormData)) {
            throw new Error("Valid image data is required.");
        }

        unavailable("Product image upload");
    }


    /* =====================================
       CATEGORIES
       Admin category endpoints not confirmed.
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
        if (!categoryId) {
            throw new Error("Category ID is required.");
        }

        if (!payload?.name) {
            throw new Error("Category name is required.");
        }

        unavailable("Update category");
    }


    /* =====================================
       ORDERS
       CONFIRMED BACKEND ENDPOINTS

       GET:
       /api/v1/orders/admin/

       PATCH:
       /api/v1/orders/admin/<id>/
    ===================================== */

    async function getOrders() {
        return API.get("/orders/admin/");
    }

    async function updateOrderStatus(orderId, status) {
        if (!orderId) {
            throw new Error("Order ID is required.");
        }

        const allowedStatuses = [
            "pending",
            "paid",
            "processing",
            "ready_for_pickup",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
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
       Backend endpoint not yet confirmed.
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

        // Customers
        getCustomers

    };

})();
