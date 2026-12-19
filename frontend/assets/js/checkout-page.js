/* =========================================
   EAGLE ARENA — CHECKOUT PAGE
   Three-step checkout
   Contact → Delivery → Payment
   Pay on Delivery
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* =====================================
       ELEMENTS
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

    const STANDARD_DELIVERY_FEE = 0;


    /* =====================================
       HELPERS
    ===================================== */

    function $(selector) {
        return document.querySelector(selector);
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char]));
    }

    function formatMoney(amount) {
        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 2
        }).format(Number(amount) || 0);
    }

    function showMessage(message) {
        window.alert(message);
    }


    /* =====================================
       THREE-STEP NAVIGATION
    ===================================== */

    function showStep(step) {
        const selectedPanel = document.getElementById(`step${step}`);

        if (!selectedPanel) {
            console.error(`Checkout step ${step} was not found.`);
            return;
        }

        panels.forEach(panel => {
            panel.classList.remove("active");
        });

        selectedPanel.classList.add("active");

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
            progressFill.style.width =
                `${((step - 1) / 2) * 100}%`;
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
       CONTACT FORM
    ===================================== */

    contactForm?.addEventListener("submit", event => {
        event.preventDefault();

        if (!contactForm.reportValidity()) return;

        showStep(2);
    });


    /* =====================================
       DELIVERY FORM
    ===================================== */

    deliveryForm?.addEventListener("submit", event => {
        event.preventDefault();

        if (!deliveryForm.reportValidity()) return;

        showStep(3);
    });


    /* =====================================
       BACK BUTTONS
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
       DELIVERY METHOD

       Backend currently supports standard
       free delivery only.

       Express delivery is not charged or
       represented as a separate service.
    ===================================== */

    function initializeDelivery() {
        const options = document.querySelectorAll(".delivery-option");

        let standardOption = null;

        options.forEach(option => {
            const radio = option.querySelector('input[type="radio"]');

            if (!radio) return;

            const value = String(radio.value).toLowerCase();

            if (
                value === "standard" ||
                value === "free" ||
                value === "free_delivery"
            ) {
                standardOption = option;
            }

            if (value === "express") {
                radio.disabled = true;
                option.classList.remove("selected");
            }
        });

        if (standardOption) {
            const radio = standardOption.querySelector('input[type="radio"]');

            radio.checked = true;
            standardOption.classList.add("selected");
        }

        options.forEach(option => {
            option.addEventListener("click", () => {
                const radio = option.querySelector('input[type="radio"]');

                if (!radio || radio.disabled) return;

                const value = String(radio.value).toLowerCase();

                if (value === "express") return;

                options.forEach(item => {
                    item.classList.remove("selected");
                });

                option.classList.add("selected");
                radio.checked = true;

                updateTotals();
            });
        });
    }


    /* =====================================
       PAYMENT METHOD

       Pay on Delivery only.
    ===================================== */

    function initializePayment() {
        const paymentOptions = document.querySelectorAll(".payment-option");

        const paymentInput = document.querySelector(
            'input[name="paymentMethod"][value="cash_on_delivery"]'
        );

        if (!paymentInput) return;

        paymentInput.checked = true;

        paymentOptions.forEach(option => {
            option.classList.remove("selected");
        });

        paymentInput.closest(".payment-option")?.classList.add("selected");
    }


    /* =====================================
       ORDER TOTALS

       Standard delivery is free.
    ===================================== */

    function updateTotals() {
        if (subtotalElement) {
            subtotalElement.textContent = formatMoney(cartSubtotal);
        }

        if (shippingElement) {
            shippingElement.textContent = "Free";
        }

        if (totalElement) {
            totalElement.textContent = formatMoney(
                cartSubtotal + STANDARD_DELIVERY_FEE
            );
        }
    }


    /* =====================================
       LOAD CART

       GET /cart/
    ===================================== */

    async function loadCheckoutCart() {
        if (!checkoutItems) return;

        try {
            if (
                typeof Cart === "undefined" ||
                typeof Cart.getCart !== "function"
            ) {
                throw new Error("Cart service is unavailable.");
            }

            const response = await Cart.getCart();

            const items = Array.isArray(response?.items)
                ? response.items
                : [];

            if (!items.length) {
                cartSubtotal = 0;
                cartLoaded = false;

                checkoutItems.innerHTML = `
                    <div class="empty-cart-message">
                        <p>Your cart is currently empty.</p>
                    </div>
                `;

                updateTotals();
                return;
            }

            cartSubtotal = 0;

            checkoutItems.innerHTML = items.map(item => {
                const name = item.product_name ||
                    item.product?.name ||
                    item.name ||
                    "Product";

                const quantity = Math.max(
                    1,
                    Number(item.quantity) || 1
                );

                const price = Number(item.price) ||
                    Number(item.product?.price) ||
                    0;

                const image = item.image ||
                    item.image_url ||
                    item.product?.images?.[0]?.image ||
                    "";

                const itemTotal = price * quantity;

                cartSubtotal += itemTotal;

                return `
                    <div class="summary-product">

                        <img
                            src="${escapeHTML(image)}"
                            alt="${escapeHTML(name)}"
                            onerror="this.style.display='none'"
                        >

                        <div class="summary-product-info">
                            <h4>${escapeHTML(name)}</h4>
                            <p>Quantity: ${quantity}</p>
                        </div>

                        <span class="summary-product-price">
                            ${formatMoney(itemTotal)}
                        </span>

                    </div>
                `;
            }).join("");

            cartLoaded = cartSubtotal > 0;

            updateTotals();

        } catch (error) {
            console.error("Checkout cart error:", error);

            cartLoaded = false;
            cartSubtotal = 0;

            checkoutItems.innerHTML = `
                <div class="empty-cart-message">
                    <p>Unable to load your cart. Please try again.</p>
                </div>
            `;

            updateTotals();
        }
    }


    /* =====================================
       PLACE ORDER

       POST /orders/checkout/

       Accepted fields:
       - full_name
       - phone
       - address

       Payment:
       Pay on Delivery.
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

        /* CHECK CHECKOUT SERVICE */

        if (
            typeof Checkout === "undefined" ||
            typeof Checkout.createOrder !== "function"
        ) {
            showMessage(
                "Checkout service is unavailable. Please refresh the page."
            );

            return;
        }

        /* CHECK AUTHENTICATION */

        if (
            typeof API === "undefined" ||
            !API.isAuthenticated()
        ) {
            showMessage(
                "Please log in before placing your order."
            );

            window.location.href = "login.html";
            return;
        }

        /* CHECK CART */

        if (!cartLoaded || cartSubtotal <= 0) {
            showMessage(
                "Your cart is empty or could not be loaded. Please check your cart."
            );

            return;
        }

        /* CHECK PAYMENT METHOD */

        const selectedPayment = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (
            !selectedPayment ||
            selectedPayment.value !== "cash_on_delivery"
        ) {
            showMessage("Please select Pay on Delivery.");
            return;
        }

        /* COLLECT CUSTOMER DETAILS */

        const firstName =
            $("#firstName")?.value.trim() || "";

        const lastName =
            $("#lastName")?.value.trim() || "";

        const phone =
            $("#phone")?.value.trim() || "";

        const address =
            $("#address")?.value.trim() || "";

        const city =
            $("#city")?.value.trim() || "";

        const state =
            $("#state")?.value.trim() || "";

        const postalCode =
            $("#postalCode")?.value.trim() || "";

        const country =
            $("#country")?.value.trim() || "";

        const fullName = `${firstName} ${lastName}`.trim();

        const fullAddress = [
            address,
            city,
            state,
            postalCode,
            country
        ].filter(Boolean).join(", ");

        if (!fullName || !phone || !fullAddress) {
            showMessage(
                "Please complete your contact and delivery information."
            );

            return;
        }

        /* BACKEND ACCEPTS ONLY THESE THREE FIELDS */

        const orderData = {
            full_name: fullName,
            phone,
            address: fullAddress
        };

        /* PREVENT DUPLICATE SUBMISSIONS */

        orderSubmitting = true;

        if (placeOrderBtn) {
            placeOrderBtn.disabled = true;
            placeOrderBtn.textContent = "Placing your order...";
        }

        try {
            const response = await Checkout.createOrder(orderData);

            if (
                !response ||
                typeof response.id === "undefined"
            ) {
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

Your order has been submitted successfully.
            `;

            showMessage(confirmation);

            /*
             * The backend automatically clears the
             * cart after successful order creation.
             *
             * Do not clear it before confirmation.
             */

            window.location.href = "orders.html";

        } catch (error) {
            console.error("Order submission error:", error);

            showMessage(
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
       INITIALIZE CHECKOUT
    ===================================== */

    initializeDelivery();
    initializePayment();

    updateTotals();
    showStep(1);

    loadCheckoutCart();

});
