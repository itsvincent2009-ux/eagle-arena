/* =========================================
   EAGLE ARENA — CUSTOMER ORDERS PAGE
   Django REST API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    const ordersContainer = document.getElementById("ordersContainer");
    const ordersCount = document.getElementById("ordersCount");


    /* =====================================
       CURRENCY FORMATTING
    ===================================== */

    function formatPrice(amount) {

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 2
        }).format(Number(amount) || 0);

    }


    /* =====================================
       DATE FORMATTING
    ===================================== */

    function formatDate(date) {

        if (!date) return "Date unavailable";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date unavailable";
        }

        return parsedDate.toLocaleDateString("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

    }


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
       STATUS FORMATTING
    ===================================== */

    function formatStatus(status) {

        return String(status || "pending")
            .replace(/_/g, " ")
            .replace(/\b\w/g, character => character.toUpperCase());

    }


    function getStatusClass(status) {

        const value = String(status || "pending").toLowerCase();

        if (value === "delivered" || value === "paid") {
            return "completed";
        }

        if (value === "cancelled") {
            return "cancelled";
        }

        return "pending";

    }


    /* =====================================
       EMPTY STATE
    ===================================== */

    function showEmptyState() {

        if (ordersCount) {
            ordersCount.textContent = "0 orders";
        }

        ordersContainer.innerHTML = `
            <div class="orders-empty">

                <div class="orders-empty-icon">
                    <i class="fa-solid fa-box-open"></i>
                </div>

                <h3>No orders yet</h3>

                <p>
                    You haven't placed any orders yet.
                    Explore our products and find something you love.
                </p>

                <a href="products.html" class="shop-now-btn">
                    Start Shopping
                    <i class="fa-solid fa-arrow-right ms-2"></i>
                </a>

            </div>
        `;

    }


    /* =====================================
       ERROR STATE
    ===================================== */

    function showError(message) {

        ordersContainer.innerHTML = `
            <div class="orders-error">

                <i class="fa-solid fa-circle-exclamation fa-2x mb-3"></i>

                <h3>Unable to load orders</h3>

                <p>${escapeHTML(message)}</p>

                <button
                    class="btn btn-outline-primary mt-2"
                    id="retryOrders"
                    type="button">

                    <i class="fa-solid fa-rotate-right me-2"></i>
                    Try Again

                </button>

            </div>
        `;

        document.getElementById("retryOrders")
            ?.addEventListener("click", loadOrders);

    }


    /* =====================================
       RENDER ORDERS
    ===================================== */

    function renderOrders(orders) {

        if (!Array.isArray(orders) || orders.length === 0) {
            showEmptyState();
            return;
        }

        if (ordersCount) {
            ordersCount.textContent =
                `${orders.length} order${orders.length === 1 ? "" : "s"}`;
        }

        ordersContainer.innerHTML = orders.map(order => {

            const orderId = order.id ?? order.order_id ?? "N/A";

            const status = order.status || "pending";

            const date = order.created_at;

            const total = order.total_amount ?? 0;

            return `
                <article class="order-item">

                    <div class="order-top">

                        <div>

                            <div class="order-number">
                                Order #${escapeHTML(orderId)}
                            </div>

                            <div class="order-date">
                                Placed on ${formatDate(date)}
                            </div>

                        </div>

                        <span class="order-status ${getStatusClass(status)}">
                            ${escapeHTML(formatStatus(status))}
                        </span>

                    </div>

                    <div class="order-bottom">

    <div class="order-total">

        <small>Order Total</small>

        <strong>
            ${formatPrice(total)}
        </strong>

    </div>

    <div class="d-flex align-items-center gap-3 flex-wrap">

        <span class="text-muted small">
            <i class="fa-solid fa-truck me-1"></i>
            Pay on Delivery
        </span>

        <a
            href="order-details.html?id=${encodeURIComponent(orderId)}"
            class="btn btn-sm btn-primary">

            <i class="fa-solid fa-eye me-1"></i>
            View Details

        </a>

    </div>

</div>

                        <div class="order-total">

                            <small>Order Total</small>

                            <strong>
                                ${formatPrice(total)}
                            </strong>

                        </div>

                        <span class="text-muted small">
                            <i class="fa-solid fa-truck me-1"></i>
                            Pay on Delivery
                        </span>

                    </div>

                </article>
            `;

        }).join("");

    }


    /* =====================================
       LOAD CUSTOMER ORDERS
    ===================================== */

    async function loadOrders() {

        if (
            typeof Auth === "undefined" ||
            typeof Auth.requireLogin !== "function"
        ) {

            showError("Authentication service is unavailable.");

            return;

        }

        if (!Auth.requireLogin()) return;

        ordersContainer.innerHTML = `
            <div class="orders-loading">

                <i class="fa-solid fa-spinner fa-spin me-2"></i>
                Loading your orders...

            </div>
        `;

        try {

            if (
                typeof Orders === "undefined" ||
                typeof Orders.getAll !== "function"
            ) {
                throw new Error("Orders service is unavailable.");
            }

            const response = await Orders.getAll();

            let orders = [];

            if (Array.isArray(response)) {

                orders = response;

            } else if (Array.isArray(response?.results)) {

                orders = response.results;

            } else if (Array.isArray(response?.orders)) {

                orders = response.orders;

            }

            renderOrders(orders);

        } catch (error) {

            console.error("Orders loading error:", error);

            showError(
                error.message || "Please try again later."
            );

        }

    }


    /* =====================================
       INITIALIZE
    ===================================== */

    if (!ordersContainer) return;

    loadOrders();

});
