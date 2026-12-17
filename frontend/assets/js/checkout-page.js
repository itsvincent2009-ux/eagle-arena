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

        document.getElementById(`step${step}`).classList.add("active");


        progressSteps.forEach((item, index) => {

            item.classList.remove("active", "completed");

            if (index + 1 < step) {
                item.classList.add("completed");
            }

            if (index + 1 === step) {
                item.classList.add("active");
            }

        });


        progressFill.style.width = `${((step - 1) / 2) * 100}%`;


        const descriptions = {
            1: "Step 1 of 3 · Contact information",
            2: "Step 2 of 3 · Delivery details",
            3: "Step 3 of 3 · Payment"
        };

        stepDescription.textContent = descriptions[step];

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    /* =====================================
       STEP 1
    ===================================== */

    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!contactForm.reportValidity()) return;

        showStep(2);

    });


    /* =====================================
       STEP 2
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

            radio.checked = true;

            deliveryFee = radio.value === "express" ? 2500 : 0;

            updateTotals();

        });

    });


    /* =====================================
       PAYMENT METHOD
    ===================================== */

    document.querySelectorAll(".payment-option").forEach(option => {

        option.addEventListener("click", () => {

            document.querySelectorAll(".payment-option").forEach(item => {
                item.classList.remove("selected");
            });

            option.classList.add("selected");

            option.querySelector("input").checked = true;

        });

    });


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

        const container = document.getElementById("checkoutItems");

        try {

            if (!window.Cart || typeof Cart.getCart !== "function") {

                container.innerHTML = `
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

                container.innerHTML = `
                    <div class="empty-cart-message">
                        <i class="fas fa-shopping-basket"></i>
                        <p>Your cart is currently empty.</p>
                    </div>
                `;

                return;

            }


            cartSubtotal = 0;

            container.innerHTML = items.map(item => {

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

            container.innerHTML = `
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

        alert(
            "Your checkout details are ready. Payment processing will be connected when the Eagle Arena backend and Paystack integration are available."
        );

    });


    /* =====================================
       INITIALIZE
    ===================================== */

    showStep(1);

    loadCheckoutCart();

});