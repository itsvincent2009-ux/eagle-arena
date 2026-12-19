/* =========================================
   EAGLE ARENA — PRODUCT DETAILS
   Django REST API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* =====================================
       DOM ELEMENTS
    ===================================== */

    const mainImage = document.getElementById("mainProductImage");
    const productName = document.getElementById("productName");
    const productBrand = document.getElementById("productBrand");
    const productPrice = document.getElementById("productPrice");
    const oldPrice = document.getElementById("productOldPrice");
    const productBadge = document.getElementById("productBadge");
    const availability = document.getElementById("productAvailability");
    const description = document.getElementById("productDescription");
    const fullDescription = document.getElementById("fullProductDescription");

    const thumbnails = document.getElementById("productThumbnails");
    const specifications = document.getElementById("productSpecifications");
    const relatedProducts = document.getElementById("relatedProducts");

    const quantityInput = document.getElementById("productQuantity");
    const decreaseButton = document.getElementById("decreaseQuantity");
    const increaseButton = document.getElementById("increaseQuantity");
    const addToCartButton = document.getElementById("addToCartButton");

    const FALLBACK_IMAGE =
        "../assets/images/product-placeholder.png";

    let currentProduct = null;

    /* =====================================
       CHECK REQUIRED ELEMENTS
    ===================================== */

    const requiredElements = [
        mainImage,
        productName,
        productPrice,
        availability,
        description,
        thumbnails,
        quantityInput,
        decreaseButton,
        increaseButton,
        addToCartButton
    ];

    if (requiredElements.some(element => !element)) {
        console.error(
            "Eagle Arena: Some product details HTML elements are missing."
        );

        return;
    }

    /* =====================================
       GET PRODUCT ID FROM URL
    ===================================== */

    const params = new URLSearchParams(window.location.search);
    const productId = params.get("id");

    /* =====================================
       FORMAT PRICE
    ===================================== */

    function formatPrice(price) {
        const amount = Number(price);

        if (!Number.isFinite(amount)) {
            return "Price unavailable";
        }

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 2
        }).format(amount);
    }

    /* =====================================
       IMAGE URL HANDLING
    ===================================== */

    function getProductImage(image) {
        if (!image) {
            return FALLBACK_IMAGE;
        }

        if (typeof image === "string") {
            return image;
        }

        return (
            image.image ||
            image.image_url ||
            image.url ||
            FALLBACK_IMAGE
        );
    }

    function getProductImages(product) {
        if (!Array.isArray(product.images)) {
            return product.image
                ? [getProductImage(product.image)]
                : [];
        }

        const sortedImages = [...product.images].sort((a, b) => {
            return Number(Boolean(b.is_primary)) -
                Number(Boolean(a.is_primary));
        });

        return [
            ...new Set(
                sortedImages
                    .map(getProductImage)
                    .filter(image => image !== FALLBACK_IMAGE)
            )
        ];
    }

    /* =====================================
       DISPLAY PRODUCT IMAGES
    ===================================== */

    function displayImages(product) {
        const images = getProductImages(product);

        const imageList = images.length
            ? images
            : [FALLBACK_IMAGE];

        mainImage.onerror = () => {
            mainImage.onerror = null;
            mainImage.src = FALLBACK_IMAGE;
        };

        mainImage.src = imageList[0];
        mainImage.alt = product.name || "Product image";

        thumbnails.innerHTML = "";

        imageList.forEach((image, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "product-thumbnail";

            button.setAttribute(
                "aria-label",
                `View product image ${index + 1}`
            );

            if (index === 0) {
                button.classList.add("active");
            }

            const img = document.createElement("img");

            img.src = image;
            img.alt = `${product.name || "Product"} image ${index + 1}`;

            img.onerror = () => {
                img.onerror = null;
                img.src = FALLBACK_IMAGE;
            };

            button.appendChild(img);

            button.addEventListener("click", () => {
                mainImage.src = image;

                thumbnails
                    .querySelectorAll(".product-thumbnail")
                    .forEach(item => {
                        item.classList.remove("active");
                    });

                button.classList.add("active");
            });

            thumbnails.appendChild(button);
        });
    }

    /* =====================================
       DISPLAY SPECIFICATIONS
       Backend specifications are not confirmed.
    ===================================== */

    function displaySpecifications(product) {
        if (!specifications) return;

        specifications.innerHTML = "";

        const specs = product.specifications;

        if (
            !specs ||
            typeof specs !== "object" ||
            Array.isArray(specs) ||
            Object.keys(specs).length === 0
        ) {
            const message = document.createElement("p");

            message.textContent =
                "Product specifications will be available soon.";

            specifications.appendChild(message);

            return;
        }

        Object.entries(specs).forEach(([key, value]) => {
            const row = document.createElement("div");

            row.className = "specification-row";

            const label = document.createElement("span");
            label.textContent = key.replace(/_/g, " ");

            const detail = document.createElement("span");
            detail.textContent = String(value ?? "Not specified");

            row.append(label, detail);

            specifications.appendChild(row);
        });
    }

    /* =====================================
       PRODUCT AVAILABILITY
       Django field: is_available
    ===================================== */

    function updateAvailability(product) {
        const stock = Number(product.stock);

        const hasStock =
            Number.isFinite(stock) && stock > 0;

        const isAvailable =
            product.is_available !== false && hasStock;

        if (!isAvailable) {
            availability.textContent = "Currently unavailable";
            availability.style.color = "#c0392b";
            availability.style.background = "#fdecec";

            addToCartButton.disabled = true;
            addToCartButton.textContent = "Out of Stock";

            quantityInput.disabled = true;
            decreaseButton.disabled = true;
            increaseButton.disabled = true;

            quantityInput.value = 1;
            quantityInput.max = 1;

            return;
        }

        availability.textContent = "In Stock";
        availability.style.color = "#16834a";
        availability.style.background = "#eaf7ef";

        addToCartButton.disabled = false;
        addToCartButton.innerHTML = "Add to Cart";

        quantityInput.disabled = false;
        decreaseButton.disabled = false;
        increaseButton.disabled = false;

        quantityInput.min = 1;
        quantityInput.max = stock;

        const currentQuantity = Number(quantityInput.value) || 1;

        quantityInput.value = Math.min(
            Math.max(currentQuantity, 1),
            stock
        );
    }

    /* =====================================
       DISPLAY PRODUCT INFORMATION
    ===================================== */

    function displayProduct(product) {
        currentProduct = product;

        document.title =
            `${product.name || "Product Details"} | Eagle Arena`;

        productName.textContent =
            product.name || "Product name unavailable";

        if (productBrand) {
            productBrand.textContent =
                product.brand || "Eagle Arena";
        }

        productPrice.textContent =
            formatPrice(product.price);

        if (oldPrice) {
            oldPrice.textContent = "";
            oldPrice.style.display = "none";
        }

        if (productBadge) {
            productBadge.textContent = "";
            productBadge.style.display = "none";
        }

        const productDescription =
            product.description ||
            "No product description available.";

        description.textContent = productDescription;

        if (fullDescription) {
            fullDescription.textContent = productDescription;
        }

        updateAvailability(product);

        displayImages(product);
        displaySpecifications(product);
    }

    /* =====================================
       NORMALIZE API RESPONSE
    ===================================== */

    function normalizeProductResponse(response) {
        if (response?.data?.id) {
            return response.data;
        }

        if (response?.id) {
            return response;
        }

        return null;
    }

    /* =====================================
       LOAD PRODUCT
    ===================================== */

    async function loadProduct() {
        if (!productId) {
            productName.textContent = "Product not found";

            description.textContent =
                "No product ID was provided. Please return to the shop.";

            addToCartButton.disabled = true;

            return;
        }

        try {
            if (!window.Products ||
                typeof Products.getById !== "function") {
                throw new Error("Product service is unavailable.");
            }

            const response = await Products.getById(productId);

            const product = normalizeProductResponse(response);

            if (!product) {
                throw new Error("Product could not be found.");
            }

            displayProduct(product);

            loadRelatedProducts(product);

        } catch (error) {
            console.error("Product loading error:", error);

            productName.textContent = "Unable to load product";

            description.textContent =
                "Product information could not be loaded. Please try again later.";

            addToCartButton.disabled = true;
        }
    }

    /* =====================================
       QUANTITY CONTROLS
    ===================================== */

    decreaseButton.addEventListener("click", () => {
        const quantity = Number(quantityInput.value) || 1;

        if (quantity > 1) {
            quantityInput.value = quantity - 1;
        }
    });

    increaseButton.addEventListener("click", () => {
        const quantity = Number(quantityInput.value) || 1;
        const max = Number(quantityInput.max) || 99;

        if (quantity < max) {
            quantityInput.value = quantity + 1;
        }
    });

    quantityInput.addEventListener("change", () => {
        const max = Number(quantityInput.max) || 99;

        let quantity = Number(quantityInput.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            quantity = 1;
        }

        quantityInput.value = Math.min(quantity, max);
    });

    /* =====================================
       ADD TO CART
    ===================================== */

    addToCartButton.addEventListener("click", async () => {
        if (!currentProduct) return;

        if (!window.Cart ||
            typeof Cart.addItem !== "function") {
            alert("Your shopping cart is currently unavailable.");
            return;
        }

        const quantity = Number(quantityInput.value);
        const stock = Number(currentProduct.stock);

        if (
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > stock
        ) {
            alert("Please enter a valid quantity within available stock.");
            return;
        }

        if (currentProduct.is_available === false || stock <= 0) {
            alert("This product is currently unavailable.");
            return;
        }

        const originalHTML = addToCartButton.innerHTML;

        try {
            addToCartButton.disabled = true;

            addToCartButton.innerHTML =
                '<i class="fas fa-spinner fa-spin"></i> Adding...';

            await Cart.addItem(currentProduct.id, quantity);

            addToCartButton.innerHTML =
                '<i class="fas fa-check"></i> Added to Cart';

            setTimeout(() => {
                addToCartButton.innerHTML = originalHTML;

                updateAvailability(currentProduct);
            }, 1500);

        } catch (error) {
            console.error("Add to cart error:", error);

            alert(
                error.message ||
                "Unable to add this product to your cart."
            );

            addToCartButton.innerHTML = originalHTML;

            updateAvailability(currentProduct);
        }
    });

    /* =====================================
       RELATED PRODUCTS
    ===================================== */

    async function loadRelatedProducts(product) {
        if (!relatedProducts) return;

        relatedProducts.innerHTML = "";

        if (!product.category) return;

        try {
            const response = await Products.getAll({
                category: product.category
            });

            const products =
                Array.isArray(response)
                    ? response
                    : Array.isArray(response?.results)
                        ? response.results
                        : Array.isArray(response?.data)
                            ? response.data
                            : Array.isArray(response?.data?.results)
                                ? response.data.results
                                : [];

            const related = products
                .filter(item =>
                    String(item.id) !== String(product.id)
                )
                .slice(0, 4);

            if (related.length === 0) {
                return;
            }

            related.forEach(item => {
                const card = document.createElement("a");

                card.className = "related-product-card";

                card.href =
                    `product-details.html?id=${encodeURIComponent(item.id)}`;

                const image = document.createElement("img");

                const images = getProductImages(item);

                image.src = images[0] || FALLBACK_IMAGE;
                image.alt = item.name || "Product";

                image.onerror = () => {
                    image.onerror = null;
                    image.src = FALLBACK_IMAGE;
                };

                const name = document.createElement("h3");

                name.textContent =
                    item.name || "Product";

                const price = document.createElement("p");

                price.textContent =
                    formatPrice(item.price);

                card.append(image, name, price);

                relatedProducts.appendChild(card);
            });

        } catch (error) {
            console.error("Related products error:", error);
        }
    }

    /* =====================================
       INITIALIZE
    ===================================== */

    loadProduct();

});
