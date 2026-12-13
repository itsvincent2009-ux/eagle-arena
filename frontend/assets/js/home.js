/* =========================================
   EAGLE ARENA — HOMEPAGE CONTROLLER
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       1. ELEMENTS
    ===================================== */

    const featuredProducts = document.getElementById("featuredProducts");
    const newArrivals = document.getElementById("newArrivals");
    const bestSellers = document.getElementById("bestSellers");
    const specialOffers = document.getElementById("specialOffers");

    const cartDrawer = document.getElementById("cartDrawer");
    const cartOverlay = document.getElementById("cartOverlay");

    const openCartButton = document.getElementById("openCart");
    const desktopOpenCartButton = document.getElementById("desktopOpenCart");
    const closeCartButton = document.getElementById("closeCart");

    const cartCount = document.getElementById("cartCount");
    const desktopCartCount = document.getElementById("desktopCartCount");
    const cartHeaderCount = document.getElementById("cartHeaderCount");

    const cartItemsContainer = document.getElementById("cartDrawerItems");
    const cartSubtotal = document.getElementById("cartSubtotal");

    const mainHeader = document.getElementById("mainHeader");

    const mobileMenuButton = document.getElementById("mobileMenuButton");
    const mainNav = document.getElementById("mainNav");
    const mobileNavOverlay = document.getElementById("mobileNavOverlay");


    /* =====================================
       2. SAFE HELPERS
    ===================================== */

    function escapeHTML(value) {

        const text = String(value ?? "");

        if (
            typeof Utils !== "undefined" &&
            typeof Utils.escapeHTML === "function"
        ) {
            return Utils.escapeHTML(text);
        }

        return text.replace(/[&<>"']/g, character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[character]);

    }


    function formatPrice(price) {

        const amount = Number(price) || 0;

        if (
            typeof Utils !== "undefined" &&
            typeof Utils.formatPrice === "function"
        ) {
            return Utils.formatPrice(amount);
        }

        return "₦" + amount.toLocaleString("en-NG");

    }


    function showToast(message, type = "info") {

        if (
            typeof Utils !== "undefined" &&
            typeof Utils.showToast === "function"
        ) {
            Utils.showToast(message, type);
        } else {
            console.log(message);
        }

    }


    /* =====================================
       3. PRODUCT RESPONSE NORMALIZATION
    ===================================== */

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


    /* =====================================
       4. PRODUCT IMAGE
    ===================================== */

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

        if (
            typeof Utils !== "undefined" &&
            typeof Utils.getImageURL === "function"
        ) {
            return Utils.getImageURL(imageURL);
        }

        return imageURL;

    }


    /* =====================================
       5. PRODUCT PRICING
    ===================================== */

    function getProductPricing(product) {

        const regularPrice = Number(
            product.price ?? product.regular_price ?? 0
        );

        const salePrice = Number(
            product.sale_price ?? product.discount_price ?? 0
        );

        const hasSale = salePrice > 0 && regularPrice > salePrice;

        return {
            regularPrice,
            salePrice,
            currentPrice: hasSale ? salePrice : regularPrice,
            hasSale
        };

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


    /* =====================================
       7. PRODUCT CARD
    ===================================== */

    function createProductCard(product, badge = "") {

        const image = escapeHTML(getProductImage(product));

        const name = escapeHTML(
            product.name || "Unnamed Product"
        );

        const brand = escapeHTML(
            product.brand || "Eagle Arena"
        );

        const productId = escapeHTML(product.id);

        const pricing = getProductPricing(product);

        const availability = Number(product.stock) > 0;

        const rating = Number(
            product.average_rating ?? product.rating ?? 0
        );

        const reviewCount = Number(
            product.review_count ?? product.reviews_count ?? 0
        );

        const discount = pricing.hasSale
            ? Math.round(
                ((pricing.regularPrice - pricing.salePrice) /
                    pricing.regularPrice) * 100
            )
            : 0;

        const isWishlisted = getWishlist().includes(
            String(product.id)
        );

        const stars = rating > 0
            ? `
                <div class="product-rating">
                    <i class="fa-solid fa-star"></i>
                    <span>${rating.toFixed(1)}</span>
                    <small>(${reviewCount})</small>
                </div>
            `
            : "";

        const badgeHTML = badge
            ? `<span class="product-badge">${escapeHTML(badge)}</span>`
            : pricing.hasSale
                ? `<span class="product-badge discount-badge">-${discount}%</span>`
                : "";

        return `
            <article class="product-card">

                <div class="product-card-image-wrapper">

                    ${badgeHTML}

                    <a href="product-details.html?id=${encodeURIComponent(product.id)}"
                       class="product-image">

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
                        aria-label="${isWishlisted ? "Remove" : "Add"} ${name} ${isWishlisted ? "from" : "to"} wishlist"
                        aria-pressed="${isWishlisted}">

                        <i class="${isWishlisted ? "fa-solid" : "fa-regular"} fa-heart"></i>

                    </button>

                </div>

                <div class="product-info">

                    <span class="product-brand">${brand}</span>

                    <h3 class="product-name">

                        <a href="product-details.html?id=${encodeURIComponent(product.id)}">
                            ${name}
                        </a>

                    </h3>

                    ${stars}

                    <div class="product-price">

                        <strong>${formatPrice(pricing.currentPrice)}</strong>

                        ${pricing.hasSale
                            ? `<del>${formatPrice(pricing.regularPrice)}</del>`
                            : ""
                        }

                    </div>

                    <span class="product-availability ${availability ? "in-stock" : "out-of-stock"}">
                        ${availability ? "In Stock" : "Out of Stock"}
                    </span>

                    <button
                        type="button"
                        class="btn btn-primary add-to-cart"
                        data-add-to-cart
                        data-product-id="${productId}"
                        ${availability ? "" : "disabled"}>

                        <i class="fa-solid fa-bag-shopping"></i>

                        ${availability ? "Add to Cart" : "Unavailable"}

                    </button>

                </div>

            </article>
        `;

    }


    /* =====================================
       8. EMPTY AND ERROR STATES
    ===================================== */

    function showSectionMessage(container, message) {

        if (!container) return;

        container.innerHTML = `
            <div class="products-empty-state">
                <i class="fa-solid fa-box-open"></i>
                <p>${escapeHTML(message)}</p>
            </div>
        `;

    }


    /* =====================================
       9. DISPLAY PRODUCTS
    ===================================== */

    function displayProducts(
        container,
        products,
        emptyMessage,
        badge = ""
    ) {

        if (!container) return;

        if (!products.length) {

            showSectionMessage(container, emptyMessage);

            return;

        }

        container.innerHTML = products
            .map(product => createProductCard(product, badge))
            .join("");

    }


    /* =====================================
       10. PRODUCT DATE SORTING
    ===================================== */

    function getProductDate(product) {

        const date = product.created_at ||
            product.date_created ||
            product.created ||
            product.updated_at ||
            "";

        return date ? new Date(date).getTime() || 0 : 0;

    }


    function sortNewest(products) {

        return [...products].sort((a, b) => {
            return getProductDate(b) - getProductDate(a);
        });

    }


    /* =====================================
       11. BEST SELLER SORTING
    ===================================== */

    function getPopularity(product) {

        return Number(
            product.sales_count ??
            product.total_sold ??
            product.popularity_score ??
            0
        );

    }


    /* =====================================
       12. LOAD HOMEPAGE PRODUCTS
    ===================================== */

    async function loadProducts() {

        try {

            const response = await Products.getAll();

            const products = extractProducts(response);

            if (!products.length) {

                displayProducts(
                    featuredProducts,
                    [],
                    "No products are available at the moment."
                );

                displayProducts(
                    newArrivals,
                    [],
                    "New products will appear here."
                );

                displayProducts(
                    bestSellers,
                    [],
                    "Popular products will appear here when sales data is available."
                );

                displayProducts(
                    specialOffers,
                    [],
                    "No special offers are currently available."
                );

                return;

            }


            displayProducts(
                featuredProducts,
                products.slice(0, 8),
                "No featured products are available."
            );


            const newestProducts = sortNewest(products).slice(0, 8);

            displayProducts(
                newArrivals,
                newestProducts,
                "New arrivals will appear here.",
                "New"
            );


            const popularProducts = products
                .filter(product => getPopularity(product) > 0)
                .sort((a, b) => getPopularity(b) - getPopularity(a))
                .slice(0, 8);

            displayProducts(
                bestSellers,
                popularProducts,
                "Best sellers will appear when product sales data is available.",
                "Best Seller"
            );


            const discountedProducts = products
                .filter(product => getProductPricing(product).hasSale)
                .slice(0, 8);

            displayProducts(
                specialOffers,
                discountedProducts,
                "No discounted products are currently available."
            );

        } catch (error) {

            console.error("Homepage product loading error:", error);

            const message = "Unable to load products. Please try again later.";

            showSectionMessage(featuredProducts, message);
            showSectionMessage(newArrivals, message);
            showSectionMessage(bestSellers, message);
            showSectionMessage(specialOffers, message);

        }

    }


    /* =====================================
       13. HERO IMAGE SLIDER
    ===================================== */

    function initializeHeroSlider() {

        const slider = document.getElementById("heroSlider");

        if (!slider) return;

        const slides = slider.querySelectorAll(".hero-slide");

        const dots = slider.querySelectorAll(
            ".hero-dot, [data-slide-to]"
        );

        const previousButton = document.getElementById("heroPrev");
        const nextButton = document.getElementById("heroNext");

        if (!slides.length) return;

        let currentSlide = 0;
        let autoplayTimer = null;

        const autoplayDelay = 5500;


        function showSlide(index) {

            currentSlide = (index + slides.length) % slides.length;

            slides.forEach((slide, position) => {

                slide.classList.toggle(
                    "active",
                    position === currentSlide
                );

            });

            dots.forEach((dot, position) => {

                dot.classList.toggle(
                    "active",
                    position === currentSlide
                );

                dot.setAttribute(
                    "aria-current",
                    position === currentSlide ? "true" : "false"
                );

            });

        }


        function nextSlide() {
            showSlide(currentSlide + 1);
        }


        function previousSlide() {
            showSlide(currentSlide - 1);
        }


        function stopAutoplay() {

            if (autoplayTimer) {
                clearInterval(autoplayTimer);
                autoplayTimer = null;
            }

        }


        function startAutoplay() {

            stopAutoplay();

            if (slides.length < 2 || document.hidden) return;

            autoplayTimer = setInterval(
                nextSlide,
                autoplayDelay
            );

        }


        nextButton?.addEventListener("click", () => {

            nextSlide();
            startAutoplay();

        });


        previousButton?.addEventListener("click", () => {

            previousSlide();
            startAutoplay();

        });


        dots.forEach(dot => {

            dot.addEventListener("click", () => {

                const index = Number(
                    dot.dataset.slideTo ?? [...dots].indexOf(dot)
                );

                if (
                    !Number.isInteger(index) ||
                    index < 0 ||
                    index >= slides.length
                ) {
                    return;
                }

                showSlide(index);
                startAutoplay();

            });

        });


        slider.addEventListener("mouseenter", stopAutoplay);
        slider.addEventListener("mouseleave", startAutoplay);

        slider.addEventListener("focusin", stopAutoplay);
        slider.addEventListener("focusout", startAutoplay);


        document.addEventListener("visibilitychange", () => {

            if (document.hidden) {
                stopAutoplay();
            } else {
                startAutoplay();
            }

        });


        showSlide(0);
        startAutoplay();

    }


    /* =====================================
       14. PRODUCT SEARCH
    ===================================== */

    function initializeSearch() {

        const searchForms = [
            document.getElementById("searchForm"),
            document.getElementById("mobileSearchForm")
        ];

        searchForms.forEach(form => {

            if (!form) return;

            form.addEventListener("submit", event => {

                event.preventDefault();

                const input = form.querySelector("input");

                const searchTerm = input?.value.trim();

                if (!searchTerm) {
                    input?.focus();
                    return;
                }

                window.location.href =
                    `products.html?search=${encodeURIComponent(searchTerm)}`;

            });

        });

    }


    /* =====================================
       15. CART DRAWER OPEN
    ===================================== */

    function openCart() {

        if (!cartDrawer || !cartOverlay) return;

        cartDrawer.classList.add("active");
        cartOverlay.classList.add("active");

        document.body.classList.add("cart-open");

        loadCart();

    }


    /* =====================================
       16. CART DRAWER CLOSE
    ===================================== */

    function closeCart() {

        cartDrawer?.classList.remove("active");
        cartOverlay?.classList.remove("active");

        document.body.classList.remove("cart-open");

    }


    /* =====================================
       17. UPDATE CART COUNTS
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
       18. LOAD CART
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
       19. RENDER CART ITEMS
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

            const subtotal = formatPrice(
                item.subtotal ?? 0
            );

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
       20. ADD PRODUCT TO CART
    ===================================== */

    async function handleAddToCart(productId, button) {

        if (!productId || !button) return;

        try {

            if (
                typeof Utils !== "undefined" &&
                typeof Utils.setButtonLoading === "function"
            ) {
                Utils.setButtonLoading(button, true, "Adding...");
            } else {
                button.disabled = true;
                button.textContent = "Adding...";
            }

            await Cart.addItem(productId, 1);

            showToast(
                "Product added to your cart.",
                "success"
            );

            openCart();

        } catch (error) {

            showToast(
                error.message || "Unable to add product.",
                "error"
            );

        } finally {

            if (
                typeof Utils !== "undefined" &&
                typeof Utils.setButtonLoading === "function"
            ) {
                Utils.setButtonLoading(button, false);
            } else {
                button.disabled = false;
            }

        }

    }


    /* =====================================
       21. REMOVE CART ITEM
    ===================================== */

    async function handleRemoveCartItem(itemId) {

        try {

            await Cart.removeItem(itemId);

            showToast(
                "Product removed from cart.",
                "success"
            );

            await loadCart();

        } catch (error) {

            showToast(
                error.message || "Unable to remove product.",
                "error"
            );

        }

    }


    /* =====================================
       22. WISHLIST
    ===================================== */

    function initializeWishlist() {

        document.addEventListener("click", event => {

            const button = event.target.closest("[data-wishlist]");

            if (!button) return;

            const productId = String(button.dataset.wishlist);

            let wishlist = getWishlist();

            const existingIndex = wishlist.indexOf(productId);

            const icon = button.querySelector("i");


            if (existingIndex >= 0) {

                wishlist.splice(existingIndex, 1);

                icon?.classList.remove("fa-solid");
                icon?.classList.add("fa-regular");

                button.classList.remove("active");

                button.setAttribute("aria-pressed", "false");

                showToast("Removed from wishlist.", "info");

            } else {

                wishlist.push(productId);

                icon?.classList.remove("fa-regular");
                icon?.classList.add("fa-solid");

                button.classList.add("active");

                button.setAttribute("aria-pressed", "true");

                showToast("Added to wishlist.", "success");

            }


            localStorage.setItem(
                "eagle_wishlist",
                JSON.stringify(wishlist)
            );

        });

    }


    /* =====================================
       23. CART EVENT LISTENERS
    ===================================== */

    function initializeCart() {

        openCartButton?.addEventListener("click", openCart);

        desktopOpenCartButton?.addEventListener("click", openCart);

        closeCartButton?.addEventListener("click", closeCart);

        cartOverlay?.addEventListener("click", closeCart);


        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {

                closeCart();
                closeMobileNavigation();

            }

        });


        document.addEventListener("click", event => {

            const target = event.target;

            if (!(target instanceof Element)) return;


            const addButton = target.closest("[data-add-to-cart]");

            if (addButton) {

                handleAddToCart(
                    addButton.dataset.productId,
                    addButton
                );

                return;

            }


            const removeButton = target.closest(
                "[data-remove-cart-item]"
            );

            if (removeButton) {

                handleRemoveCartItem(
                    removeButton.dataset.removeCartItem
                );

                return;

            }


            if (target.closest("#continueShopping")) {

                closeCart();

                return;

            }


            if (target.closest("#retryCart")) {
                loadCart();
            }

        });

    }


    /* =====================================
   24. MOBILE NAVIGATION OPEN
===================================== */

