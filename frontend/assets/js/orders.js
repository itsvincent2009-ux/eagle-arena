/* =========================================
   EAGLE ARENA — CUSTOMER ORDERS SERVICE
   Django REST API Integration
========================================= */

const Orders = (() => {

    /* =====================================
       GET CUSTOMER ORDERS
       GET /api/v1/orders/
    ===================================== */

    async function getAll() {

        return API.get("/orders/");

    }

    /* =====================================
       GET ONE ORDER
       GET /api/v1/orders/{id}/
    ===================================== */

    async function getById(orderId) {

        if (!orderId) {
            throw new Error("Order ID is required.");
        }

        return API.get(
            `/orders/${encodeURIComponent(orderId)}/`
        );

    }

    /* =====================================
       LOAD ORDER DETAILS FROM URL
    ===================================== */

    async function getCurrentOrder() {

        const orderId = Utils.getQueryParam("id");

        if (!orderId) {
            throw new Error("No order ID was provided.");
        }

        return getById(orderId);

    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        getAll,
        getById,
        getCurrentOrder

    };

})();