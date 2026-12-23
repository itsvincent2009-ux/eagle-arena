/* =========================================
   EAGLE ARENA — ADMIN UI
   Django REST API Integration
========================================= */

(() => {
    "use strict";

    const $ = (selector, root = document) =>
        root.querySelector(selector);

    const $$ = (selector, root = document) =>
        Array.from(root.querySelectorAll(selector));

    const ORDER_STATUSES = [
        "pending",
        "paid",
        "processing",
        "ready_for_pickup",
        "shipped",
        "delivered",
        "cancelled"
    ];

    /* =====================================
       SHARED HELPERS
    ===================================== */

    function formatCurrency(value) {
        const amount = Number(value || 0);

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            maximumFractionDigits: 2
        }).format(amount);
    }

    function formatDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) {
            return "—";
        }

        return date.toLocaleDateString("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(
            /[&<>"']/g,
            character => ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            })[character]
        );
    }

    function showMessage(element, message, type = "error") {
        if (!element) return;

        element.textContent = message;
        element.className = `admin-message ${type}`;
        element.hidden = false;
    }

    function clearMessage(element) {
        if (!element) return;

        element.textContent = "";
        element.hidden = true;
    }

    function getList(response) {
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

    function getOrderId(order) {
        return order?.id ?? order?.order_id ?? "";
    }

    function getOrderNumber(order) {
        return (
            order?.order_number ||
            order?.reference ||
            `#${getOrderId(order)}`
        );
    }

    function getCustomerName(order) {
        return (
            order?.customer_name ||
            order?.user?.name ||
            order?.user?.full_name ||
            order?.user?.email ||
            order?.customer?.name ||
            "Customer"
        );
    }

    function getOrderTotal(order) {
        return Number(
            order?.total_price ??
            order?.total ??
            order?.total_amount ??
            0
        );
    }
        function getOrderProducts(order) {
        const items = Array.isArray(order?.items) ? order.items : [];

        if (!items.length) {
            return "No products recorded";
        }

        return items.map(item => {
           const name = escapeHTML(item.product_name || item.name || "Product");
            const quantity = Number(item.quantity || 0);

            return `${name} × ${quantity}`;
        }).join("<br>");
    }

    function getPaymentInfo(order) {
        const method = order?.payment_method || "Not specified";
        const paymentStatus = order?.payment_status || "Pending";

        return `${method} — ${paymentStatus}`;
    }

    function getStatusClass(status) {
        return String(status || "pending")
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, "-");
    }

    function setButtonLoading(button, loading, loadingText = "Saving...") {
        if (!button) return;

        if (loading) {
            button.dataset.originalText = button.textContent;
            button.disabled = true;
            button.textContent = loadingText;
        } else {
            button.disabled = false;

            if (button.dataset.originalText) {
                button.textContent = button.dataset.originalText;
                delete button.dataset.originalText;
            }
        }
    }

    function getErrorMessage(error, fallback = "Something went wrong.") {
        return (
            error?.message ||
            error?.detail ||
            fallback
        );
    }

    /* =====================================
       CATEGORY HELPERS
    ===================================== */

    async function loadCategories() {
        try {
            const response = await API.get("/categories/");

            return getList(response);

        } catch (error) {
            console.error("Unable to load categories:", error);
            return [];
        }
    }

    function fillCategorySelect(select, categories, selectedId = "") {
        if (!select) return;

        const previousValue = selectedId || select.value;

        select.innerHTML = `
            <option value="">Select category</option>
            ${categories.map(category => `
                <option value="${escapeHTML(category.id)}">
                    ${escapeHTML(category.name)}
                </option>
            `).join("")}
        `;

        if (previousValue) {
            select.value = String(previousValue);
        }
    }

    /* =====================================
       DASHBOARD
    ===================================== */

    async function loadDashboard() {
        const statElements = $$("[data-stat]");

        if (!statElements.length && !$("#dashboardRecentOrders")) {
            return;
        }

        try {
            const response = await Admin.getDashboard();

            const stats = {
                revenue: response?.total_sales ?? 0,
                orders: response?.total_orders ?? 0,
                products: response?.total_products ?? 0,
                customers: response?.total_customers ?? 0
            };

            statElements.forEach(element => {
                const key = element.dataset.stat;

                if (!(key in stats)) return;

                element.textContent = key === "revenue"
                    ? formatCurrency(stats[key])
                    : Number(stats[key]).toLocaleString("en-NG");
            });

            renderRecentOrders(response?.recent_orders || []);

        } catch (error) {
            console.error("Dashboard loading failed:", error);

            statElements.forEach(element => {
                element.textContent = "—";
            });

            const container = $("#dashboardRecentOrders");

            if (container) {
                container.innerHTML = `
                    <tr>
                        <td colspan="6">
                            Unable to load recent orders.
                        </td>
                    </tr>
                `;
            }
        }
    }

    function renderRecentOrders(orders) {
        const container = $("#dashboardRecentOrders");

        if (!container) return;

        const list = getList(orders);

        if (!list.length) {
            container.innerHTML = `
                <tr>
                    <td colspan="6">No recent orders found.</td>
                </tr>
            `;
            return;
        }

        container.innerHTML = list.slice(0, 5).map(order => `
            <tr>
                <td>${escapeHTML(getOrderNumber(order))}</td>
                <td>${escapeHTML(getCustomerName(order))}</td>
                <td>${formatCurrency(getOrderTotal(order))}</td>
                <td>
                    <span class="status-badge ${getStatusClass(order.status)}">
                        ${escapeHTML(order.status || "Pending")}
                    </span>
                </td>
                <td>${formatDate(order.created_at || order.date_created)}</td>
            </tr>
        `).join("");
    }

    async function loadDashboardInventory() {
        const inventoryElements = $$("[data-inventory]");

        if (!inventoryElements.length) return;

        try {
            const products = await Admin.getProducts();

            const inventory = {
                "in-stock": 0,
                "low-stock": 0,
                "out-of-stock": 0
            };

            getList(products).forEach(product => {
                const stock = Number(product.stock || 0);

                if (stock <= 0) {
                    inventory["out-of-stock"]++;
                } else if (stock <= 5) {
                    inventory["low-stock"]++;
                } else {
                    inventory["in-stock"]++;
                }
            });

            inventoryElements.forEach(element => {
                const key = element.dataset.inventory;

                if (key in inventory) {
                    element.textContent =
                        inventory[key].toLocaleString("en-NG");
                }
            });

        } catch (error) {
            console.error("Inventory snapshot failed:", error);

            inventoryElements.forEach(element => {
                element.textContent = "—";
            });
        }
    }

    /* =====================================
       PRODUCTS TABLE
    ===================================== */

    async function loadProductsTable() {
        const tableBody = $("#adminProductsTable");

        if (!tableBody) return;

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Loading products...</td>
            </tr>
        `;

        try {
            const response = await Admin.getProducts();
            const products = getList(response);

            if (!products.length) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="7">No products found.</td>
                    </tr>
                `;
                return;
            }

            tableBody.innerHTML = products.map(product => {
                const image = product.images?.[0]?.image ||
                    product.images?.[0]?.image_url ||
                    product.image ||
                    "";

                const category =
                    product.category_name ||
                    product.category?.name ||
                    "Uncategorized";

                return `
                    <tr>
                        <td>
                            <img
                                src="${escapeHTML(image)}"
                                alt="${escapeHTML(product.name)}"
                                class="admin-product-thumb"
                                onerror="this.style.display='none'"
                            >
                        </td>

                        <td>${escapeHTML(product.name)}</td>

                        <td>${escapeHTML(category)}</td>

                        <td>${formatCurrency(product.price)}</td>

                        <td>${Number(product.stock || 0)}</td>

                        <td>
                            <span class="status-badge ${
                                Number(product.stock || 0) > 0
                                    ? "active"
                                    : "inactive"
                            }">
                                ${
                                    Number(product.stock || 0) > 0
                                        ? "In Stock"
                                        : "Out of Stock"
                                }
                            </span>
                        </td>

                        <td>
                            <a
                                href="edit-product.html?id=${encodeURIComponent(product.id)}"
                                class="btn btn-sm btn-outline-primary"
                            >
                                Edit
                            </a>

                            <button
                                type="button"
                                class="btn btn-sm btn-outline-danger"
                                data-delete-product="${escapeHTML(product.id)}"
                            >
                                Delete
                            </button>
                        </td>
                    </tr>
                `;
            }).join("");

        } catch (error) {
            console.error("Products loading failed:", error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">Unable to load products.</td>
                </tr>
            `;
        }
    }

    /* =====================================
       PRODUCT DELETE
    ===================================== */

    async function handleProductDelete(event) {
        const button = event.target.closest("[data-delete-product]");

        if (!button) return;

        const productId = button.dataset.deleteProduct;

        if (!productId) return;

        if (!confirm("Are you sure you want to delete this product?")) {
            return;
        }

        setButtonLoading(button, true, "Deleting...");

        try {
            await Admin.deleteProduct(productId);

            button.closest("tr")?.remove();

        } catch (error) {
            console.error("Product deletion failed:", error);

            alert(getErrorMessage(error, "Unable to delete product."));

            setButtonLoading(button, false);
        }
    }

    /* =====================================
       ADD PRODUCT
    ===================================== */

    async function initializeAddProduct() {
        const form = $("#addProductForm");

        if (!form) return;

        const categorySelect = $("#productCategory");

        if (categorySelect) {
            const categories = await loadCategories();

            fillCategorySelect(categorySelect, categories);
        }

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const submitButton = form.querySelector(
                '[type="submit"]'
            );

            const formData = new FormData(form);

            setButtonLoading(submitButton, true, "Saving...");

            try {
                const payload = {};

                formData.forEach((value, key) => {
                    if (key === "images") return;

                    payload[key] = value;
                });

                const product = await Admin.addProduct(payload);

                const imageInput = form.querySelector(
                    'input[type="file"]'
                );

                if (
                    imageInput &&
                    imageInput.files.length &&
                    product?.id
                ) {
                    const imageData = new FormData();

                   Array.from(imageInput.files).forEach(file => {
    imageData.append("image", file);
});
                    await Admin.uploadProductImage(
                        product.id,
                        imageData
                    );
                }

                alert("Product added successfully.");

                window.location.href = "products.html";

            } catch (error) {
                console.error("Product creation failed:", error);

                alert(getErrorMessage(error, "Unable to add product."));

                setButtonLoading(submitButton, false);
            }
        });
    }

    /* =====================================
       EDIT PRODUCT
    ===================================== */

    async function initializeEditProduct() {
        const form = $("#editProductForm");

        if (!form) return;

        const params = new URLSearchParams(window.location.search);
        const productId = params.get("id");

        if (!productId) {
            alert("Product ID is missing.");
            window.location.href = "products.html";
            return;
        }

        const categorySelect = $("#productCategory");

        try {
            const [product, categories] = await Promise.all([
                Admin.getProduct(productId),
                loadCategories()
            ]);

            if (categorySelect) {
                fillCategorySelect(
                    categorySelect,
                    categories,
                    product.category?.id || product.category
                );
            }

            Object.entries(product).forEach(([key, value]) => {
                const field = form.elements.namedItem(key);

                if (!field || field.type === "file") return;

                if (field.type === "checkbox") {
                    field.checked = Boolean(value);
                } else {
                    field.value = value ?? "";
                }
            });

        } catch (error) {
            console.error("Product loading failed:", error);

            alert(getErrorMessage(error, "Unable to load product."));
            return;
        }

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const submitButton = form.querySelector(
                '[type="submit"]'
            );

            const payload = {};

            new FormData(form).forEach((value, key) => {
                if (key === "images") return;

                payload[key] = value;
            });

            setButtonLoading(submitButton, true, "Updating...");

            try {
                await Admin.updateProduct(productId, payload);

                const imageInput = form.querySelector(
                    'input[type="file"]'
                );

                if (imageInput?.files.length) {
                    const imageData = new FormData();

                    Array.from(imageInput.files).forEach(file => {
                        imageData.append("image", file);
                    });

                    await Admin.uploadProductImage(
                        productId,
                        imageData
                    );
                }

                alert("Product updated successfully.");

                window.location.href = "products.html";

            } catch (error) {
                console.error("Product update failed:", error);

                alert(getErrorMessage(error, "Unable to update product."));

                setButtonLoading(submitButton, false);
            }
        });
    }

    /* =====================================
       ORDERS TABLE
    ===================================== */

   async function loadOrdersTable() {
    const tableBody = $("#adminOrdersTable");

    if (!tableBody) return;

    tableBody.innerHTML = `
        <tr>
            <td colspan="7">Loading orders...</td>
        </tr>
    `;

    try {
        const response = await Admin.getOrders();
        const orders = getList(response);

        if (!orders.length) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="7">No orders found.</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = orders.map(order => `
            <tr>
                <td>${escapeHTML(getOrderNumber(order))}</td>

                <td>${escapeHTML(getCustomerName(order))}</td>

                <td>
                    ${getOrderProducts(order)}
                </td>

                <td>${formatDate(order.created_at || order.date_created)}</td>

                <td>${formatCurrency(getOrderTotal(order))}</td>

                <td>${escapeHTML(getPaymentInfo(order))}</td>

                <td>
                    <span class="status-badge ${getStatusClass(order.status)}">
                        ${escapeHTML(order.status || "Pending")}
                    </span>
                </td>

                <td>
                    <a
                        href="order-details.html?id=${encodeURIComponent(getOrderId(order))}"
                        class="btn btn-sm btn-outline-primary"
                    >
                        View
                    </a>

                    <select
                        class="form-select form-select-sm mt-2"
                        data-order-status="${escapeHTML(getOrderId(order))}"
                    >
                        ${ORDER_STATUSES.map(status => `
                            <option
                                value="${status}"
                                ${status === order.status ? "selected" : ""}
                            >
                                ${status.replace(/_/g, " ")}
                            </option>
                        `).join("")}
                    </select>
                </td>
            </tr>
        `).join("");

    } catch (error) {
        console.error("Orders loading failed:", error);

        tableBody.innerHTML = `
            <tr>
                <td colspan="7">Unable to load orders.</td>
            </tr>
        `;
    }
}
    /* =====================================
       ORDER STATUS UPDATE
    ===================================== */

    async function handleOrderStatusChange(event) {
        const select = event.target.closest("[data-order-status]");

        if (!select) return;

        const orderId = select.dataset.orderStatus;
        const status = select.value;

        if (!orderId || !ORDER_STATUSES.includes(status)) {
            return;
        }

        select.disabled = true;

        try {
            await Admin.updateOrderStatus(orderId, status);

            const row = select.closest("tr");
            const badge = row?.querySelector(".status-badge");

            if (badge) {
                badge.textContent = status.replace(/_/g, " ");
                badge.className =
                    `status-badge ${getStatusClass(status)}`;
            }

        } catch (error) {
            console.error("Order status update failed:", error);

            alert(getErrorMessage(error, "Unable to update order status."));

            await loadOrdersTable();

        } finally {
            select.disabled = false;
        }
    }

    /* =====================================
       ORDER DETAILS
    ===================================== */

    async function initializeOrderDetails() {
       const container = $("#adminOrderDetails");

        if (!container) return;

        const params = new URLSearchParams(window.location.search);
        const orderId = params.get("id");

        if (!orderId) {
            container.innerHTML = "<p>Order ID is missing.</p>";
            return;
        }

        try {
            const response = await Admin.getOrder(orderId);
            const order = response?.order || response;

            container.innerHTML = `
                <div class="order-details-card">
                    <h3>${escapeHTML(getOrderNumber(order))}</h3>

                    <p>
                        <strong>Customer:</strong>
                        ${escapeHTML(getCustomerName(order))}
                    </p>

                    <p>
                        <strong>Total:</strong>
                        ${formatCurrency(getOrderTotal(order))}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        ${escapeHTML(order.status || "Pending")}
                    </p>

                    <p>
                        <strong>Date:</strong>
                        ${formatDate(order.created_at || order.date_created)}
                    </p>
                </div>
            `;

        } catch (error) {
            console.error("Order details loading failed:", error);

            container.innerHTML = `
                <p>Unable to load order details.</p>
            `;
        }
    }

    /* =====================================
       INVENTORY PAGE
    ===================================== */

    async function loadInventory() {
        const tableBody = $("#adminInventoryTable");

        if (!tableBody) return;

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">Loading inventory...</td>
            </tr>
        `;

        try {
            const products = getList(await Admin.getProducts());

            if (!products.length) {
                tableBody.innerHTML = `
                    <tr>
                        <td colspan="5">No inventory records found.</td>
                    </tr>
                `;
                return;
            }

            tableBody.innerHTML = products.map(product => {
                const stock = Number(product.stock || 0);

                const status = stock <= 0
                    ? "Out of Stock"
                    : stock <= 5
                        ? "Low Stock"
                        : "In Stock";

                return `
                    <tr>
                        <td>${escapeHTML(product.name)}</td>
                        <td>${escapeHTML(product.category_name || "Uncategorized")}</td>
                        <td>${stock}</td>
                        <td>
                            <span class="status-badge ${getStatusClass(status)}">
                                ${status}
                            </span>
                        </td>
                        <td>
                            <a
                                href="edit-product.html?id=${encodeURIComponent(product.id)}"
                                class="btn btn-sm btn-outline-primary"
                            >
                                Update
                            </a>
                        </td>
                    </tr>
                `;
            }).join("");

        } catch (error) {
            console.error("Inventory loading failed:", error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">Unable to load inventory.</td>
                </tr>
            `;
        }
    }

    /* =====================================
       SALES REPORT
    ===================================== */

    async function loadSales() {
        const revenueElement = $("#salesTotalRevenue");
        const ordersElement = $("#salesTotalOrders");

        if (!revenueElement && !ordersElement) return;

        try {
            const response = await Admin.getDashboard();

            if (revenueElement) {
                revenueElement.textContent =
                    formatCurrency(response?.total_sales);
            }

            if (ordersElement) {
                ordersElement.textContent =
                    Number(response?.total_orders || 0)
                        .toLocaleString("en-NG");
            }

        } catch (error) {
            console.error("Sales report loading failed:", error);

            if (revenueElement) revenueElement.textContent = "—";
            if (ordersElement) ordersElement.textContent = "—";
        }
    }

    /* =====================================
       SALES CSV EXPORT
    ===================================== */

    function exportSalesCSV() {
        const rows = [
            ["Metric", "Value"],
            ["Total Sales", $("#salesTotalRevenue")?.textContent || "—"],
            ["Total Orders", $("#salesTotalOrders")?.textContent || "—"]
        ];

        const csv = rows.map(row =>
            row.map(value =>
                `"${String(value).replace(/"/g, '""')}"`
            ).join(",")
        ).join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "eagle-arena-sales-report.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    }

    /* =====================================
       CUSTOMERS PAGE
       
       GET /admin/customers/

       Response:
       count, next, previous, results

       Default page size: 10
       Maximum page size: 50
    ===================================== */

    const customerState = {
        page: 1,
        pageSize: 10,
        search: "",
        count: 0,
        totalPages: 1,
        debounceTimer: null,
        requestId: 0
    };

    function getCustomerName(customer) {
        const fullName = [
            customer?.first_name,
            customer?.last_name
        ]
            .filter(value => String(value || "").trim())
            .join(" ")
            .trim();

        return fullName || customer?.username || "Unnamed customer";
    }

    function renderCustomers(customers) {
        const tableBody = $("#adminCustomersTable");

        if (!tableBody) return;

        if (!customers.length) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        No customers found.
                    </td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = customers.map(customer => {
            const name = getCustomerName(customer);
            const isActive = customer.is_active === true;

            return `
                <tr>
                    <td>
                        <div class="customer-name">
                            <strong>${escapeHTML(name)}</strong>
                            <small>${escapeHTML(customer.username || "")}</small>
                        </div>
                    </td>

                    <td>${escapeHTML(customer.email || "—")}</td>

                    <td>
                        ${Number(customer.total_orders || 0).toLocaleString("en-NG")}
                    </td>

                    <td>${formatDate(customer.date_joined)}</td>

                    <td>
                        <span class="status-badge ${isActive ? "active" : "inactive"}">
                            ${isActive ? "Active" : "Inactive"}
                        </span>
                    </td>
                </tr>
            `;
        }).join("");
    }

    function renderCustomerCount() {
        const countElement = $("#customersCount");

        if (!countElement) return;

        const start = customerState.count === 0
            ? 0
            : ((customerState.page - 1) * customerState.pageSize) + 1;

        const end = Math.min(
            customerState.page * customerState.pageSize,
            customerState.count
        );

        countElement.textContent =
            `Showing ${start}–${end} of ${customerState.count} customers`;
    }

    function renderCustomerPagination() {
        const container = $("#customersPagination");

        if (!container) return;

        if (customerState.totalPages <= 1) {
            container.innerHTML = "";
            return;
        }

        const currentPage = customerState.page;
        const totalPages = customerState.totalPages;

        container.innerHTML = `
            <button
                type="button"
                class="btn btn-outline-primary btn-sm"
                data-customer-page="${currentPage - 1}"
                ${currentPage <= 1 ? "disabled" : ""}
            >
                Previous
            </button>

            <span class="pagination-info">
                Page ${currentPage} of ${totalPages}
            </span>

            <button
                type="button"
                class="btn btn-outline-primary btn-sm"
                data-customer-page="${currentPage + 1}"
                ${currentPage >= totalPages ? "disabled" : ""}
            >
                Next
            </button>
        `;
    }

    async function loadCustomers() {
        const tableBody = $("#adminCustomersTable");

        if (!tableBody) return;

        const requestId = ++customerState.requestId;

        tableBody.innerHTML = `
            <tr>
                <td colspan="5">Loading customers...</td>
            </tr>
        `;

        try {
            const response = await Admin.getCustomers({
                search: customerState.search,
                page: customerState.page,
                page_size: customerState.pageSize
            });

            // Ignore older responses if a newer search has started.
            if (requestId !== customerState.requestId) return;

            if (
                !response ||
                !Array.isArray(response.results) ||
                typeof response.count !== "number"
            ) {
                throw new Error(
                    "The customer API returned an invalid paginated response."
                );
            }

            customerState.count = response.count;

            customerState.totalPages = Math.max(
                1,
                Math.ceil(response.count / customerState.pageSize)
            );

            // Handle a page that no longer exists after searching.
            if (
                customerState.page > customerState.totalPages &&
                customerState.count > 0
            ) {
                customerState.page = customerState.totalPages;
                await loadCustomers();
                return;
            }

            renderCustomers(response.results);
            renderCustomerCount();
            renderCustomerPagination();

        } catch (error) {
            if (requestId !== customerState.requestId) return;

            console.error("Customers loading failed:", error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">
                        Unable to load customers.
                        Please try again later.
                    </td>
                </tr>
            `;

            const countElement = $("#customersCount");

            if (countElement) {
                countElement.textContent = "Customer records unavailable";
            }

            const pagination = $("#customersPagination");

            if (pagination) {
                pagination.innerHTML = "";
            }
        }
    }

    function initializeCustomers() {
        const searchInput = $("#customerSearch");

        if (searchInput) {
            searchInput.addEventListener("input", () => {
                clearTimeout(customerState.debounceTimer);

                customerState.debounceTimer = setTimeout(() => {
                    customerState.search = searchInput.value.trim();
                    customerState.page = 1;

                    loadCustomers();
                }, 350);
            });
        }

        const pagination = $("#customersPagination");

        if (pagination) {
            pagination.addEventListener("click", event => {
                const button = event.target.closest(
                    "[data-customer-page]"
                );

                if (!button || button.disabled) return;

                const page = Number(button.dataset.customerPage);

                if (
                    !Number.isInteger(page) ||
                    page < 1 ||
                    page > customerState.totalPages
                ) {
                    return;
                }

                customerState.page = page;
                loadCustomers();
            });
        }

        loadCustomers();
    }

    /* =====================================
       PAGE INITIALIZATION
    ===================================== */

    async function initializeAdminPage() {
        const page = document.body.dataset.adminPage;

        if (!page) return;

        try {
            switch (page) {
                case "dashboard":
                    await Promise.all([
                        loadDashboard(),
                        loadDashboardInventory()
                    ]);
                    break;

                case "products":
                    await loadProductsTable();
                    break;

                case "add-product":
                    await initializeAddProduct();
                    break;

                case "edit-product":
                    await initializeEditProduct();
                    break;

                case "orders":
                    await loadOrdersTable();
                    break;

                case "order-details":
                    await initializeOrderDetails();
                    break;

                case "inventory":
                    await loadInventory();
                    break;

                case "sales":
                    await loadSales();
                    break;

                case "customers":
                    initializeCustomers();
                    break;

                default:
                    break;
            }

        } catch (error) {
            console.error("Admin page initialization failed:", error);
        }
    }
    /* =====================================
   ADMIN MOBILE SIDEBAR
===================================== */

function initializeAdminSidebar() {
    const sidebar = document.getElementById("adminSidebar");
    const toggleButton = document.getElementById("mobileSidebarToggle");
    const backdrop = document.getElementById("adminSidebarBackdrop");

    if (!sidebar || !toggleButton || !backdrop) {
        return;
    }

    function openSidebar() {
        sidebar.classList.add("mobile-open");
        backdrop.classList.add("visible");

        toggleButton.setAttribute("aria-expanded", "true");
        toggleButton.setAttribute("aria-label", "Close navigation");
    }

    function closeSidebar() {
        sidebar.classList.remove("mobile-open");
        backdrop.classList.remove("visible");

        toggleButton.setAttribute("aria-expanded", "false");
        toggleButton.setAttribute("aria-label", "Open navigation");
    }

    toggleButton.addEventListener("click", () => {
        const isOpen = sidebar.classList.contains("mobile-open");

        if (isOpen) {
            closeSidebar();
        } else {
            openSidebar();
        }
    });

    backdrop.addEventListener("click", closeSidebar);

    sidebar.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeSidebar);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeSidebar();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900) {
            closeSidebar();
        }
    });
}

    /* =====================================
       EVENT LISTENERS
    ===================================== */

    document.addEventListener("click", handleProductDelete);

    document.addEventListener(
        "change",
        handleOrderStatusChange
    );

    document.addEventListener("click", event => {
        const exportButton = event.target.closest(
            "#exportSalesCSV"
        );

        if (exportButton) {
            exportSalesCSV();
        }
    });

    /* =====================================
       START
    ===================================== */

   document.addEventListener("DOMContentLoaded", () => {
    initializeAdminSidebar();
    initializeAdminPage();
});
    /* =====================================
       EXPOSE SHARED HELPERS
    ===================================== */

    window.AdminUI = {
        loadCategories,
        fillCategorySelect,
        formatCurrency,
        formatDate,
        escapeHTML,
        showMessage,
        clearMessage
    };

})();
