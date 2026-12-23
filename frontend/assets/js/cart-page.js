/* =========================================
   EAGLE ARENA — CART PAGE
   Django REST API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    "use strict";

    /* =====================================
       1. ELEMENTS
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
       2. FORMAT MONEY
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
       4. CALCULATE TOTALS
    ===================================== */

    function calculateTotals(items) {

        return items.reduce((totals, item) => {

            const price = Number(item.product_price) || 0;
            const quantity = Number(item.quantity) || 0;

            totals.subtotal += price * quantity;
            totals.totalItems += quantity;

            return totals;

        }, {
            subtotal: 0,
            totalItems: 0
        });

    }


    /* =====================================
       5. UPDATE SUMMARY
    ===================================== */

    function updateSummary(items) {

        const totals = calculateTotals(items);

        if (cartSubtotal) {
            cartSubtotal.textContent = formatMoney(totals.subtotal);
        }

        if (cartShipping) {
            cartShipping.textContent = "Calculated at checkout";
        }

        if (cartDiscount) {
            cartDiscount.textContent = formatMoney(0);
        }

        if (cartTotal) {
            cartTotal.textContent = formatMoney(totals.subtotal);
        }

        if (cartItemCount) {
            cartItemCount.textContent =
                `${totals.totalItems} ${totals.totalItems === 1 ? "Item" : "Items"}`;
        }

        if (cartProductCount) {
            cartProductCount.textContent =
                `${items.length} ${items.length === 1 ? "product" : "products"}`;
        }

    }


    /* =====================================
       6. RENDER EMPTY CART
    ===================================== */

    function renderEmptyCart() {

        if (cartItemsContainer) {
            cartItemsContainer.innerHTML = "";
        }

        if (emptyCart) {
            emptyCart.hidden = false;
        }

        if (cartBottomActions) {
            cartBottomActions.style.display = "none";
        }

        if (cartSummary) {
            cartSummary.style.display = "none";
        }

        updateSummary([]);

    }


    /* =====================================
       7. RENDER CART ITEMS
    ===================================== */

    function renderCart(items) {

        if (!cartItemsContainer) return;

        if (!items.length) {
            renderEmptyCart();
            return;
        }

        if (emptyCart) {
            emptyCart.hidden = true;
        }

        if (cartBottomActions) {
            cartBottomActions.style.display = "flex";
        }

        if (cartSummary) {
            cartSummary.style.display = "block";
        }

        cartItemsContainer.innerHTML = items.map(item => {

            const id = escapeHTML(item.id);

            const productId = escapeHTML(item.product);

            const name = escapeHTML(
                item.product_name || "Product"
            );

            const price = Number(item.product_price) || 0;

            const quantity = Number(item.quantity) || 0;

            const subtotal = price * quantity;

            return `

                <article class="cart-item" data-id="${id}">

                    <div class="cart-item-image">
                        <i class="fas fa-box-open"></i>
                    </div>

                    <div class="cart-item-info">

                        <span class="cart-item-brand">
                            Eagle Arena
                        </span>

                        <h3>${name}</h3>

                        <p>Product ID: ${productId}</p>

                        <span class="cart-item-stock">
                            <i class="fas fa-circle"></i>
                            In your cart
                        </span>

                    </div>

                    <div class="cart-item-actions">

                        <strong class="cart-item-price">
                            ${formatMoney(subtotal)}
                        </strong>

                        <div class="quantity-control">

                            <button
                                type="button"
                                data-action="decrease"
                                data-id="${id}"
                                data-quantity="${quantity}"
                                aria-label="Decrease quantity"
                                ${quantity <= 1 ? "disabled" : ""}
                            >
                                <i class="fas fa-minus"></i>
                            </button>

                            <span>${quantity}</span>

                            <button
                                type="button"
                                data-action="increase"
                                data-id="${id}"
                                data-quantity="${quantity}"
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

        updateSummary(items);

    }


    /* =====================================
       8. LOAD CART FROM BACKEND
       GET /api/v1/cart/
    ===================================== */

    async function loadCart() {

        if (!cartItemsContainer) return;

        cartItemsContainer.innerHTML = `

            <div class="cart-loading">

                <i class="fas fa-spinner fa-spin"></i>

                <p>Loading your cart...</p>

            </div>

        `;

        try {

            if (typeof Cart === "undefined") {
                throw new Error("Cart service is unavailable.");
            }

            const response = await Cart.getCart();

            const items = Array.isArray(response?.items)
                ? response.items
                : [];

            renderCart(items);

        } catch (error) {

            console.error("Cart loading error:", error);

            cartItemsContainer.innerHTML = `

                <div class="cart-loading">

                    <i class="fas fa-triangle-exclamation"></i>

                    <h3>Unable to load your cart</h3>

                    <p>
                        Please check your connection and try again.
                    </p>

                    <button
                        type="button"
                        class="shop-now-button"
                        id="retryCart"
                    >
                        Retry
                    </button>

                </div>

            `;

        }

    }


    /* =====================================
       9. UPDATE QUANTITY
       Requires backend PATCH endpoint
    ===================================== */

    async function updateQuantity(itemId, quantity) {

        try {

            await Cart.updateItem(itemId, quantity);

            await loadCart();

        } catch (error) {

            console.error("Cart quantity update error:", error);

            alert(
                "Quantity updates are not yet available. Please try again later."
            );

        }

    }


    /* =====================================
       10. REMOVE PRODUCT
       Requires backend DELETE endpoint
    ===================================== */

    async function removeProduct(itemId) {

        try {

            await Cart.removeItem(itemId);

            await loadCart();

        } catch (error) {

            console.error("Remove cart item error:", error);

            alert(
                "Removing cart items is not yet available. Please try again later."
            );

        }

    }


    /* =====================================
       11. CLEAR CART
       Requires backend DELETE endpoint
    ===================================== */

    async function clearCart() {

        const confirmed = confirm(
            "Are you sure you want to remove all items from your cart?"
        );

        if (!confirmed) return;

        try {

            await Cart.clearCart();

            await loadCart();

        } catch (error) {

            console.error("Clear cart error:", error);

            alert(
                "Clearing your cart is not yet available. Please try again later."
            );

        }

    }


    /* =====================================
       12. CART ITEM EVENTS
    ===================================== */

    if (cartItemsContainer) {

        cartItemsContainer.addEventListener("click", async event => {

            const retryButton = event.target.closest("#retryCart");

            if (retryButton) {
                loadCart();
                return;
            }

            const button = event.target.closest("[data-action]");

            if (!button || button.disabled) return;

            const action = button.dataset.action;

            const itemId = button.dataset.id;

            const currentQuantity =
                Number(button.dataset.quantity) || 0;

            if (action === "increase") {

                await updateQuantity(
                    itemId,
                    currentQuantity + 1
                );

            }

            if (action === "decrease") {

                if (currentQuantity > 1) {

                    await updateQuantity(
                        itemId,
                        currentQuantity - 1
                    );

                }

            }

            if (action === "remove") {

                await removeProduct(itemId);

            }

        });

    }


    /* =====================================
       13. CLEAR CART BUTTON
    ===================================== */

    if (clearCartBtn) {

        clearCartBtn.addEventListener("click", clearCart);

    }


    /* =====================================
       14. CHECKOUT BUTTON
    ===================================== */

    if (checkoutButton) {

        checkoutButton.addEventListener("click", event => {

            const displayedCount =
                Number(
                    cartItemCount?.textContent.match(/\d+/)?.[0] || 0
                );

            if (displayedCount === 0) {

                event.preventDefault();

                alert(
                    "Your cart is empty. Add products before checkout."
                );

            }

        });

    }


    /* =====================================
       15. INITIALIZE CART PAGE
    ===================================== */

    loadCart();

});
