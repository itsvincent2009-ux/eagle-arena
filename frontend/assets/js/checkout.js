/* =========================================
   EAGLE ARENA — CHECKOUT SERVICE
   Django REST API
   Pay on Delivery
========================================= */

const Checkout = (() => {
    "use strict";

    /* =====================================
       CREATE ORDER

       POST /orders/checkout/

       Accepted fields:
       - full_name
       - phone
       - address

       Authentication:
       JWT access token required.

       Payment:
       Pay on Delivery.
    ===================================== */

    async function createOrder(orderData) {

        if (
            !orderData ||
            typeof orderData !== "object"
        ) {
            throw new Error(
                "Valid checkout information is required."
            );
        }

        const fullName = String(
            orderData.full_name || ""
        ).trim();

        const phone = String(
            orderData.phone || ""
        ).trim();

        const address = String(
            orderData.address || ""
        ).trim();

        if (!fullName || !phone || !address) {
            throw new Error(
                "Please provide your name, phone number and delivery address."
            );
        }

        if (!API.isAuthenticated()) {
            throw new Error(
                "Please log in before placing your order."
            );
        }

        try {
            const idempotencyKey = crypto.randomUUID();

const response = await API.post(
    "/orders/checkout/",
    {
        full_name: fullName,
        phone,
        address
    },
    {
        "Idempotency-Key": idempotencyKey
    }
);
            return response;

        } catch (error) {
            console.error(
                "Checkout request failed:",
                error
            );

            throw error;
        }
    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {
        createOrder
    };

})();
