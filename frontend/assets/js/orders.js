/* =========================================
   EAGLE ARENA — CUSTOMER ORDERS SERVICE
   Django REST API Integration
========================================= */

const Orders = (() => {

    /* =====================================
       GET CUSTOMER ORDERS
       GET /api/v1/orders/my-orders/
    ===================================== */

    async function getAll() {

        return API.get("/orders/my-orders/");

    }

    /* =====================================
       GET ONE ORDER
       Endpoint requires backend confirmation.
    ===================================== */

    async function getById(orderId) {

        if (!orderId) {
            throw new Error("Order ID is required.");
        }

        throw new Error(
            "Individual order details are not yet confirmed by the backend."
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
