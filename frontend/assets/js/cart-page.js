/* =========================================
   EAGLE ARENA — CART PAGE
   Temporary Frontend Testing Version

   Backend is not ready yet.
   Uses localStorage temporarily.
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       ELEMENTS
    ===================================== */

    const cartItemsContainer = document.getElementById("cartItems");
    const emptyCart = document.getElementById("emptyCart");

    const cartItemCount = document.getElementById("cartItemCount");
    const cartProductCount = document.getElementById("cartProductCount");

    const cartSubtotal = document.getElementById("cartSubtotal");
    const cartShipping = document.getElementById("cartShipping");
    const cartDiscount = document.getElementById("cartDiscount");
    const cartTotal = document.getElementById("cartTotal");

    const clearCartBtn = document.getElementById("clearCartBtn");
    const checkoutButton = document.getElementById("checkoutButton");

    const cartBottomActions = document.getElementById("cartBottomActions");
    const cartSummary = document.getElementById("cartSummary");


    /* =====================================
       TEMPORARY STORAGE
    ===================================== */

    const STORAGE_KEY = "eagleArenaDemoCart";

    /*
       These products are temporary examples
       for testing the cart interface.

       They will be replaced with real API
       products when the backend is ready.
    */

    const demoProducts = [

        {
            id: 1,
            product_name: "Premium Smartphone",
            brand: "Technology",
            price: 450000,
            quantity: 1,
            image: ""
        },

        {
            id: 2,
            product_name: "Wireless Headphones",
            brand: "Audio",
            price: 85000,
            quantity: 2,
            image: ""
        }

    ];


    /* =====================================
       LOAD TEMPORARY CART
    ===================================== */

    function getStoredCart() {

        try {

            const savedCart = localStorage.getItem(STORAGE_KEY);

            if (savedCart === null) {

                localStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(demoProducts)
                );

                return [...demoProducts];

            }

            const parsedCart = JSON.parse(savedCart);

            return Array.isArray(parsedCart) ? parsedCart : [];

        } catch (error) {

            console.error("Unable to load temporary cart:", error);

            return [];

        }

    }


    let cart = getStoredCart();


    /* =====================================
       SAVE CART
    ===================================== */

    function saveCart() {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(cart)
        );

    }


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
       ESCAPE HTML
    ===================================== */

    function escapeHTML(value) {

        return String(value ?? "").replace(/[&<>"']/g, character => {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];

        });

    }


    /* =====================================
       CALCULATE CART TOTALS
    ===================================== */

    function calculateTotals() {

        const subtotal = cart.reduce((total, item) => {

            return total +
                (Number(item.price) * Number(item.quantity));

        }, 0);

        const totalItems = cart.reduce((total, item) => {

            return total + Number(item.quantity);

        }, 0);

        return {
            subtotal,
            totalItems
        };

    }


    /* =====================================
       UPDATE ORDER SUMMARY
    ===================================== */

    function updateSummary() {

        const totals = calculateTotals();

        cartSubtotal.textContent = formatMoney(totals.subtotal);

        cartShipping.textContent = "Calculated at checkout";

        cartDiscount.textContent = formatMoney(0);

        cartTotal.textContent = formatMoney(totals.subtotal);

        cartItemCount.textContent =
            `${totals.totalItems} ${totals.totalItems === 1 ? "Item" : "Items"}`;

        cartProductCount.textContent =
            `${cart.length} ${cart.length === 1 ? "product" : "products"}`;

    }


    /* =====================================
       RENDER CART PRODUCTS
    ===================================== */

    function renderCart() {

        if (!cartItemsContainer) return;

        if (cart.length === 0) {

            cartItemsContainer.innerHTML = "";

            emptyCart.hidden = false;

            cartBottomActions.style.display = "none";

            cartSummary.style.display = "none";

            updateSummary();

            return;

        }


        emptyCart.hidden = true;

        cartBottomActions.style.display = "flex";

        cartSummary.style.display = "block";


        cartItemsContainer.innerHTML = cart.map(item => {

            const id = escapeHTML(item.id);

            const name = escapeHTML(item.product_name);

            const brand = escapeHTML(item.brand || "Eagle Arena");

            const price = Number(item.price);

            const quantity = Number(item.quantity);

            const image = item.image
                ? `
                    <img
                        src="${escapeHTML(item.image)}"
                        alt="${name}"
                        onerror="this.parentElement.innerHTML='<i class=\\'fas fa-box-open\\'></i>'"
                    >
                `
                : `<i class="fas fa-box-open"></i>`;


            return `

                <article class="cart-item" data-id="${id}">

                    <div class="cart-item-image">
                        ${image}
                    </div>


                    <div class="cart-item-info">

                        <span class="cart-item-brand">
                            ${brand}
                        </span>

                        <h3>${name}</h3>

                        <p>Available for purchase</p>

                        <span class="cart-item-stock">
                            <i class="fas fa-circle"></i>
                            In your cart
                        </span>

                    </div>


                    <div class="cart-item-actions">

                        <strong class="cart-item-price">
                            ${formatMoney(price * quantity)}
                        </strong>


                        <div class="quantity-control">

                            <button
                                type="button"
                                data-action="decrease"
                                data-id="${id}"
                                aria-label="Decrease quantity"
                            >
                                <i class="fas fa-minus"></i>
                            </button>


                            <span>${quantity}</span>


                            <button
                                type="button"
                                data-action="increase"
                                data-id="${id}"
                                aria-label="Increase quantity"
                            >
                                <i class="fas fa-plus"></i>
                            </button>

                        </div>


                        <button
                            type="button"
                            class="remove-cart-item"
                            data-action="remove"
                            data-id="${id}"
                        >

                            <i class="far fa-trash-alt"></i>
                            Remove

                        </button>

                    </div>

                </article>

            `;

        }).join("");


        updateSummary();

    }


    /* =====================================
       UPDATE QUANTITY
    ===================================== */

    function updateQuantity(productId, change) {

        const item = cart.find(product =>
            String(product.id) === String(productId)
        );

        if (!item) return;

        const newQuantity = Number(item.quantity) + change;

        if (newQuantity < 1) return;

        item.quantity = newQuantity;

        saveCart();

        renderCart();

    }


    /* =====================================
       REMOVE PRODUCT
    ===================================== */

    function removeProduct(productId) {

        cart = cart.filter(item =>
            String(item.id) !== String(productId)
        );

        saveCart();

        renderCart();

    }


    /* =====================================
       CLEAR CART
    ===================================== */

    function clearCart() {

        if (cart.length === 0) return;

        const confirmed = confirm(
            "Are you sure you want to remove all items from your cart?"
        );

        if (!confirmed) return;

        cart = [];

        saveCart();

        renderCart();

    }


    /* =====================================
       CART BUTTON EVENTS
    ===================================== */

    cartItemsContainer.addEventListener("click", event => {

        const button = event.target.closest("[data-action]");

        if (!button) return;

        const action = button.dataset.action;

        const productId = button.dataset.id;


        if (action === "increase") {

            updateQuantity(productId, 1);

        }


        if (action === "decrease") {

            updateQuantity(productId, -1);

        }


        if (action === "remove") {

            removeProduct(productId);

        }

    });


    /* =====================================
       CLEAR CART BUTTON
    ===================================== */

    if (clearCartBtn) {

        clearCartBtn.addEventListener("click", clearCart);

    }


    /* =====================================
       CHECKOUT BUTTON
    ===================================== */

    if (checkoutButton) {

        checkoutButton.addEventListener("click", event => {

            if (cart.length === 0) {

                event.preventDefault();

                alert("Your cart is empty. Add products before checkout.");

            }

        });

    }


    /* =====================================
       INITIALIZE CART PAGE
    ===================================== */

    renderCart();

});