/* =========================================
   EAGLE ARENA — CHECKOUT SERVICE
   Django API + Paystack Integration
========================================= */

const Checkout = (() => {

    /* =====================================
       SAVE CUSTOMER ADDRESS
       POST /api/v1/addresses/
    ===================================== */

    async function saveAddress(addressData) {

        if (!addressData || typeof addressData !== "object") {
            throw new Error("Valid address information is required.");
        }

        return API.post("/addresses/", addressData);

    }

    /* =====================================
       CREATE CUSTOMER ORDER
       POST /api/v1/orders/
    ===================================== */

    async function createOrder(orderData) {

        if (!orderData || typeof orderData !== "object") {
            throw new Error("Valid order information is required.");
        }

        return API.post("/orders/", orderData);

    }

    /* =====================================
       INITIALIZE PAYSTACK PAYMENT
       POST /api/v1/payments/initialize/
    ===================================== */

    async function initializePayment(paymentData) {

        if (!paymentData || typeof paymentData !== "object") {
            throw new Error("Payment information is required.");
        }

        return API.post(
            "/payments/initialize/",
            paymentData
        );

    }

    /* =====================================
       VERIFY PAYSTACK PAYMENT
       GET /api/v1/payments/verify/?reference=...
    ===================================== */

    async function verifyPayment(reference) {

        if (!reference) {
            throw new Error("Payment reference is required.");
        }

        const query = new URLSearchParams({
            reference: reference
        });

        return API.get(
            `/payments/verify/?${query.toString()}`
        );

    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        saveAddress,
        createOrder,
        initializePayment,
        verifyPayment

    };

})();