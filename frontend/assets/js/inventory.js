/* =========================================
   EAGLE ARENA — INVENTORY SERVICE
   Django REST API Integration
========================================= */

const Inventory = (() => {

    /* =====================================
       GET INVENTORY
       GET /api/v1/admin/products/
    ===================================== */

    async function getInventory() {

        const response = await Admin.getProducts();

        return response;

    }

    /* =====================================
       GET PRODUCT STOCK INFORMATION
    ===================================== */

    async function getProductStock(productId) {

        if (!productId) {
            throw new Error("Product ID is required.");
        }

        const products = await getInventory();

        const productList = Array.isArray(products)
            ? products
            : products.results || [];

        const product = productList.find(
            item => String(item.id) === String(productId)
        );

        if (!product) {
            throw new Error("Product not found.");
        }

        return {
            id: product.id,
            name: product.name,
            stock: product.stock,
            availability: product.availability
        };

    }

    /* =====================================
       CALCULATE INVENTORY SUMMARY
    ===================================== */

    async function getInventorySummary() {

        const response = await getInventory();

        const products = Array.isArray(response)
            ? response
            : response.results || [];

        return {

            totalProducts: products.length,

            totalStock: products.reduce(
                (total, product) => total + (Number(product.stock) || 0),
                0
            ),

            outOfStock: products.filter(
                product => Number(product.stock) <= 0
            ).length,

            lowStock: products.filter(
                product =>
                    Number(product.stock) > 0 &&
                    Number(product.stock) <= 5
            ).length

        };

    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        getInventory,
        getProductStock,
        getInventorySummary

    };

})();