/* =========================================
   EAGLE ARENA — PRODUCT DETAILS
   Django REST API Integration
========================================= */

document.addEventListener("DOMContentLoaded", () => {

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

    let currentProduct = null;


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
       GET PRODUCT IMAGE
    ===================================== */

    function getProductImage(image) {

        if (!image) {
            return "../assets/images/product-placeholder.png";
        }

        if (typeof image === "string") {
            return image;
        }

        return image.image || image.image_url || image.url || "../assets/images/product-placeholder.png";

    }


    /* =====================================
       GET PRODUCT IMAGES
    ===================================== */

    function getProductImages(product) {

        let images = [];

        if (Array.isArray(product.images)) {

            images = product.images.map(getProductImage);

        } else if (product.image) {

            images = [getProductImage(product.image)];

        }

        return [...new Set(images.filter(Boolean))];

    }


    /* =====================================
       DISPLAY PRODUCT IMAGES
    ===================================== */

    function displayImages(product) {

        const images = getProductImages(product);

        const fallback = "../assets/images/product-placeholder.png";

        mainImage.src = images[0] || fallback;
        mainImage.alt = product.name || "Product image";

        thumbnails.innerHTML = "";

        images.forEach((image, index) => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "product-thumbnail";

            if (index === 0) {
                button.classList.add("active");
            }

            const img = document.createElement("img");

            img.src = image;
            img.alt = `${product.name || "Product"} image ${index + 1}`;

            img.addEventListener("error", () => {
                img.src = fallback;
            });

            button.appendChild(img);

            button.addEventListener("click", () => {

                mainImage.src = image;

                document.querySelectorAll(".product-thumbnail")
                    .forEach(item => item.classList.remove("active"));

                button.classList.add("active");

            });

            thumbnails.appendChild(button);

        });

        mainImage.onerror = () => {
            mainImage.src = fallback;
        };

    }


    /* =====================================
       DISPLAY PRODUCT SPECIFICATIONS
    ===================================== */

    function displaySpecifications(product) {

        specifications.innerHTML = "";

        const specs = product.specifications;

        if (!specs || typeof specs !== "object") {

            specifications.innerHTML =
                "<p>Specifications will be available soon.</p>";

            return;

        }

        Object.entries(specs).forEach(([key, value]) => {

            const row = document.createElement("div");
            row.className = "specification-row";

            const label = document.createElement("span");
            label.textContent = key.replace(/_/g, " ");

            const detail = document.createElement("span");
            detail.textContent = value;

            row.append(label, detail);

            specifications.appendChild(row);

        });

    }


    /* =====================================
       DISPLAY PRODUCT INFORMATION
    ===================================== */

    function displayProduct(product) {

        currentProduct = product;

        document.title = `${product.name || "Product Details"} | Eagle Arena`;

        productName.textContent = product.name || "Product name unavailable";

        productBrand.textContent = product.brand || "Eagle Arena";

        productPrice.textContent = formatPrice(product.price);

        oldPrice.textContent = product.old_price
            ? formatPrice(product.old_price)
            : "";

        description.textContent =
            product.description || "No product description available.";

        fullDescription.textContent =
            product.description || "No additional product information available.";

        productBadge.textContent = product.badge || "";
        productBadge.style.display = product.badge ? "inline-block" : "none";

        const stock = Number(product.stock);

        if (product.availability === false || stock <= 0) {

            availability.textContent = "Currently unavailable";
            availability.style.color = "#c0392b";
            availability.style.background = "#fdecec";

            addToCartButton.disabled = true;
            addToCartButton.textContent = "Out of Stock";

        } else {

            availability.textContent =
                product.availability === true || stock > 0
                    ? "In Stock"
                    : "Availability information pending";

            availability.style.color = "#16834a";
            availability.style.background = "#eaf7ef";

            addToCartButton.disabled = false;

        }

        quantityInput.max = stock > 0 ? stock : 99;

        displayImages(product);
        displaySpecifications(product);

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

            const response = await Products.getById(productId);

            const product = response.data || response;

            if (!product || !product.id) {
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

        let quantity = Number(quantityInput.value);

        if (quantity > 1) {
            quantityInput.value = quantity - 1;
        }

    });


    increaseButton.addEventListener("click", () => {

        let quantity = Number(quantityInput.value);
        const max = Number(quantityInput.max) || 99;

        if (quantity < max) {
            quantityInput.value = quantity + 1;
        }

    });


    quantityInput.addEventListener("change", () => {

        let quantity = Number(quantityInput.value);
        const max = Number(quantityInput.max) || 99;

        if (!Number.isInteger(quantity) || quantity < 1) {
            quantity = 1;
        }

        quantityInput.value = Math.min(quantity, max);

    });


    /* =====================================
       ADD TO CART
    ===================================== */

    addToCartButton.addEventListener("click", async () => {

        if (!currentProduct) {
            return;
        }

        const quantity = Number(quantityInput.value);

        if (!Number.isInteger(quantity) || quantity < 1) {
            alert("Please enter a valid quantity.");
            return;
        }

        const originalText = addToCartButton.innerHTML;

        try {

            addToCartButton.disabled = true;
            addToCartButton.textContent = "Adding...";

            await Cart.addItem(currentProduct.id, quantity);

            addToCartButton.textContent = "Added to Cart";

            setTimeout(() => {

                addToCartButton.innerHTML = originalText;
                addToCartButton.disabled = false;

            }, 1500);

        } catch (error) {

            console.error("Add to cart error:", error);

            alert(error.message || "Unable to add this product to your cart.");

            addToCartButton.innerHTML = originalText;
            addToCartButton.disabled = false;

        }

    });


    /* =====================================
       RELATED PRODUCTS
    ===================================== */

    async function loadRelatedProducts(product) {

        try {

            const response = await Products.getAll({
                category: product.category
            });

            const products = response.results || response.data || response;

            if (!Array.isArray(products)) {
                return;
            }

            const related = products
                .filter(item => String(item.id) !== String(product.id))
                .slice(0, 4);

            relatedProducts.innerHTML = "";

            related.forEach(item => {

                const card = document.createElement("a");

                card.className = "related-product-card";
                card.href = `product-details.html?id=${encodeURIComponent(item.id)}`;

                const image = document.createElement("img");

                image.src = getProductImage(
                    Array.isArray(item.images) ? item.images[0] : item.image
                );

                image.alt = item.name || "Product";

                image.onerror = () => {
                    image.src = "../assets/images/product-placeholder.png";
                };

                const name = document.createElement("h3");
                name.textContent = item.name || "Product";

                const price = document.createElement("p");
                price.textContent = formatPrice(item.price);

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