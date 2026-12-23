/* =========================================
   EAGLE ARENA — SHOPPING CART SERVICE
   Django REST API Integration
========================================= */

const Cart = (() => {

    "use strict";

    /* =====================================
       VALIDATE API SERVICE
    ===================================== */

    function checkAPI() {

        if (
            typeof API === "undefined" ||
            typeof API.get !== "function" ||
            typeof API.post !== "function" ||
            typeof API.patch !== "function" ||
            typeof API.delete !== "function"
        ) {
            throw new Error(
                "API service is unavailable. Please refresh the page."
            );
        }

    }


    /* =====================================
       VALIDATE PRODUCT QUANTITY
    ===================================== */

    function validateQuantity(quantity) {

        const value = Number(quantity);

        if (!Number.isInteger(value) || value < 1) {
            throw new Error(
                "Quantity must be a valid whole number greater than zero."
            );
        }

        return value;

    }


    /* =====================================
       GET SHOPPING CART
       GET /api/v1/cart/
    ===================================== */

    async function getCart() {

        checkAPI();

        return API.get("/cart/");

    }


    /* =====================================
       ADD ITEM TO CART
       POST /api/v1/cart/add/
    ===================================== */

    async function addItem(productId, quantity = 1) {

        checkAPI();

        if (
            productId === undefined ||
            productId === null ||
            productId === ""
        ) {
            throw new Error("Product ID is required.");
        }

        const validQuantity = validateQuantity(quantity);

        return API.post("/cart/add/", {

            product_id: productId,
            quantity: validQuantity

        });

    }


    /* =====================================
       UPDATE CART ITEM
       NOT YET IMPLEMENTED IN BACKEND
    ===================================== */

    async function updateItem(itemId, quantity) {

        checkAPI();

        if (
            itemId === undefined ||
            itemId === null ||
            itemId === ""
        ) {
            throw new Error("Cart item ID is required.");
        }

        const validQuantity = validateQuantity(quantity);

        return API.patch(
            `/cart/items/${encodeURIComponent(itemId)}/`,
            {
                quantity: validQuantity
            }
        );

    }


    /* =====================================
       REMOVE CART ITEM
       NOT YET IMPLEMENTED IN BACKEND
    ===================================== */

    async function removeItem(itemId) {

        checkAPI();

        if (
            itemId === undefined ||
            itemId === null ||
            itemId === ""
        ) {
            throw new Error("Cart item ID is required.");
        }

        return API.delete(
            `/cart/items/${encodeURIComponent(itemId)}/`
        );

    }


    /* =====================================
       CLEAR SHOPPING CART
       NOT YET IMPLEMENTED IN BACKEND
    ===================================== */

    async function clearCart() {

        checkAPI();

        return API.delete("/cart/");

    }


    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        getCart,
        addItem,
        updateItem,
        removeItem,
        clearCart

    };

})();