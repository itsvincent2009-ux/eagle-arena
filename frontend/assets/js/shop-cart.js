/* =========================================
   EAGLE ARENA — SHOP PAGE CART DRAWER
   Reuses the existing Cart API service
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. CART ELEMENTS
    ===================================== */

    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");

    const desktopOpenCartButton =
        document.getElementById("desktopOpenCart");

    const openCartButton =
        document.getElementById("openCart");

    const closeCartButton =
        document.getElementById("closeCart");

    const cartItemsContainer =
        document.getElementById("cartDrawerItems");

    const cartSubtotal =
        document.getElementById("cartSubtotal");

    const cartCount =
        document.getElementById("cartCount");

    const desktopCartCount =
        document.getElementById("desktopCartCount");

    const cartHeaderCount =
        document.getElementById("cartHeaderCount");


    /* =====================================
       2. FORMAT PRICE
    ===================================== */

    function formatPrice(amount) {

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 0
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
       4. UPDATE CART COUNTS
    ===================================== */

    function updateCartCounts(total) {

        const count = Number(total) || 0;

        if (cartCount) {
            cartCount.textContent = count;
        }

        if (desktopCartCount) {
            desktopCartCount.textContent = count;
        }

        if (cartHeaderCount) {
            cartHeaderCount.textContent = `(${count})`;
        }

    }


    /* =====================================
       5. RENDER CART ITEMS
    ===================================== */

    function renderCart(items) {

        if (!cartItemsContainer) return;

        if (!items.length) {

            cartItemsContainer.innerHTML = `

                <div class="cart-empty">

                    <i class="fa-solid fa-bag-shopping"></i>

                    <h4>Your cart is empty.</h4>

                    <p>
                        Looks like you haven't added anything yet.
                    </p>

                    <button
                        type="button"
                        class="btn btn-primary"
                        id="continueShopping">

                        Start shopping

                    </button>

                </div>

            `;

            return;

        }

        cartItemsContainer.innerHTML = items.map(item => {

            const name = escapeHTML(
                item.product_name || "Product"
            );

            const subtotal = formatPrice(item.subtotal ?? 0);

            const quantity = Number(item.quantity) || 0;

            return `

                <div class="cart-item">

                    <div class="cart-item-info">

                        <h4>${name}</h4>

                        <p>Quantity: ${quantity}</p>

                        <strong>${subtotal}</strong>

                    </div>

                    <button
                        type="button"
                        class="remove-cart-item"
                        data-remove-cart-item="${escapeHTML(item.id)}"
                        aria-label="Remove ${name}">

                        <i class="fa-solid fa-trash"></i>

                    </button>

                </div>

            `;

        }).join("");

    }


    /* =====================================
       6. LOAD CART
    ===================================== */

    async function loadCart() {

        if (!cartItemsContainer) return;

        try {

            const response = await Cart.getCart();

            const items = Array.isArray(response?.items)
                ? response.items
                : [];

            renderCart(items);

            updateCartCounts(response?.total_items ?? 0);

            if (cartSubtotal) {
                cartSubtotal.textContent =
                    formatPrice(response?.total_price ?? 0);
            }

        } catch (error) {

            console.error("Cart loading error:", error);

            cartItemsContainer.innerHTML = `

                <div class="cart-empty">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <h4>Unable to load your cart.</h4>

                    <p>Please try again.</p>

                    <button
                        class="btn btn-primary"
                        type="button"
                        id="retryCart">

                        Retry

                    </button>

                </div>

            `;

        }

    }


    /* =====================================
       7. OPEN CART DRAWER
    ===================================== */

    function openCartDrawer() {

        if (!cartDrawer || !cartOverlay) return;

        cartDrawer.classList.add("active");
        cartOverlay.classList.add("active");

        document.body.classList.add("cart-open");

        loadCart();

    }


    /* =====================================
       8. CLOSE CART DRAWER
    ===================================== */

    function closeCartDrawer() {

        if (!cartDrawer || !cartOverlay) return;

        cartDrawer.classList.remove("active");
        cartOverlay.classList.remove("active");

        document.body.classList.remove("cart-open");

    }


    /* =====================================
       9. CART BUTTON EVENTS
    ===================================== */

    if (desktopOpenCartButton) {
        desktopOpenCartButton.addEventListener(
            "click",
            openCartDrawer
        );
    }

    if (openCartButton) {
        openCartButton.addEventListener(
            "click",
            openCartDrawer
        );
    }

    if (closeCartButton) {
        closeCartButton.addEventListener(
            "click",
            closeCartDrawer
        );
    }

    if (cartOverlay) {
        cartOverlay.addEventListener(
            "click",
            closeCartDrawer
        );
    }


    /* =====================================
       10. DRAWER BUTTON EVENTS
    ===================================== */

    if (cartItemsContainer) {

        cartItemsContainer.addEventListener("click", async event => {

            if (event.target.closest("#continueShopping")) {
                closeCartDrawer();
                return;
            }

            if (event.target.closest("#retryCart")) {
                loadCart();
                return;
            }

            const removeButton = event.target.closest(
                "[data-remove-cart-item]"
            );

            if (removeButton) {

                const itemId =
                    removeButton.dataset.removeCartItem;

                try {

                    await Cart.removeItem(itemId);

                    await loadCart();

                } catch (error) {

                    console.error("Remove cart item error:", error);
                    alert("Unable to remove this item. Please try again.");

                }

            }

        });

    }


    /* =====================================
       11. INITIAL CART COUNT
    ===================================== */

    loadCart();

});