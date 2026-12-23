/* =========================================
   EAGLE ARENA — CUSTOMER ORDERS SERVICE
   Django REST API Integration
========================================= */

const Orders = (() => {

    // GET /api/v1/orders/my-orders/
    async function getAll() {
        return API.get("/orders/my-orders/");
    }

    // GET /api/v1/orders/{id}/
    async function getById(orderId) {

        if (!orderId || !/^\d+$/.test(String(orderId))) {
            throw new Error("A valid order ID is required.");
        }

        return API.get(`/orders/${encodeURIComponent(orderId)}/`);
    }

    async function getCurrentOrder() {

        const params = new URLSearchParams(window.location.search);
        const orderId = params.get("id");

        if (!orderId) {
            throw new Error("No order ID was provided.");
        }

        return getById(orderId);
    }

    return {
        getAll,
        getById,
        getCurrentOrder
    };

})();