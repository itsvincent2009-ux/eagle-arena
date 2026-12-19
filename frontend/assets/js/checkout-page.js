document.addEventListener("DOMContentLoaded", () => {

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

    let currentStep = 1;
    let cartSubtotal = 0;
    let deliveryFee = 0;


    /* =====================================
       FORMAT NAIRA
    ===================================== */

    function formatMoney(amount) {

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 2
        }).format(amount);

    }


    /* =====================================
       THREE STEP NAVIGATION
    ===================================== */

    function showStep(step) {

        currentStep = step;

        panels.forEach(panel => {
            panel.classList.remove("active");
        });

        const activePanel = document.getElementById(`step${step}`);

        if (activePanel) {
            activePanel.classList.add("active");
        }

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
       STEP 1 — CONTACT
    ===================================== */

    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!contactForm.reportValidity()) return;

        showStep(2);

    });


    /* =====================================
       STEP 2 — DELIVERY
    ===================================== */

    deliveryForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!deliveryForm.reportValidity()) return;

        showStep(3);

    });


    /* =====================================
       BACK BUTTONS
    ===================================== */

    document.querySelectorAll("[data-back]").forEach(button => {

        button.addEventListener("click", () => {

            const previousStep = Number(button.dataset.back);

            showStep(previousStep);

        });

    });


    /* =====================================
       DELIVERY METHOD
    ===================================== */

    document.querySelectorAll(".delivery-option").forEach(option => {

        option.addEventListener("click", () => {

            document.querySelectorAll(".delivery-option").forEach(item => {
                item.classList.remove("selected");
            });

            option.classList.add("selected");

            const radio = option.querySelector("input");

            if (!radio) return;

            radio.checked = true;

            deliveryFee = radio.value === "express" ? 2500 : 0;

            updateTotals();

        });

    });


    /* =====================================
       PAYMENT — CASH ON DELIVERY ONLY
    ===================================== */

    function initializePaymentMethod() {

        const paymentOptions = document.querySelectorAll(".payment-option");
        const paymentInputs = document.querySelectorAll(
            'input[name="paymentMethod"]'
        );

        paymentInputs.forEach(input => {
            input.checked = false;
        });

        paymentOptions.forEach(option => {
            option.classList.remove("selected");
        });

        const cashOnDeliveryInput = Array.from(paymentInputs).find(input => {
            return input.value === "cash_on_delivery";
        });

        if (cashOnDeliveryInput) {

            cashOnDeliveryInput.checked = true;

            const selectedOption = cashOnDeliveryInput.closest(".payment-option");

            if (selectedOption) {
                selectedOption.classList.add("selected");
            }

        }

    }


    /* =====================================
       ORDER TOTALS
    ===================================== */

    function updateTotals() {

        const total = cartSubtotal + deliveryFee;

        subtotalElement.textContent = formatMoney(cartSubtotal);

        shippingElement.textContent = deliveryFee === 0
            ? "Free"
            : formatMoney(deliveryFee);

        totalElement.textContent = formatMoney(total);

    }


    /* =====================================
       LOAD CART
    ===================================== */

    async function loadCheckoutCart() {

        try {

            if (!window.Cart || typeof Cart.getCart !== "function") {

                checkoutItems.innerHTML = `
                    <div class="empty-cart-message">
                        <i class="fas fa-shopping-basket"></i>
                        <p>Your cart will appear here once the cart service is connected.</p>
                    </div>
                `;

                return;

            }

            const response = await Cart.getCart();

            const items = Array.isArray(response?.items)
                ? response.items
                : [];

            if (items.length === 0) {

                checkoutItems.innerHTML = `
                    <div class="empty-cart-message">
                        <i class="fas fa-shopping-basket"></i>
                        <p>Your cart is currently empty.</p>
                    </div>
                `;

                return;

            }

            cartSubtotal = 0;

            checkoutItems.innerHTML = items.map(item => {

                const name = item.product_name || item.name || "Product";

                const quantity = Number(item.quantity || 1);

                const price = Number(item.price || 0);

                const image = item.image || item.image_url || "";

                const itemTotal = price * quantity;

                cartSubtotal += itemTotal;

                return `
                    <div class="summary-product">

                        <img
                            src="${image}"
                            alt="${name}"
                            onerror="this.style.display='none'"
                        >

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

            updateTotals();

        } catch (error) {

            console.error("Checkout cart error:", error);

            checkoutItems.innerHTML = `
                <div class="empty-cart-message">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>Unable to load your cart. Please try again.</p>
                </div>
            `;

        }

    }


    /* =====================================
       PLACE ORDER
    ===================================== */

    paymentForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!paymentForm.reportValidity()) return;

        const paymentMethod = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (!paymentMethod || paymentMethod.value !== "cash_on_delivery") {

            alert("Please select Pay on Delivery.");

            return;

        }

        alert(
            "Your checkout details are ready. Your order will use Pay on Delivery. Order submission will be connected once the backend checkout payload is confirmed."
        );

    });


    /* =====================================
       INITIALIZE
    ===================================== */

    initializePaymentMethod();

    showStep(1);

    loadCheckoutCart();

});
