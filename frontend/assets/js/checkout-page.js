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
    const placeOrderBtn = document.getElementById("placeOrderBtn");

    let cartSubtotal = 0;
    let deliveryFee = 0;
    let orderSubmitting = false;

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
            3: "Step 3 of 3 · Pay on Delivery"
        };

        stepDescription.textContent = descriptions[step];

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }


    /* =====================================
       CONTACT FORM
    ===================================== */

    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        if (!contactForm.reportValidity()) return;

        showStep(2);

    });


    /* =====================================
       DELIVERY FORM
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

            showStep(Number(button.dataset.back));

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

    const paymentInput = document.querySelector(
        'input[name="paymentMethod"][value="cash_on_delivery"]'
    );

    if (paymentInput) {

        paymentInput.checked = true;

        paymentInput.closest(".payment-option")?.classList.add("selected");

    }


    /* =====================================
       ORDER TOTALS
    ===================================== */

    function updateTotals() {

        subtotalElement.textContent = formatMoney(cartSubtotal);

        shippingElement.textContent = deliveryFee === 0
            ? "Free"
            : formatMoney(deliveryFee);

        totalElement.textContent = formatMoney(cartSubtotal + deliveryFee);

    }


    /* =====================================
       LOAD CART
    ===================================== */

    async function loadCheckoutCart() {

        try {

            if (typeof Cart === "undefined" || typeof Cart.getCart !== "function") {

                checkoutItems.innerHTML = `
                    <div class="empty-cart-message">
                        <p>Cart service is unavailable.</p>
                    </div>
                `;

                return;

            }

            const response = await Cart.getCart();

            const items = Array.isArray(response?.items)
                ? response.items
                : [];

            if (!items.length) {

                checkoutItems.innerHTML = `
                    <div class="empty-cart-message">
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
                    <p>Unable to load your cart. Please try again.</p>
                </div>
            `;

        }

    }


    /* =====================================
       PLACE ORDER
    ===================================== */

    paymentForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (orderSubmitting) return;

        if (!paymentForm.reportValidity()) return;

        if (!contactForm.reportValidity()) {
            showStep(1);
            return;
        }

        if (!deliveryForm.reportValidity()) {
            showStep(2);
            return;
        }

       if (typeof Checkout === "undefined" || typeof Checkout.createOrder !== "function") {

    alert("Checkout service is unavailable. Please refresh the page.");

    return;

}

if (typeof API === "undefined" || typeof API.isAuthenticated !== "function" || !API.isAuthenticated()) {

    alert("Please log in before placing your order.");

    window.location.href = "login.html";

    return;

}
        if (cartSubtotal <= 0) {

            alert("Your cart is empty. Please add products before checking out.");

            return;

        }

        const selectedPayment = document.querySelector(
            'input[name="paymentMethod"]:checked'
        );

        if (!selectedPayment || selectedPayment.value !== "cash_on_delivery") {

            alert("Please select Pay on Delivery.");

            return;

        }

        const firstName = document.getElementById("firstName").value.trim();
        const lastName = document.getElementById("lastName").value.trim();

        const phone = document.getElementById("phone").value.trim();

        const address = document.getElementById("address").value.trim();
        const city = document.getElementById("city").value.trim();
        const state = document.getElementById("state").value.trim();
        const postalCode = document.getElementById("postalCode").value.trim();
        const country = document.getElementById("country").value.trim();

        const fullAddress = [
            address,
            city,
            state,
            postalCode,
            country
        ].filter(Boolean).join(", ");

        const orderData = {
            full_name: `${firstName} ${lastName}`.trim(),
            phone: phone,
            address: fullAddress
        };

        orderSubmitting = true;

        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = "Placing your order...";

        try {

            const response = await Checkout.createOrder(orderData);

            if (!response || !response.id) {
                throw new Error("The server did not return a valid order confirmation.");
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

            window.location.href = `orders.html`;

        } catch (error) {

            console.error("Order submission error:", error);

            alert(
                error.message ||
                "Unable to place your order. Please try again."
            );

            orderSubmitting = false;

            placeOrderBtn.disabled = false;
            placeOrderBtn.textContent = "Place Order";

        }

    });


    /* =====================================
       INITIALIZE
    ===================================== */

    showStep(1);

    loadCheckoutCart();

});
