/* =========================================
   EAGLE ARENA — SHOP PAGE CONTROLLER
   Product Rendering, Search, Filters & Sorting
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. ELEMENTS
    ===================================== */

    const productGrid = document.getElementById("productGrid");

    const searchForm = document.getElementById("searchForm");
    const mobileSearchForm = document.getElementById("mobileSearchForm");

    const headerSearch = document.getElementById("headerSearch");
    const mobileSearch = document.getElementById("mobileSearch");

    const sortSelect = document.getElementById("sortSelect");

    const categoryFilters = document.querySelectorAll(".category-filter");

    const minPriceInput = document.getElementById("minPrice");
    const maxPriceInput = document.getElementById("maxPrice");

    const applyPriceButton = document.getElementById("applyPrice");
    const applyFiltersButton = document.getElementById("applyFilters");
    const resetFiltersButton = document.getElementById("resetFilters");

    const inStockFilter = document.getElementById("inStock");

    if (!productGrid) return;


    /* =====================================
       2. STATE
    ===================================== */

    let allProducts = [];
    let currentSearch = "";

    let minimumPrice = "";
    let maximumPrice = "";

    let selectedCategories = [];

    let stockOnly = false;


    /* =====================================
       3. HELPERS
    ===================================== */

    function escapeHTML(value) {

        if (typeof Utils !== "undefined") {
            return Utils.escapeHTML(value);
        }

        return String(value ?? "").replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);

    }


    function formatPrice(amount) {

        if (typeof Utils !== "undefined") {
            return Utils.formatPrice(amount);
        }

        return "₦" + Number(amount || 0).toLocaleString("en-NG");

    }


    function extractProducts(response) {

        if (Array.isArray(response)) {
            return response;
        }

        if (Array.isArray(response?.results)) {
            return response.results;
        }

        if (Array.isArray(response?.data)) {
            return response.data;
        }

        return [];

    }


    function getProductCategory(product) {

        const category = product.category;

        if (typeof category === "string") {
            return category;
        }

        if (category && typeof category === "object") {
            return category.name || "";
        }

        return "";

    }


    function getProductImage(product) {

        const placeholder = "../assets/images/placeholder.png";

        let images = product.images || product.image || [];

        if (!Array.isArray(images)) {
            images = [images];
        }

        if (!images.length) {
            return placeholder;
        }

        const firstImage = images[0];

        const imageURL = typeof firstImage === "string"
            ? firstImage
            : firstImage?.url ||
              firstImage?.image ||
              firstImage?.image_url ||
              "";

        if (!imageURL) {
            return placeholder;
        }

        if (typeof Utils !== "undefined") {
            return Utils.getImageURL(imageURL);
        }

        return imageURL;

    }


    function getProductPrice(product) {

        return Number(product.price) || 0;

    }


    function isProductAvailable(product) {

        if (product.availability === false) {
            return false;
        }

        if (product.availability === true) {
            return true;
        }

        return Number(product.stock) > 0;

    }


    function getProductDate(product) {

        const date = product.created_at ||
            product.date_created ||
            product.created ||
            "";

        return date ? new Date(date).getTime() || 0 : 0;

    }


    /* =====================================
       4. PRODUCT CARD
    ===================================== */

    function createProductCard(product) {

        const productId = escapeHTML(product.id);

        const name = escapeHTML(
            product.name || "Unnamed Product"
        );

        const brand = escapeHTML(
            product.brand || "Eagle Arena"
        );

        const image = escapeHTML(
            getProductImage(product)
        );

        const price = getProductPrice(product);

        const available = isProductAvailable(product);

        const productURL =
            `product-details.html?id=${encodeURIComponent(product.id)}`;

        const wishlist = getWishlist();

        const isWishlisted = wishlist.includes(String(product.id));

        return `

            <article class="product-card">

                <div class="product-card-image-wrapper">

                    <a href="${productURL}" class="product-image">

                        <img
                            src="${image}"
                            alt="${name}"
                            loading="lazy"
                            onerror="this.onerror=null;this.src='../assets/images/placeholder.png';"
                        >

                    </a>

                    <button
                        type="button"
                        class="wishlist-button ${isWishlisted ? "active" : ""}"
                        data-wishlist="${productId}"
                        aria-label="Toggle wishlist"
                        aria-pressed="${isWishlisted}">

                        <i class="${isWishlisted ? "fa-solid" : "fa-regular"} fa-heart"></i>

                    </button>

                </div>


                <div class="product-info">

                    <span class="product-brand">
                        ${brand}
                    </span>

                    <h3 class="product-name">

                        <a href="${productURL}">
                            ${name}
                        </a>

                    </h3>


                    <div class="product-price">

                        <strong>
                            ${formatPrice(price)}
                        </strong>

                    </div>


                    <span class="product-availability ${available ? "in-stock" : "out-of-stock"}">

                        ${available ? "In Stock" : "Out of Stock"}

                    </span>


                    <button
                        type="button"
                        class="btn btn-primary add-to-cart"
                        data-add-to-cart
                        data-product-id="${productId}"
                        ${available ? "" : "disabled"}>

                        <i class="fa-solid fa-bag-shopping"></i>

                        ${available ? "Add to Cart" : "Unavailable"}

                    </button>

                </div>

            </article>

        `;

    }


    /* =====================================
       5. WISHLIST STORAGE
    ===================================== */

    function getWishlist() {

        try {

            const wishlist = JSON.parse(
                localStorage.getItem("eagle_wishlist") || "[]"
            );

            return Array.isArray(wishlist)
                ? wishlist.map(String)
                : [];

        } catch {

            return [];

        }

    }


    function saveWishlist(wishlist) {

        localStorage.setItem(
            "eagle_wishlist",
            JSON.stringify(wishlist)
        );

    }


    /* =====================================
       6. DISPLAY PRODUCTS
    ===================================== */

    function renderProducts(products) {

        if (!products.length) {

            productGrid.innerHTML = `

                <div class="products-empty-state">

                    <i class="fa-solid fa-box-open"></i>

                    <p>No products match your search.</p>

                </div>

            `;

            return;

        }

        productGrid.innerHTML = products
            .map(product => createProductCard(product))
            .join("");

    }


    /* =====================================
       7. SEARCH
    ===================================== */

    function applySearch() {

        let filtered = [...allProducts];

        if (currentSearch) {

            const term = currentSearch.toLowerCase();

            filtered = filtered.filter(product => {

                const name = String(product.name || "").toLowerCase();

                const brand = String(product.brand || "").toLowerCase();

                const category = getProductCategory(product).toLowerCase();

                const description = String(
                    product.description || ""
                ).toLowerCase();

                return (
                    name.includes(term) ||
                    brand.includes(term) ||
                    category.includes(term) ||
                    description.includes(term)
                );

            });

        }

        return filtered;

    }


    /* =====================================
       8. FILTER PRODUCTS
    ===================================== */

    function applyProductFilters() {

        let filtered = applySearch();

        if (selectedCategories.length) {

            filtered = filtered.filter(product => {

                const category = getProductCategory(product).toLowerCase();

                return selectedCategories.some(selected =>
                    category === selected.toLowerCase()
                );

            });

        }


        if (minimumPrice !== "") {

            filtered = filtered.filter(product =>
                getProductPrice(product) >= Number(minimumPrice)
            );

        }


        if (maximumPrice !== "") {

            filtered = filtered.filter(product =>
                getProductPrice(product) <= Number(maximumPrice)
            );

        }


        if (stockOnly) {

            filtered = filtered.filter(isProductAvailable);

        }

        return filtered;

    }


    /* =====================================
       9. SORT PRODUCTS
    ===================================== */

    function sortProducts(products) {

        const sorted = [...products];

        const sortValue = sortSelect?.value || "featured";

        switch (sortValue) {

            case "price-low":

                sorted.sort((a, b) =>
                    getProductPrice(a) - getProductPrice(b)
                );

                break;


            case "price-high":

                sorted.sort((a, b) =>
                    getProductPrice(b) - getProductPrice(a)
                );

                break;


            case "name":

                sorted.sort((a, b) =>
                    String(a.name || "").localeCompare(
                        String(b.name || "")
                    )
                );

                break;


            case "newest":

                sorted.sort((a, b) =>
                    getProductDate(b) - getProductDate(a)
                );

                break;

        }

        return sorted;

    }


    /* =====================================
       10. UPDATE SHOP
    ===================================== */

    function updateShop() {

        const filtered = applyProductFilters();

        const sorted = sortProducts(filtered);

        renderProducts(sorted);

    }


    /* =====================================
       11. LOAD PRODUCTS FROM API
    ===================================== */

    async function loadProducts() {

        try {

            productGrid.innerHTML = `

                <div class="products-loading">

                    <div class="loading-spinner"></div>

                    <p>Loading products...</p>

                </div>

            `;


            const response = await Products.getAll();

            allProducts = extractProducts(response);


            if (!allProducts.length) {

                productGrid.innerHTML = `

                    <div class="products-empty-state">

                        <i class="fa-solid fa-box-open"></i>

                        <p>No products are available at the moment.</p>

                    </div>

                `;

                return;

            }


            updateShop();

        } catch (error) {

            console.error("Shop product loading error:", error);

            productGrid.innerHTML = `

                <div class="products-empty-state">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <p>Unable to load products. Please try again later.</p>

                </div>

            `;

        }

    }


    /* =====================================
       12. SEARCH FORM EVENTS
    ===================================== */

    function handleSearch(event) {

        event.preventDefault();

        const input = event.currentTarget.querySelector(
            'input[type="search"]'
        );

        currentSearch = input?.value.trim() || "";

        if (headerSearch) {
            headerSearch.value = currentSearch;
        }

        if (mobileSearch) {
            mobileSearch.value = currentSearch;
        }

        updateShop();

    }


    if (searchForm) {
        searchForm.addEventListener("submit", handleSearch);
    }

    if (mobileSearchForm) {
        mobileSearchForm.addEventListener("submit", handleSearch);
    }


    /* =====================================
       13. SORT EVENT
    ===================================== */

    if (sortSelect) {

        sortSelect.addEventListener("change", updateShop);

    }


    /* =====================================
       14. CATEGORY FILTER EVENTS
    ===================================== */

    categoryFilters.forEach(filter => {

        filter.addEventListener("change", () => {

            selectedCategories = Array.from(categoryFilters)
                .filter(input => input.checked)
                .map(input => input.value);

            updateShop();

        });

    });


    /* =====================================
       15. PRICE FILTER
    ===================================== */

    if (applyPriceButton) {

        applyPriceButton.addEventListener("click", () => {

            minimumPrice = minPriceInput?.value.trim() || "";

            maximumPrice = maxPriceInput?.value.trim() || "";

            updateShop();

        });

    }


    /* =====================================
       16. AVAILABILITY FILTER
    ===================================== */

    if (inStockFilter) {

        inStockFilter.addEventListener("change", () => {

            stockOnly = inStockFilter.checked;

            updateShop();

        });

    }


    /* =====================================
       17. APPLY FILTERS BUTTON
    ===================================== */

    if (applyFiltersButton) {

        applyFiltersButton.addEventListener("click", () => {

            selectedCategories = Array.from(categoryFilters)
                .filter(input => input.checked)
                .map(input => input.value);

            minimumPrice = minPriceInput?.value.trim() || "";

            maximumPrice = maxPriceInput?.value.trim() || "";

            stockOnly = inStockFilter?.checked || false;

            updateShop();

        });

    }


    /* =====================================
       18. RESET FILTERS
    ===================================== */

    if (resetFiltersButton) {

        resetFiltersButton.addEventListener("click", () => {

            categoryFilters.forEach(filter => {
                filter.checked = false;
            });

            if (sortSelect) {
                sortSelect.value = "featured";
            }

            if (minPriceInput) {
                minPriceInput.value = "";
            }

            if (maxPriceInput) {
                maxPriceInput.value = "";
            }

            if (inStockFilter) {
                inStockFilter.checked = false;
            }

            minimumPrice = "";
            maximumPrice = "";
            selectedCategories = [];
            stockOnly = false;
            currentSearch = "";

            if (headerSearch) {
                headerSearch.value = "";
            }

            if (mobileSearch) {
                mobileSearch.value = "";
            }

            updateShop();

        });

    }


    /* =====================================
       19. PRODUCT CARD BUTTON EVENTS
    ===================================== */

    productGrid.addEventListener("click", async event => {

        const addButton = event.target.closest("[data-add-to-cart]");

        if (addButton) {

            const productId = addButton.dataset.productId;

            if (!productId || addButton.disabled) return;

            const originalContent = addButton.innerHTML;

            addButton.disabled = true;
            addButton.innerHTML = "Adding...";

            try {

                await Cart.addItem(productId, 1);

                addButton.innerHTML = "Added";

                const cartButton =
                    document.getElementById("openCart") ||
                    document.getElementById("desktopOpenCart");

                if (cartButton) {
                    cartButton.click();
                }

            } catch (error) {

                console.error("Add to cart error:", error);

                addButton.innerHTML = "Try Again";

                alert(error.message || "Unable to add this product to your cart.");

            }

            setTimeout(() => {

                addButton.innerHTML = originalContent;

                addButton.disabled = !isProductAvailable(
                    allProducts.find(product =>
                        String(product.id) === String(productId)
                    ) || {}
                );

            }, 1800);

            return;

        }


        const wishlistButton = event.target.closest("[data-wishlist]");

        if (wishlistButton) {

            const productId = String(
                wishlistButton.dataset.wishlist
            );

            let wishlist = getWishlist();

            if (wishlist.includes(productId)) {

                wishlist = wishlist.filter(id => id !== productId);

            } else {

                wishlist.push(productId);

            }

            saveWishlist(wishlist);

            const active = wishlist.includes(productId);

            wishlistButton.classList.toggle("active", active);

            wishlistButton.setAttribute("aria-pressed", String(active));

            const icon = wishlistButton.querySelector("i");

            if (icon) {

                icon.className = active
                    ? "fa-solid fa-heart"
                    : "fa-regular fa-heart";

            }

        }

    });
    /* =====================================
   20. CART DRAWER ELEMENTS
===================================== */

