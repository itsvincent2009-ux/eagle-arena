```javascript
/* =========================================
   EAGLE ARENA — ORDER DETAILS PAGE
   Django REST API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    const container = document.getElementById("orderDetailsContainer");

    if (!container) return;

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

        return parsedDate.toLocaleString("en-NG", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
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

        if (["delivered", "paid"].includes(value)) {
            return "completed";
        }

        if (value === "cancelled") {
            return "cancelled";
        }

        return "pending";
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
       RENDER ORDER ITEMS
    ===================================== */

    function renderItems(items) {

        if (!Array.isArray(items) || items.length === 0) {
            return `
                <div class="order-items-placeholder">
                    <i class="fa-solid fa-box-open"></i>
                    <p>No order items were found.</p>
                </div>
            `;
        }

        return `
            <div class="table-responsive">
                <table class="table align-middle">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>Unit Price</th>
                            <th>Quantity</th>
                            <th class="text-end">Subtotal</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${items.map(item => {

                            const name = item.product_name || "Product";
                            const price = Number(item.price) || 0;
                            const quantity = Number(item.quantity) || 0;

                            return `
                                <tr>
                                    <td class="fw-semibold">
                                        ${escapeHTML(name)}
                                    </td>

                                    <td>${formatPrice(price)}</td>

                                    <td>${quantity}</td>

                                    <td class="text-end fw-semibold">
                                        ${formatPrice(price * quantity)}
                                    </td>
                                </tr>
                            `;

                        }).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    /* =====================================
       RENDER ORDER DETAILS
    ===================================== */

    function renderOrder(order) {

        const orderId = order.id ?? "N/A";
        const status = order.status || "pending";
        const items = Array.isArray(order.items) ? order.items : [];

        const total = Number(order.total_amount) || 0;

        const paymentMethod = String(order.payment_method || "")
            .replace(/_/g, " ");

        const paymentStatus = formatStatus(order.payment_status);

        container.innerHTML = `

            <!-- ORDER SUMMARY -->
            <div class="details-card">

                <h2>
                    <i class="fa-solid fa-receipt me-2"></i>
                    Order Summary
                </h2>

                <div class="order-info-grid">

                    <div>
                        <div class="info-label">Order Number</div>
                        <div class="info-value">#${escapeHTML(orderId)}</div>
                    </div>

                    <div>
                        <div class="info-label">Order Date</div>
                        <div class="info-value">
                            ${escapeHTML(formatDate(order.created_at))}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">Order Status</div>
                        <div>
                            <span class="order-status ${getStatusClass(status)}">
                                ${escapeHTML(formatStatus(status))}
                            </span>
                        </div>
                    </div>

                    <div>
                        <div class="info-label">Payment Method</div>
                        <div class="info-value">
                            ${escapeHTML(paymentMethod || "Pay on Delivery")}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">Payment Status</div>
                        <div class="info-value">
                            ${escapeHTML(paymentStatus)}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">Total Amount</div>
                        <div class="info-value">
                            ${formatPrice(total)}
                        </div>
                    </div>

                </div>

            </div>

            <!-- CUSTOMER INFORMATION -->
            <div class="details-card">

                <h2>
                    <i class="fa-solid fa-truck-fast me-2"></i>
                    Delivery Information
                </h2>

                <div class="order-info-grid">

                    <div>
                        <div class="info-label">Customer Name</div>
                        <div class="info-value">
                            ${escapeHTML(order.full_name)}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">Phone Number</div>
                        <div class="info-value">
                            ${escapeHTML(order.phone)}
                        </div>
                    </div>

                    <div>
                        <div class="info-label">Delivery Address</div>
                        <div class="info-value">
                            ${escapeHTML(order.address)}
                        </div>
                    </div>

                </div>

            </div>

            <!-- ORDERED PRODUCTS -->
            <div class="details-card">

                <h2>
                    <i class="fa-solid fa-box me-2"></i>
                    Ordered Products
                </h2>

                ${renderItems(items)}

            </div>

            <!-- TOTAL -->
            <div class="details-card">

                <h2>Payment Summary</h2>

                <div class="order-total-row">
                    <span>Items (${items.length})</span>
                    <strong>${formatPrice(total)}</strong>
                </div>

                <div class="order-total-row order-total-final">
                    <span>Order Total</span>
                    <strong>${formatPrice(total)}</strong>
                </div>

                <p class="small text-muted mt-3 mb-0">
                    Payment method: Pay on Delivery.
                </p>

            </div>

        `;
    }

    /* =====================================
       LOAD ORDER
    ===================================== */

    async function init() {

        if (
            typeof Auth === "undefined" ||
            typeof Auth.requireLogin !== "function"
        ) {
            showMessage("Authentication service is unavailable.");
            return;
        }

        if (!Auth.requireLogin()) return;

        showMessage("Loading your order details...", "info");

        try {

            if (
                typeof Orders === "undefined" ||
                typeof Orders.getCurrentOrder !== "function"
            ) {
                throw new Error("Orders service is unavailable.");
            }

            const order = await Orders.getCurrentOrder();

            if (!order || !order.id) {
                throw new Error("The requested order could not be found.");
            }

            renderOrder(order);

        } catch (error) {

            console.error("Order details error:", error);

            showMessage(
                error.message || "Unable to load this order. Please try again."
            );

        }
    }

    init();

});
```