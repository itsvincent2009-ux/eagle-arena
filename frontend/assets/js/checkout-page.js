/* =========================================
   EAGLE ARENA — CHECKOUT PAGE
   Django REST API Integration
   Three-Step Checkout
   Pay on Delivery
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    /* =====================================
       1. ELEMENTS
    ===================================== */

    const panels = document.querySelectorAll(".checkout-panel");
    const progressSteps = document.querySelectorAll(".progress-step");

    const progressFill = document.getElementById("progressFill");
    const stepDescription = document.getElementById("stepDescription");

    const contactForm = document.getElementById("contactForm");
    const deliveryForm = document.getElementById("deliveryForm");
    const paymentForm = document.getElementById("paymentForm");

    const subtotalElement = document.getElementById("subtotal");
    const shippingElement = document.getElementById("shippingCost");
    const totalElement = document.getElementById("grandTotal");

    const checkoutItems = document.getElementById("checkoutItems");
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    let cartSubtotal = 0;
    let orderSubmitting = false;
    let cartLoaded = false;


    /* =====================================
       2. FORMAT NAIRA
    ===================================== */

    function formatMoney(amount) {

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 2
        }).format(Number(amount) || 0);

    }


    /* =====================================
       3. ESCAPE HTML
    ===================================== */

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    }


    /* =====================================
       4. SAFE IMAGE URL
    ===================================== */

    function getSafeImageURL(item) {

        const image =
            item.image ||
            item.image_url ||
            item.product?.images?.find(image => image.is_primary)?.image ||
            item.product?.images?.[0]?.image ||
            "";

        if (!image) return "";

        try {

            const url = new URL(image, window.location.href);

            if (!["http:", "https:"].includes(url.protocol)) {
                return "";
            }

            return url.href;

        } catch {

            return "";

        }

    }


    /* =====================================
       5. THREE-STEP NAVIGATION
    ===================================== */

    function showStep(step) {

        const targetPanel = document.getElementById(`step${step}`);

        if (!targetPanel) return;

        panels.forEach(panel => {
            panel.classList.remove("active");
        });

        targetPanel.classList.add("active");

        progressSteps.forEach((item, index) => {

            item.classList.remove("active", "completed");

            if (index + 1 < step) {
                item.classList.add("completed");
            }

            if (index + 1 === step) {
                item.classList.add("active");
            }

        });

        if (progressFill) {
            progressFill.style.width = `${((step - 1) / 2) * 100}%`;
        }

        const descriptions = {
            1: "Step 1 of 3 · Contact information",
            2: "Step 2 of 3 · Delivery details",
            3: "Step 3 of 3 · Pay on Delivery"
        };

        if (stepDescription) {
            stepDescription.textContent = descriptions[step];
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    /* =====================================
       6. CONTACT FORM
    ===================================== */

    contactForm?.addEventListener("submit", event => {

        event.preventDefault();

        if (!contactForm.reportValidity()) return;

        showStep(2);

    });


    /* =====================================
       7. DELIVERY FORM
    ===================================== */

    deliveryForm?.addEventListener("submit", event => {

        event.preventDefault();

        if (!deliveryForm.reportValidity()) return;

        showStep(3);

    });


    /* =====================================
       8. BACK BUTTONS
    ===================================== */

    document.querySelectorAll("[data-back]").forEach(button => {

        button.addEventListener("click", () => {

            const step = Number(button.dataset.back);

            if (step >= 1 && step <= 3) {
                showStep(step);
            }

        });

    });


    /* =====================================
       9. DELIVERY METHOD
       Standard delivery is free.
       Express delivery is not supported.
    ===================================== */

    document.querySelectorAll(".delivery-option").forEach(option => {

        const radio = option.querySelector('input[type="radio"]');

        if (!radio) return;

        const isExpress =
            radio.value.toLowerCase() === "express";

        if (isExpress) {

            radio.checked = false;
            radio.disabled = true;

            option.classList.remove("selected");

            return;

        }

        radio.checked = true;
        option.classList.add("selected");

        option.addEventListener("click", () => {

            if (radio.disabled) return;

            document.querySelectorAll(".delivery-option").forEach(item => {
                item.classList.remove("selected");
            });

            option.classList.add("selected");
            radio.checked = true;

            updateTotals();

        });

    });


    /* =====================================
       10. PAYMENT METHOD
    ===================================== */

    const paymentInput = document.querySelector(
        'input[name="paymentMethod"][value="cash_on_delivery"]'
    );

    if (paymentInput) {

        paymentInput.checked = true;

        paymentInput.closest(".payment-option")?.classList.add("selected");

    }


    /* =====================================
       11. ORDER TOTALS
    ===================================== */

    function updateTotals() {

        if (subtotalElement) {
            subtotalElement.textContent = formatMoney(cartSubtotal);
        }

        if (shippingElement) {
            shippingElement.textContent = "Free";
        }

        if (totalElement) {
            totalElement.textContent = formatMoney(cartSubtotal);
        }

    }


    /* =====================================
       12. CART EMPTY MESSAGE
    ===================================== */

    function showCartMessage(message) {

        if (!checkoutItems) return;

        checkoutItems.innerHTML = `
            <div class="empty-cart-message">
                <p>${escapeHTML(message)}</p>
            </div>
        `;

    }


    /* =====================================
       13. LOAD CART
    ===================================== */

    async function loadCheckoutCart() {

        if (!checkoutItems) return;

        cartLoaded = false;
        cartSubtotal = 0;

        updateTotals();

        try {

            if (
                typeof Cart === "undefined" ||
                typeof Cart.getCart !== "function"
            ) {

                showCartMessage("Cart service is unavailable. Please refresh the page.");

                return;

            }

            const response = await Cart.getCart();

            const items = Array.isArray(response?.items)
                ? response.items
                : [];

            if (!items.length) {

                showCartMessage("Your cart is currently empty.");

                return;

            }

            /*
             * Use the backend cart total as the
             * authoritative subtotal.
             */

            const backendTotal = Number(response.total_price);

            cartSubtotal = Number.isFinite(backendTotal)
                ? backendTotal
                : 0;

            /*
             * Render individual cart items.
             */

            checkoutItems.innerHTML = items.map(item => {

                const name = escapeHTML(
                    item.product_name ||
                    item.name ||
                    "Product"
                );

                const quantity = Math.max(
                    1,
                    Number(item.quantity) || 1
                );

                const itemSubtotal = Number(item.subtotal);

                const unitPrice = Number(item.price);

                const itemTotal = Number.isFinite(itemSubtotal)
                    ? itemSubtotal
                    : (
                        Number.isFinite(unitPrice)
                            ? unitPrice * quantity
                            : 0
                    );

                const imageURL = getSafeImageURL(item);

                return `
                    <div class="summary-product">

                        ${
                            imageURL
                                ? `
                                    <img
                                        src="${escapeHTML(imageURL)}"
                                        alt="${name}"
                                        onerror="this.style.display='none'"
                                    >
                                `
                                : ""
                        }

                        <div class="summary-product-info">

                            <h4>${name}</h4>

                            <p>Quantity: ${quantity}</p>

                        </div>

                        <span class="summary-product-price">
                            ${formatMoney(itemTotal)}
                        </span>

                    </div>
                `;

            }).join("");

            /*
             * If the backend did not provide a valid
             * total_price, calculate from item subtotals.
             */

            if (!Number.isFinite(backendTotal)) {

                cartSubtotal = items.reduce((total, item) => {

                    const quantity = Math.max(
                        1,
                        Number(item.quantity) || 1
                    );

                    const subtotal = Number(item.subtotal);

                    if (Number.isFinite(subtotal)) {
                        return total + subtotal;
                    }

                    const price = Number(item.price);

                    return total + (
                        Number.isFinite(price)
                            ? price * quantity
                            : 0
                    );

                }, 0);

            }

            cartLoaded = cartSubtotal > 0;

            updateTotals();

        } catch (error) {

            console.error("Checkout cart error:", error);

            showCartMessage(
                "Unable to load your cart. Please refresh and try again."
            );

        }

    }


    /* =====================================
       14. VALIDATE CHECKOUT INFORMATION
    ===================================== */

    function getOrderData() {

        const firstName =
            document.getElementById("firstName")?.value.trim() || "";

        const lastName =
            document.getElementById("lastName")?.value.trim() || "";

        const phone =
            document.getElementById("phone")?.value.trim() || "";

        const address =
            document.getElementById("address")?.value.trim() || "";

        const city =
            document.getElementById("city")?.value.trim() || "";

        const state =
            document.getElementById("state")?.value.trim() || "";

        const postalCode =
            document.getElementById("postalCode")?.value.trim() || "";

        const country =
            document.getElementById("country")?.value.trim() || "";

        const fullName = `${firstName} ${lastName}`.trim();

        const fullAddress = [
            address,
            city,
            state,
            postalCode,
            country
        ].filter(Boolean).join(", ");

        return {
            full_name: fullName,
            phone,
            address: fullAddress
        };

    }


    /* =====================================
       15. PLACE ORDER
    ===================================== */

    paymentForm?.addEventListener("submit", async event => {

        event.preventDefault();

        if (orderSubmitting) return;

        if (!paymentForm.reportValidity()) return;

        if (!contactForm?.reportValidity()) {

            showStep(1);

            return;

        }

        if (!deliveryForm?.reportValidity()) {

            showStep(2);

            return;

        }

        /* Validate checkout service */

        if (
            typeof Checkout === "undefined" ||
            typeof Checkout.createOrder !== "function"
        ) {

            alert("Checkout service is unavailable. Please refresh the page.");

            return;

        }

        /* Validate authentication */

        if (
            typeof API === "undefined" ||
            typeof API.isAuthenticated !== "function" ||
            !API.isAuthenticated()
        ) {

            alert("Please log in before placing your order.");

            window.location.href = "login.html";

            return;

        }

        /* Validate cart */

        if (!cartLoaded || cartSubtotal <= 0) {

            alert("Your cart is empty or could not be loaded. Please check your cart.");

            return;

        }

        /* Validate payment method */

        const selectedPayment = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (
            !selectedPayment ||
            selectedPayment.value !== "cash_on_delivery"
        ) {

            alert("Please select Pay on Delivery.");

            return;

        }

        /* Collect order information */

        const orderData = getOrderData();

        if (
            !orderData.full_name ||
            !orderData.phone ||
            !orderData.address
        ) {

            alert("Please complete your contact and delivery information.");

            return;

        }

        /* Prevent duplicate submissions */

        orderSubmitting = true;

        if (placeOrderBtn) {

            placeOrderBtn.disabled = true;
            placeOrderBtn.textContent = "Placing your order...";

        }

        try {

            const response = await Checkout.createOrder(orderData);

            if (!response || !response.id) {

                throw new Error(
                    "The server did not return a valid order confirmation."
                );

            }

            const orderTotal = Number(response.total_amount || 0);

            const confirmation = `
Order placed successfully!

Order ID: #${response.id}

Total: ${formatMoney(orderTotal)}

Status: ${response.status || "pending"}

Payment: Pay on Delivery

Your cart has been cleared.
            `;

            alert(confirmation);

            window.location.href = "orders.html";

        } catch (error) {

            console.error("Order submission error:", error);

            alert(
                error.message ||
                "Unable to place your order. Please try again."
            );

            orderSubmitting = false;

            if (placeOrderBtn) {

                placeOrderBtn.disabled = false;
                placeOrderBtn.textContent = "Place Order";

            }

        }

    });


    /* =====================================
       16. INITIALIZE CHECKOUT
    ===================================== */

    showStep(1);

    loadCheckoutCart();

});
