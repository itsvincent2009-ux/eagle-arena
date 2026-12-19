/* =========================================
   EAGLE ARENA — CHECKOUT SERVICE
   Pay on Delivery
========================================= */

const Checkout = (() => {

    async function createOrder(orderData) {

        if (!orderData || typeof orderData !== "object") {
            throw new Error("Valid checkout information is required.");
        }

        if (!orderData.full_name || !orderData.phone || !orderData.address) {
            throw new Error("Please provide your name, phone number and delivery address.");
        }

        return API.post("/orders/checkout/", {
            full_name: orderData.full_name,
            phone: orderData.phone,
            address: orderData.address
        });

    }

    return {
        createOrder
    };

})();
