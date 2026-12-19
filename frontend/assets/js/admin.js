/* =========================================
   EAGLE ARENA — ADMIN SERVICE
   Django REST API Integration
========================================= */

const Admin = (() => {

    /* =====================================
       ADMIN ACCESS CHECK
    ===================================== */

    function requireAdmin() {

        if (!Auth.isLoggedIn()) {
            window.location.href = "login.html";
            return false;
        }

        const user = Auth.getUser();

        if (!user || user.is_staff !== true) {
            window.location.href = "../customer/index.html";
            return false;
        }

        return true;
    }


    /* =====================================
       DASHBOARD STATISTICS
       GET /api/v1/admin/dashboard/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function getDashboard() {

        return API.get("/admin/dashboard/");

    }


    /* =====================================
       GET ALL PRODUCTS
       GET /api/v1/admin/products/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function getProducts() {

        return API.get("/admin/products/");

    }


    /* =====================================
       ADD PRODUCT
       POST /api/v1/admin/products/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function addProduct(productData) {

        return API.post(
            "/admin/products/",
            productData
        );

    }


    /* =====================================
       EDIT PRODUCT
       PATCH /api/v1/admin/products/{id}/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function updateProduct(productId, productData) {

        if (!productId) {
            throw new Error("Product ID is required.");
        }

        return API.patch(
            `/admin/products/${encodeURIComponent(productId)}/`,
            productData
        );

    }


    /* =====================================
       DELETE PRODUCT
       DELETE /api/v1/admin/products/{id}/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function deleteProduct(productId) {

        if (!productId) {
            throw new Error("Product ID is required.");
        }

        return API.delete(
            `/admin/products/${encodeURIComponent(productId)}/`
        );

    }


    /* =====================================
       UPLOAD PRODUCT IMAGE
       POST /api/v1/admin/products/{id}/images/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function uploadProductImage(productId, formData) {

        if (!productId) {
            throw new Error("Product ID is required.");
        }

        if (!(formData instanceof FormData)) {
            throw new Error("A valid FormData object is required.");
        }

        return API.upload(
            `/admin/products/${encodeURIComponent(productId)}/images/`,
            formData
        );

    }


    /* =====================================
       GET CATEGORIES
       GET /api/v1/admin/categories/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function getCategories() {

        return API.get("/admin/categories/");

    }


    /* =====================================
       ADD CATEGORY
       POST /api/v1/admin/categories/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function addCategory(categoryData) {

        return API.post(
            "/admin/categories/",
            categoryData
        );

    }


    /* =====================================
       EDIT CATEGORY
       PATCH /api/v1/admin/categories/{id}/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function updateCategory(categoryId, categoryData) {

        if (!categoryId) {
            throw new Error("Category ID is required.");
        }

        return API.patch(
            `/admin/categories/${encodeURIComponent(categoryId)}/`,
            categoryData
        );

    }


    /* =====================================
       GET ALL ADMIN ORDERS
       GET /api/v1/orders/admin/

       CONFIRMED BY BACKEND
       JWT + ADMIN PERMISSION REQUIRED
    ===================================== */

    async function getOrders() {

        return API.get("/orders/admin/");

    }


    /* =====================================
       UPDATE ORDER STATUS
       PATCH /api/v1/orders/admin/{id}/

       CONFIRMED BY BACKEND
       JWT + ADMIN PERMISSION REQUIRED
    ===================================== */

    async function updateOrderStatus(orderId, status) {

        if (!orderId) {
            throw new Error("Order ID is required.");
        }

        if (!status) {
            throw new Error("Order status is required.");
        }

        const allowedStatuses = [
            "pending",
            "paid",
            "processing",
            "ready_for_pickup",
            "shipped",
            "delivered",
            "cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            throw new Error("Invalid order status.");
        }

        return API.patch(
            `/orders/admin/${encodeURIComponent(orderId)}/`,
            {
                status: status
            }
        );

    }


    /* =====================================
       GET CUSTOMERS
       GET /api/v1/admin/customers/

       BACKEND ENDPOINT NOT YET CONFIRMED
    ===================================== */

    async function getCustomers() {

        return API.get("/admin/customers/");

    }


    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        requireAdmin,

        getDashboard,

        getProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        uploadProductImage,

        getCategories,
        addCategory,
        updateCategory,

        getOrders,
        updateOrderStatus,

        getCustomers

    };

})();
