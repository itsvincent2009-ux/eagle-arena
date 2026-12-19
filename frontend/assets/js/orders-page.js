/* =========================================
   EAGLE ARENA — CUSTOMER ORDERS PAGE
   Django REST API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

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
       STATUS FORMATTING
    ===================================== */

    function getStatusClass(status) {

        const value = String(status || "pending").toLowerCase();

        if (value.includes("complete") || value.includes("delivered")) {
            return "completed";
        }

        if (value.includes("cancel")) {
            return "cancelled";
        }

        return "pending";

    }

    /* =====================================
       EMPTY STATE
    ===================================== */

    function showEmptyState() {

        ordersCount.textContent = "0 orders";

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

                <button class="btn btn-outline-primary mt-2" id="retryOrders">
                    <i class="fa-solid fa-rotate-right me-2"></i>
                    Try Again
                </button>

            </div>
        `;

        document.getElementById("retryOrders").addEventListener(
            "click",
            loadOrders
        );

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
       RENDER ORDERS
    ===================================== */

    function renderOrders(orders) {

        if (!Array.isArray(orders) || orders.length === 0) {
            showEmptyState();
            return;
        }

        ordersCount.textContent = `${orders.length} order${orders.length === 1 ? "" : "s"}`;

        ordersContainer.innerHTML = orders.map(order => {

            const orderId = order.id ?? order.order_id ?? "";

            const status = order.status || "Pending";

            const date = order.created_at || order.created || order.date;

            const total = order.total_price ?? order.total ?? order.total_amount;

            return `
                <article class="order-item">

                    <div class="order-top">

                        <div>
                            <div class="order-number">
                                Order #${escapeHTML(orderId || "N/A")}
                            </div>

                            <div class="order-date">
                                Placed on ${formatDate(date)}
                            </div>
                        </div>

                        <span class="order-status ${getStatusClass(status)}">
                            ${escapeHTML(status)}
                        </span>

                    </div>

                    <div class="order-bottom">

                        <div class="order-total">
                            <small>Order Total</small>
                            <strong>${formatPrice(total)}</strong>
                        </div>

                        <a href="order-details.html?id=${encodeURIComponent(orderId)}"
                           class="view-order-btn">
                            View Details
                            <i class="fa-solid fa-arrow-right ms-2"></i>
                        </a>

                    </div>

                </article>
            `;

        }).join("");

    }

    /* =====================================
       LOAD CUSTOMER ORDERS
    ===================================== */

    async function loadOrders() {

        if (!Auth.requireLogin()) return;

        ordersContainer.innerHTML = `
            <div class="orders-loading">
                <i class="fa-solid fa-spinner fa-spin me-2"></i>
                Loading your orders...
            </div>
        `;

        try {

            const response = await Orders.getAll();

            // Support common DRF response formats.
            const orders = Array.isArray(response)
                ? response
                : response.results || response.orders || [];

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

    loadOrders();

});
