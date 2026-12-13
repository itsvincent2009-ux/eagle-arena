/* =========================================
   EAGLE ARENA — PRODUCT SERVICE
   Django REST API Integration
========================================= */

const Products = (() => {

    /* =====================================
       GET ALL PRODUCTS
       GET /api/v1/products/
    ===================================== */

    async function getAll(params = {}) {

        const query = new URLSearchParams();

        Object.entries(params).forEach(([key, value]) => {

            if (value !== undefined && value !== null && value !== "") {
                query.append(key, value);
            }

        });

        const endpoint = query.toString()
            ? `/products/?${query.toString()}`
            : "/products/";

        return API.get(endpoint);

    }

    /* =====================================
       GET ONE PRODUCT
       GET /api/v1/products/{id}/
    ===================================== */

    async function getById(id) {

        if (!id) {
            throw new Error("Product ID is required.");
        }

        return API.get(
            `/products/${encodeURIComponent(id)}/`
        );

    }

    /* =====================================
       SEARCH PRODUCTS
       GET /api/v1/products/?search=phone
    ===================================== */

    async function search(searchTerm) {

        if (!searchTerm || !searchTerm.trim()) {
            return getAll();
        }

        const query = new URLSearchParams({
            search: searchTerm.trim()
        });

        return API.get(`/products/?${query.toString()}`);

    }

    /* =====================================
       GET ALL CATEGORIES
       GET /api/v1/categories/
    ===================================== */

    async function getCategories() {

        return API.get("/categories/");

    }

    /* =====================================
       GET PRODUCTS BY CATEGORY
       GET /api/v1/categories/{id}/products/
    ===================================== */

    async function getByCategory(categoryId) {

        if (!categoryId) {
            throw new Error("Category ID is required.");
        }

        return API.get(
            `/categories/${encodeURIComponent(categoryId)}/products/`
        );

    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        getAll,
        getById,
        search,
        getCategories,
        getByCategory

    };

})();