function openMobileNavigation() {

    if (!mainNav || !mobileNavOverlay) return;

    mainNav.classList.add("active");
    mobileNavOverlay.classList.add("active");

    mobileMenuButton?.classList.add("active");

    mobileMenuButton?.setAttribute(
        "aria-label",
        "Close navigation menu"
    );

    mobileMenuButton?.setAttribute(
        "aria-expanded",
        "true"
    );

}


/* =====================================
   25. MOBILE NAVIGATION CLOSE
===================================== */

function closeMobileNavigation() {

    mainNav?.classList.remove("active");
    mobileNavOverlay?.classList.remove("active");

    mobileMenuButton?.classList.remove("active");

    mobileMenuButton?.setAttribute(
        "aria-label",
        "Open navigation menu"
    );

    mobileMenuButton?.setAttribute(
        "aria-expanded",
        "false"
    );

    const shopDropdown = document.querySelector(".has-dropdown");

    const shopToggle = document.querySelector(".shop-toggle-button");

    shopDropdown?.classList.remove("shop-expanded");

    shopToggle?.setAttribute("aria-expanded", "false");

}


    /* =====================================
       26. MOBILE NAVIGATION INITIALIZATION
    ===================================== */

    function initializeMobileNavigation() {

        const shopToggle = document.querySelector(".shop-toggle-button");

        const shopDropdown = document.querySelector(".has-dropdown");


        mobileMenuButton?.addEventListener("click", event => {

            event.preventDefault();

            const isOpen = mainNav?.classList.contains("active");

            if (isOpen) {
                closeMobileNavigation();
            } else {
                openMobileNavigation();
            }

        });


        mobileNavOverlay?.addEventListener(
            "click",
            closeMobileNavigation
        );


        shopToggle?.addEventListener("click", event => {

            event.preventDefault();
            event.stopPropagation();

            const isExpanded =
                shopToggle.getAttribute("aria-expanded") === "true";

            shopToggle.setAttribute(
                "aria-expanded",
                String(!isExpanded)
            );

            shopDropdown?.classList.toggle(
                "shop-expanded",
                !isExpanded
            );

        });


        mainNav?.querySelectorAll("a").forEach(link => {

            link.addEventListener("click", () => {

                if (window.innerWidth <= 1024) {
                    closeMobileNavigation();
                }

            });

        });


        window.addEventListener("resize", () => {

            if (window.innerWidth > 1024) {

                closeMobileNavigation();

                shopDropdown?.classList.remove("shop-expanded");

                shopToggle?.setAttribute("aria-expanded", "false");

            }

        });

    }


    /* =====================================
       27. HEADER SCROLL BEHAVIOUR
    ===================================== */

    function initializeHeaderScroll() {

        if (!mainHeader) return;

        let lastScroll = window.scrollY;

        let ticking = false;


        window.addEventListener("scroll", () => {

            if (ticking) return;

            ticking = true;

            window.requestAnimationFrame(() => {

                const currentScroll = window.scrollY;


                if (currentScroll > 20) {
                    mainHeader.classList.add("scrolled");
                } else {
                    mainHeader.classList.remove("scrolled");
                }


                if (window.innerWidth <= 768) {

                    if (
                        currentScroll > lastScroll &&
                        currentScroll > 150
                    ) {

                        mainHeader.classList.add("header-hidden");

                        closeMobileNavigation();

                    } else if (currentScroll < lastScroll) {

                        mainHeader.classList.remove("header-hidden");

                    }

                } else {

                    mainHeader.classList.remove("header-hidden");

                }


                lastScroll = currentScroll;

                ticking = false;

            });

        }, { passive: true });

    }


    /* =====================================
       28. NEWSLETTER
    ===================================== */

    function initializeNewsletter() {

        const form = document.getElementById("newsletterForm");

        form?.addEventListener("submit", event => {

            event.preventDefault();

            showToast(
                "Newsletter subscription will be available soon.",
                "info"
            );

            form.reset();

        });

    }


    /* =====================================
       29. CURRENT YEAR
    ===================================== */

    function initializeYear() {

        const yearElement = document.getElementById("currentYear");

        if (yearElement) {
            yearElement.textContent = new Date().getFullYear();
        }

    }


    /* =====================================
       30. INITIALIZE HOMEPAGE
    ===================================== */

    function init() {

        initializeHeroSlider();

        initializeSearch();

        initializeCart();

        initializeMobileNavigation();

        initializeHeaderScroll();

        initializeNewsletter();

        initializeYear();

        initializeWishlist();

        loadProducts();

        loadCart();

    }


    init();

});
 const track = document.getElementById("reviewsTrack");
  const delay = 3500;            // time between slides in ms
  let timer = null;

  function slideNext() {
    const card = track.querySelector(".rcard");
    const step = card.offsetWidth + parseFloat(getComputedStyle(track).gap);
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5;

    if (atEnd) {
      track.scrollTo({ left: 0, behavior: "smooth" });   // back to the start
    } else {
      track.scrollBy({ left: step, behavior: "smooth" });
    }
  }

  function start() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    stop();
    timer = setInterval(slideNext, delay);
  }

  function stop() {
    clearInterval(timer);
  }

  // pause when the visitor hovers or touches, resume after
  track.addEventListener("mouseenter", stop);
  track.addEventListener("mouseleave", start);
  track.addEventListener("touchstart", stop, { passive: true });
  track.addEventListener("touchend", () => setTimeout(start, 4000), { passive: true });

  start();
  const form  = document.getElementById("newsletterForm");
  const email = document.getElementById("newsletterEmail");
  const msg   = document.getElementById("newsletterMsg");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const value = email.value.trim();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    msg.className = "newsletter__msg";
    email.classList.remove("is-error");

    if (!valid) {
      email.classList.add("is-error");
      msg.textContent = "Please enter a valid email address.";
      msg.classList.add("is-error");
      return;
    }

    const btn = form.querySelector("button");
    btn.disabled = true;

    try {
      // Replace this with your real request, e.g. to a PHP file on your XAMPP server:
      // await fetch("../backend/newsletter.php", {
      //   method: "POST",
      //   headers: { "Content-Type": "application/json" },
      //   body: JSON.stringify({ email: value })
      // });

      msg.textContent = "You're in! Check your inbox soon.";
      msg.classList.add("is-success");
      form.reset();
    } catch (err) {
      msg.textContent = "Something went wrong. Please try again.";
      msg.classList.add("is-error");
    } finally {
      btn.disabled = false;
    }
  });
