/* =========================================
   EAGLE ARENA — CHECKOUT SERVICE
   Django REST API Integration
========================================= */

const Checkout = (() => {

    /* =====================================
       CREATE CUSTOMER ORDER
       POST /api/v1/orders/checkout/
    ===================================== */

    async function createOrder(orderData) {

        if (!orderData || typeof orderData !== "object") {
            throw new Error("Valid order information is required.");
        }

        return API.post(
            "/orders/checkout/",
            orderData
        );

    }

    /* =====================================
       SAVE CUSTOMER ADDRESS
       Backend endpoint not confirmed yet.
    ===================================== */

    async function saveAddress(addressData) {

        if (!addressData || typeof addressData !== "object") {
            throw new Error("Valid address information is required.");
        }

        throw new Error(
            "Address saving is not currently supported by the confirmed backend API."
        );

    }

    /* =====================================
       PAYSTACK PAYMENT
       Not currently supported by backend.
    ===================================== */

    async function initializePayment(paymentData) {

        throw new Error(
            "Online payment is not currently available. Orders are currently created with pending payment status."
        );

    }

    /* =====================================
       VERIFY PAYMENT
       Not currently supported by backend.
    ===================================== */

    async function verifyPayment(reference) {

        if (!reference) {
            throw new Error("Payment reference is required.");
        }

        throw new Error(
            "Payment verification is not currently supported by the backend."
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
