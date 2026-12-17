/* =========================================
   EAGLE ARENA — SHOPPING CART SERVICE
   Django REST API Integration
========================================= */

const Cart = (() => {

    /* =====================================
       GET SHOPPING CART
       GET /api/v1/cart/
    ===================================== */

    async function getCart() {

        return API.get("/cart/");

    }

    /* =====================================
       ADD ITEM TO CART
       POST /api/v1/cart/items/
    ===================================== */

    async function addItem(productId, quantity = 1) {

        if (!productId) {
            throw new Error("Product ID is required.");
        }

        if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
            throw new Error("Quantity must be at least 1.");
        }

        return API.post("/cart/items/", {
            product_id: productId,
            quantity: Number(quantity)
        });

    }

    /* =====================================
       UPDATE CART ITEM
       PATCH /api/v1/cart/items/{id}/
    ===================================== */

    async function updateItem(itemId, quantity) {

        if (!itemId) {
            throw new Error("Cart item ID is required.");
        }

        if (!Number.isInteger(Number(quantity)) || Number(quantity) < 1) {
            throw new Error("Quantity must be at least 1.");
        }

        return API.patch(
            `/cart/items/${encodeURIComponent(itemId)}/`,
            {
                quantity: Number(quantity)
            }
        );

    }

    /* =====================================
       REMOVE CART ITEM
       DELETE /api/v1/cart/items/{id}/
    ===================================== */

    async function removeItem(itemId) {

        if (!itemId) {
            throw new Error("Cart item ID is required.");
        }

        return API.delete(
            `/cart/items/${encodeURIComponent(itemId)}/`
        );

    }

    /* =====================================
       CLEAR SHOPPING CART
       DELETE /api/v1/cart/
    ===================================== */

    async function clearCart() {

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