const cartDrawer = document.getElementById("cartDrawer");
const cartOverlay = document.getElementById("cartOverlay");

const openCartButton = document.getElementById("openCart");
const closeCartButton = document.getElementById("closeCart");

const cartCount = document.getElementById("cartCount");
const cartHeaderCount = document.getElementById("cartHeaderCount");

const cartItemsContainer = document.getElementById("cartDrawerItems");
const cartSubtotal = document.getElementById("cartSubtotal");


/* =====================================
   21. CART DRAWER OPEN
===================================== */

function openCart() {

    if (!cartDrawer || !cartOverlay) return;

    cartDrawer.classList.add("active");
    cartOverlay.classList.add("active");

    document.body.classList.add("cart-open");

    loadCart();

}


/* =====================================
   22. CART DRAWER CLOSE
===================================== */

function closeCart() {

    cartDrawer?.classList.remove("active");
    cartOverlay?.classList.remove("active");

    document.body.classList.remove("cart-open");

}


/* =====================================
   23. UPDATE CART COUNTS
===================================== */

function updateCartCounts(total) {

    const count = Number(total) || 0;

    if (cartCount) {
        cartCount.textContent = count;
    }

    if (cartHeaderCount) {
        cartHeaderCount.textContent = `(${count})`;
    }

}


