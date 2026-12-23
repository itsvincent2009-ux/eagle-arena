/* =========================================
   EAGLE ARENA — SHOP PAGE CONTROLLER
   Django REST API Integration
   Product Rendering, Search, Filters & Sorting
   URL-Based Category & Sorting Support
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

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

   let urlCategory = "";
let urlBrand = "";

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

    function getProductCategoryName(product) {
        if (product.category_name) {
            return String(product.category_name);
        }

        if (typeof product.category === "object" && product.category) {
            return String(
                product.category.name ||
                product.category.title ||
                ""
            );
        }

        return "";
    }

    function getProductCategoryId(product) {
        if (product.category && typeof product.category === "object") {
            return String(product.category.id ?? "");
        }

        return String(product.category ?? "");
    }

    function normalizeCategory(value) {
        return String(value || "")
            .toLowerCase()
            .trim()
            .replace(/&/g, "and")
            .replace(/[^a-z0-9]+/g, "");
    }

    function getProductImage(product) {
        const placeholder = "../assets/images/placeholder.png";

        let images = product.images || product.image || [];

        if (!Array.isArray(images)) {
            images = [images];
        }

        const validImages = images.filter(image => {
            if (typeof image === "string") {
                return Boolean(image);
            }

            return Boolean(
                image?.image ||
                image?.url ||
                image?.image_url
            );
        });

        validImages.sort((a, b) => {
            return Number(Boolean(b?.is_primary)) -
                Number(Boolean(a?.is_primary));
        });

        if (!validImages.length) {
            return placeholder;
        }

        const firstImage = validImages[0];

        const imageURL = typeof firstImage === "string"
            ? firstImage
            : firstImage.image ||
              firstImage.url ||
              firstImage.image_url;

        if (typeof Utils !== "undefined") {
            return Utils.getImageURL(imageURL);
        }

        return imageURL;
    }

    function getProductPrice(product) {
        return Number(product.price) || 0;
    }

    function isProductAvailable(product) {
        return product.is_available !== false &&
            Number(product.stock) > 0;
    }

    function getProductDate(product) {
        const date = product.created_at ||
            product.date_created ||
            product.created ||
            "";

        return date ? new Date(date).getTime() || 0 : 0;
    }

    /* =====================================
       4. CATEGORY ALIASES
    ===================================== */

    const categoryAliases = {
        phones: [
            "phones",
            "phone",
            "smartphones",
            "smartphone",
            "mobile"
        ],

        laptops: [
            "laptops",
            "laptop",
            "notebooks"
        ],

        tablets: [
            "tablets",
            "tablet",
            "ipad"
        ],

        accessories: [
            "accessories",
            "accessory"
        ],

        audio: [
            "audio",
            "headphones",
            "earphones",
            "speakers"
        ],

        gaming: [
            "gaming",
            "games",
            "game"
        ],

        wearables: [
            "wearables",
            "wearable",
            "smartwatch",
            "smartwatches"
        ],

        electronics: [
            "electronics",
            "electronic"
        ]
    };

    function categoryMatches(product, selectedCategory) {
        const categoryName = normalizeCategory(
            getProductCategoryName(product)
        );

        const categoryId = normalizeCategory(
            getProductCategoryId(product)
        );

        const selected = normalizeCategory(selectedCategory);

        const aliases = categoryAliases[selected] || [selected];

        return (
            categoryId === selected ||
            aliases.some(alias =>
                normalizeCategory(alias) === categoryName
            )
        );
    }

    /* =====================================
       5. URL PARAMETERS
    ===================================== */

   function initializeURLFilters() {
   const params = new URLSearchParams(window.location.search);

// URL category filter
urlCategory = params.get("category") || "";

// URL brand filter
urlBrand = params.get("brand") || "";

// URL budget filter
minimumPrice = params.get("min") || "";
maximumPrice = params.get("max") || "";

// Populate price inputs
if (minPriceInput) {
    minPriceInput.value = minimumPrice;
}

if (maxPriceInput) {
    maxPriceInput.value = maximumPrice;
}

    currentSearch = params.get("search") || "";

    if (headerSearch) {
        headerSearch.value = currentSearch;
    }

    if (mobileSearch) {
        mobileSearch.value = currentSearch;
    }

    const urlSort = params.get("sort") || "";
        if (sortSelect && urlSort) {
            const validSortOptions = Array.from(sortSelect.options)
                .map(option => option.value);

            if (validSortOptions.includes(urlSort)) {
                sortSelect.value = urlSort;
            } else if (urlSort === "newest") {
                const newestOption = document.createElement("option");

                newestOption.value = "newest";
                newestOption.textContent = "Newest Arrivals";

                sortSelect.appendChild(newestOption);
                sortSelect.value = "newest";
            }
        }

        if (urlCategory) {
            const normalizedURLCategory =
                normalizeCategory(urlCategory);

            categoryFilters.forEach(filter => {
                if (
                    normalizeCategory(filter.value) ===
                    normalizedURLCategory
                ) {
                    filter.checked = true;
                }
            });
        }

        selectedCategories = Array.from(categoryFilters)
            .filter(input => input.checked)
            .map(input => input.value);
    }

    function matchesURLCategory(product) {
        if (!urlCategory) {
            return true;
        }

        return categoryMatches(product, urlCategory);
    }

    /* =====================================
       6. WISHLIST STORAGE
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
       7. PRODUCT CARD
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
                        <strong>${formatPrice(price)}</strong>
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
       8. DISPLAY PRODUCTS
    ===================================== */

    function renderProducts(products) {
        if (!products.length) {
            productGrid.innerHTML = `
                <div class="products-empty-state">
                    <i class="fa-solid fa-box-open"></i>
                    <p>No products match your search or filters.</p>
                </div>
            `;

            return;
        }

        productGrid.innerHTML = products
            .map(createProductCard)
            .join("");
    }

    /* =====================================
       9. SEARCH
    ===================================== */

    function applySearch() {
        let filtered = [...allProducts];

        if (!currentSearch) {
            return filtered;
        }

        const term = currentSearch.toLowerCase();

        return filtered.filter(product => {
            const name = String(product.name || "").toLowerCase();
            const brand = String(product.brand || "").toLowerCase();
            const category = getProductCategoryName(product).toLowerCase();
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

    /* =====================================
       10. CATEGORY AND PRICE FILTERS
    ===================================== */

    function applyProductFilters() {
        let filtered = applySearch();

       // URL brand filter.
if (urlBrand) {
    filtered = filtered.filter(product =>
        String(product.brand || "").trim().toLowerCase() ===
        urlBrand.trim().toLowerCase()
    );
}

        // Checkbox category filters.
        if (selectedCategories.length) {
            filtered = filtered.filter(product => {
                return selectedCategories.some(selected =>
                    categoryMatches(product, selected)
                );
            });
        }

        // Minimum price.
        if (minimumPrice !== "") {
            filtered = filtered.filter(product =>
                getProductPrice(product) >= Number(minimumPrice)
            );
        }

        // Maximum price.
        if (maximumPrice !== "") {
            filtered = filtered.filter(product =>
                getProductPrice(product) <= Number(maximumPrice)
            );
        }

        // In-stock filter.
        if (stockOnly) {
            filtered = filtered.filter(isProductAvailable);
        }

        return filtered;
    }

    /* =====================================
       11. SORT PRODUCTS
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
       12. UPDATE SHOP
    ===================================== */

    function updateShop() {
        const filtered = applyProductFilters();
        const sorted = sortProducts(filtered);

        renderProducts(sorted);
    }

    /* =====================================
       13. LOAD PRODUCTS
    ===================================== */

    async function loadProducts() {
        try {
            productGrid.innerHTML = `
                <div class="products-loading">
                    <div class="loading-spinner"></div>
                    <p>Loading products...</p>
                </div>
            `;

            const response = await Products.getAll({
                page_size: 50
            });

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
       14. SEARCH EVENTS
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

    searchForm?.addEventListener("submit", handleSearch);
    mobileSearchForm?.addEventListener("submit", handleSearch);

    /* =====================================
       15. SORT EVENTS
    ===================================== */

    sortSelect?.addEventListener("change", updateShop);

    /* =====================================
       16. CATEGORY FILTER EVENTS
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
       17. PRICE FILTER EVENTS
    ===================================== */

    applyPriceButton?.addEventListener("click", () => {
        minimumPrice = minPriceInput?.value.trim() || "";
        maximumPrice = maxPriceInput?.value.trim() || "";

        updateShop();
    });

    /* =====================================
       18. STOCK FILTER EVENTS
    ===================================== */

    inStockFilter?.addEventListener("change", () => {
        stockOnly = inStockFilter.checked;
        updateShop();
    });

    /* =====================================
       19. APPLY FILTERS
    ===================================== */

    applyFiltersButton?.addEventListener("click", () => {
        selectedCategories = Array.from(categoryFilters)
            .filter(input => input.checked)
            .map(input => input.value);

        minimumPrice = minPriceInput?.value.trim() || "";
        maximumPrice = maxPriceInput?.value.trim() || "";

        stockOnly = inStockFilter?.checked || false;

        updateShop();
    });

    /* =====================================
       20. RESET FILTERS
    ===================================== */

    resetFiltersButton?.addEventListener("click", () => {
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
        urlCategory = "";

        if (headerSearch) {
            headerSearch.value = "";
        }

        if (mobileSearch) {
            mobileSearch.value = "";
        }

        updateShop();
    });

    /* =====================================
       21. PRODUCT CARD EVENTS
    ===================================== */

    productGrid.addEventListener("click", async event => {

        const addButton = event.target.closest("[data-add-to-cart]");

        if (addButton) {
            const productId = addButton.dataset.productId;

            if (!productId || addButton.disabled) {
                return;
            }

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

                alert(
                    error.message ||
                    "Unable to add this product to your cart."
                );
            }

            setTimeout(() => {
                addButton.innerHTML = originalContent;

                const product = allProducts.find(item =>
                    String(item.id) === String(productId)
                );

                addButton.disabled = !product ||
                    !isProductAvailable(product);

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

            wishlistButton.setAttribute(
                "aria-pressed",
                String(active)
            );

            const icon = wishlistButton.querySelector("i");

            if (icon) {
                icon.className = active
                    ? "fa-solid fa-heart"
                    : "fa-regular fa-heart";
            }
        }
    });

    /* =====================================
       22. INITIAL LOAD
    ===================================== */

    initializeURLFilters();
    loadProducts();

});
