/* =========================================
   EAGLE ARENA — ORDER DETAILS PAGE
   Django REST API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    const container = document.getElementById("orderDetailsContainer");

    /* =====================================
       HTML ESCAPING
    ===================================== */

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);

    }

    /* =====================================
       SHOW MESSAGE
    ===================================== */

    function showMessage(message, type = "error") {

        const icon = type === "error"
            ? "fa-circle-exclamation"
            : "fa-circle-info";

        container.innerHTML = `
            <div class="details-card">

                <div class="${type === "error" ? "details-error" : "details-loading"}">

                    <i class="fa-solid ${icon} fa-2x mb-3"></i>

                    <h3>
                        ${type === "error"
                            ? "Order details unavailable"
                            : "Order information"}
                    </h3>

                    <p>${escapeHTML(message)}</p>

                    <a href="orders.html" class="back-orders-btn mt-3">
                        <i class="fa-solid fa-arrow-left me-2"></i>
                        Return to My Orders
                    </a>

                </div>

            </div>
        `;

    }

    /* =====================================
       INITIALIZE PAGE
    ===================================== */

    async function init() {

        if (!Auth.requireLogin()) return;

        const params = new URLSearchParams(window.location.search);
        const orderId = params.get("id");

        if (!orderId) {

            showMessage(
                "No order ID was provided. Please return to your order history."
            );

            return;

        }

        /*
         * Victor has confirmed:
         * GET /orders/my-orders/
         *
         * An individual order details endpoint
         * has not yet been confirmed.
         */

        showMessage(
            "Individual order details are not available yet. The backend team needs to confirm the order details endpoint.",
            "info"
        );

    }

    init();

});