/* =====================================
   24. LOAD CART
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
   25. RENDER CART ITEMS
===================================== */

function renderCart(items) {

    if (!cartItemsContainer) return;

    if (!items.length) {

        cartItemsContainer.innerHTML = `
            <div class="cart-empty">
                <i class="fa-solid fa-bag-shopping"></i>
                <h4>Your cart is empty.</h4>
                <p>Looks like you haven't added anything yet.</p>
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

        const name = escapeHTML(item.product_name || "Product");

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
   26. REMOVE CART ITEM
===================================== */

async function handleRemoveCartItem(itemId) {

    try {

        await Cart.removeItem(itemId);

        await loadCart();

    } catch (error) {

        console.error("Remove cart item error:", error);

        alert(error.message || "Unable to remove product.");

    }

}


/* =====================================
   27. CART EVENT LISTENERS
===================================== */

openCartButton?.addEventListener("click", openCart);

closeCartButton?.addEventListener("click", closeCart);

cartOverlay?.addEventListener("click", closeCart);


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {
        closeCart();
    }

});


document.addEventListener("click", event => {

    const removeButton = event.target.closest("[data-remove-cart-item]");

    if (removeButton) {
        handleRemoveCartItem(removeButton.dataset.removeCartItem);
        return;
    }

    if (
        event.target.closest("#continueShopping") ||
        event.target.closest("#retryCart")
    ) {

        if (event.target.closest("#retryCart")) {
            loadCart();
        } else {
            closeCart();
        }

    }

});


/* =====================================
   28. INITIAL CART LOAD
===================================== */

loadCart();


    /* =====================================
       20. INITIAL LOAD
    ===================================== */

    loadProducts();

});