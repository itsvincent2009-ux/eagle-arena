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
       HELPERS
    ===================================== */

    const money = value => new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);

    const escapeHTML = value =>
        String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char]));

    const first = (...values) => values.find(value =>
        value !== undefined &&
        value !== null &&
        value !== ""
    );

    const getId = item =>
        first(item?.id, item?.pk, item?.uuid);

    const unwrap = response => {
        if (Array.isArray(response)) return response;
        if (Array.isArray(response?.results)) return response.results;
        if (Array.isArray(response?.data)) return response.data;
        if (Array.isArray(response?.data?.results)) {
            return response.data.results;
        }
        if (Array.isArray(response?.orders)) return response.orders;

        return [];
    };

    const dateText = value => {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? String(value)
            : date.toLocaleDateString("en-NG", {
                day: "numeric",
                month: "short",
                year: "numeric"
            });
    };

    const productName = product =>
        first(product?.name, product?.title, "Unnamed product");

    const stockValue = product =>
        Number(first(product?.stock, product?.quantity, 0)) || 0;

    const productCategory = product =>
        typeof product?.category === "object"
            ? first(
                product.category.name,
                product.category.title,
                "Uncategorised"
            )
            : first(
                product?.category_name,
                product?.category,
                "Uncategorised"
            );

    function imageURL(product) {
        const images = Array.isArray(product?.images)
            ? product.images
            : [];

        const image = first(
            images.find(item => item?.is_primary),
            images[0],
            product?.image,
            product?.image_url
        );

        if (!image) {
            return "../assets/images/product-placeholder.png";
        }

        if (typeof image === "string") {
            return image;
        }

        return first(
            image.url,
            image.image_url,
            image.image,
            "../assets/images/product-placeholder.png"
        );
    }

    const statusClass = status => {
        const value = String(status || "").toLowerCase();

        if ([
            "paid",
            "delivered",
            "completed",
            "active",
            "in_stock"
        ].includes(value)) {
            return "status-success";
        }

        if ([
            "pending",
            "processing",
            "ready_for_pickup",
            "low_stock"
        ].includes(value)) {
            return "status-warning";
        }

        if ([
            "cancelled",
            "failed",
            "out_of_stock"
        ].includes(value)) {
            return "status-danger";
        }

        return "status-neutral";
    };

    const badge = status => `
        <span class="status-badge ${statusClass(status)}">
            ${escapeHTML(
                String(status || "Unknown").replaceAll("_", " ")
            )}
        </span>
    `;

    function setFeedback(element, message, type = "") {
        if (!element) return;

        element.textContent = message || "";
        element.className = `form-feedback ${type}`.trim();
    }

    function setBusy(button, busy, busyText = "Please wait...") {
        if (!button) return;

        if (busy) {
            button.dataset.originalText = button.innerHTML;
            button.innerHTML = busyText;
            button.disabled = true;
        } else {
            button.innerHTML =
                button.dataset.originalText || button.innerHTML;

            button.disabled = false;
        }
    }


    /* =====================================
       SIDEBAR
    ===================================== */

    function initSidebar() {
        const app = $("#adminApp");
        const sidebar = $("#adminSidebar");
        const toggle = $("#sidebarToggle");
        const mobileToggle = $("#mobileSidebarToggle");
        const backdrop = $("#adminSidebarBackdrop");

        if (!app || !sidebar) return;

        const storageKey = "eagle_admin_sidebar_collapsed";

        if (
            window.innerWidth > 900 &&
            localStorage.getItem(storageKey) === "true"
        ) {
            app.classList.add("sidebar-collapsed");
            toggle?.setAttribute("aria-expanded", "false");
        }

        toggle?.addEventListener("click", () => {
            const collapsed =
                app.classList.toggle("sidebar-collapsed");

            localStorage.setItem(
                storageKey,
                String(collapsed)
            );

            toggle.setAttribute(
                "aria-expanded",
                String(!collapsed)
            );
        });

        const closeMobile = () => {
            sidebar.classList.remove("mobile-open");
            backdrop?.classList.remove("visible");

            mobileToggle?.setAttribute(
                "aria-expanded",
                "false"
            );

            document.body.classList.remove("admin-menu-open");
        };

        const openMobile = () => {
            sidebar.classList.add("mobile-open");
            backdrop?.classList.add("visible");

            mobileToggle?.setAttribute(
                "aria-expanded",
                "true"
            );

            document.body.classList.add("admin-menu-open");
        };

        mobileToggle?.addEventListener("click", () => {
            sidebar.classList.contains("mobile-open")
                ? closeMobile()
                : openMobile();
        });

        backdrop?.addEventListener("click", closeMobile);

        document.addEventListener("keydown", event => {
            if (event.key === "Escape") closeMobile();
        });

        $$(".admin-nav-link", sidebar).forEach(link => {
            link.addEventListener("click", closeMobile);
        });

        window.addEventListener("resize", () => {
            if (window.innerWidth > 900) closeMobile();
        });
    }


    /* =====================================
       SHARED ADMIN UI
    ===================================== */

    function initSharedUI() {
        const year = $("[data-current-year]");

        if (year) {
            year.textContent = new Date().getFullYear();
        }

        const user = window.Auth?.getUser?.();

        const display = $("#adminDisplayName");

        if (display) {
            display.textContent = first(
                user?.name,
                user?.username,
                user?.first_name,
                user?.email,
                "Administrator"
            );
        }

        $("#adminLogout")?.addEventListener("click", () => {
            if (window.Auth?.logout) {
                window.Auth.logout();
            } else {
                API.clearTokens();
                localStorage.removeItem("eagle_user");
                window.location.href = "login.html";
            }
        });
    }


    /* =====================================
       ADMIN LOGIN

       POST /token/
       GET  /accounts/me/
    ===================================== */

    function initLogin() {
        const form = $("#adminLoginForm");

        if (!form) return;

        const feedback = $("#adminLoginFeedback");
        const password = $("#adminPassword");

        $("#toggleAdminPassword")?.addEventListener(
            "click",
            event => {
                const button = event.currentTarget;
                const visible = password.type === "text";

                password.type = visible ? "password" : "text";

                button.setAttribute(
                    "aria-label",
                    visible ? "Show password" : "Hide password"
                );

                button.innerHTML = visible
                    ? '<i class="fa-regular fa-eye"></i>'
                    : '<i class="fa-regular fa-eye-slash"></i>';
            }
        );

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const button = $('button[type="submit"]', form);

            setFeedback(feedback, "");
            setBusy(button, true, "Signing in...");

            try {
                if (!window.Auth) {
                    throw new Error(
                        "Authentication service is unavailable."
                    );
                }

                const result = await Auth.login(
                    $("#adminEmail").value.trim(),
                    password.value
                );

                if (!result?.success) {
                    throw new Error(
                        result?.message || "Unable to sign in."
                    );
                }

                // Auth.login() initially stores only the username.
                // Fetch the real backend profile before granting access.
                const user = await Auth.getCurrentUser();

                if (user?.is_staff !== true) {
                    API.clearTokens();
                    localStorage.removeItem("eagle_user");

                    throw new Error(
                        "Access denied. This account is not an administrator."
                    );
                }

                window.location.href = "dashboard.html";

            } catch (error) {
                setFeedback(
                    feedback,
                    error.message || "Sign in failed.",
                    "error"
                );
            } finally {
                setBusy(button, false);
            }
        });
    }


    /* =====================================
       ADMIN ACCESS VERIFICATION

       GET /accounts/me/
       CHECK is_staff
    ===================================== */

    async function adminAccess() {
        if (!window.Auth || !API.isAuthenticated()) {
            window.location.href = "login.html";
            return false;
        }

        try {
            const user = await Auth.getCurrentUser();

            if (user?.is_staff !== true) {
                throw new Error(
                    "This account does not have administrator access."
                );
            }

            const display = $("#adminDisplayName");

            if (display) {
                display.textContent = first(
                    user.username,
                    user.email,
                    "Administrator"
                );
            }

            return true;

        } catch (error) {
            console.error(
                "Admin access verification failed:",
                error
            );

            API.clearTokens();
            localStorage.removeItem("eagle_user");

            window.location.href = "login.html";

            return false;
        }
    }


    /* =====================================
       CATEGORIES

       Public category listing:
       GET /categories/

       Category CRUD remains unconfirmed.
    ===================================== */

    async function loadCategories() {
        try {
            return unwrap(await API.get("/categories/"));
        } catch (error) {
            console.warn(
                "Could not load categories:",
                error.message
            );

            return [];
        }
    }

    function fillCategorySelect(
        select,
        categories,
        selected = ""
    ) {
        if (!select) return;

        const keepFirst = select.options[0]?.value === ""
            ? select.options[0].outerHTML
            : '<option value="">Select category</option>';

        select.innerHTML = keepFirst + categories.map(category => {
            const id = getId(category);
            const label = first(
                category.name,
                category.title,
                "Category"
            );

            return `
                <option value="${escapeHTML(id)}"
                    ${String(id) === String(selected) ? "selected" : ""}>
                    ${escapeHTML(label)}
                </option>
            `;
        }).join("");
    }


    /* =====================================
       DASHBOARD

       GET /admin/dashboard/
    ===================================== */

    async function loadDashboard() {
        try {
            const data = await Admin.getDashboard();

            const stats = data?.data || data || {};

            const values = {
                revenue: first(
                    stats.total_sales,
                    stats.total_revenue,
                    stats.revenue,
                    stats.sales_total
                ),

                orders: first(
                    stats.total_orders,
                    stats.orders_count
                ),

                products: first(
                    stats.total_products,
                    stats.products_count
                ),

                customers: first(
                    stats.total_customers,
                    stats.customers_count
                )
            };

            Object.entries(values).forEach(([key, value]) => {
                const element = $(`[data-stat="${key}"]`);

                if (
                    element &&
                    value !== undefined &&
                    value !== null
                ) {
                    element.textContent = key === "revenue"
                        ? money(value)
                        : Number(value).toLocaleString("en-NG");
                }
            });

            const recent = first(
                stats.recent_orders,
                stats.latest_orders
            );

            if (Array.isArray(recent)) {
                renderRecentOrders(recent);
            }

        } catch (error) {
            console.warn(
                "Dashboard data unavailable:",
                error.message
            );
        }
    }

    function renderRecentOrders(orders) {
        const host = $("#dashboardRecentOrders");

        if (!host) return;

        if (!orders.length) {
            host.innerHTML =
                '<div class="admin-empty-state">No recent orders yet.</div>';

            return;
        }

        host.innerHTML = orders.slice(0, 5).map(order => `
            <a class="compact-order"
                href="order-details.html?id=${encodeURIComponent(
                    getId(order) || ""
                )}">

                <span>
                    <strong>
                        Order #${escapeHTML(getId(order) || "—")}
                    </strong>

                    <small>
                        ${escapeHTML(first(
                            order.full_name,
                            order.customer_name,
                            order.customer?.name,
                            "Customer"
                        ))}
                    </small>
                </span>

                <span>
                    <strong>
                        ${money(first(
                            order.total_amount,
                            order.total,
                            order.total_price,
                            0
                        ))}
                    </strong>

                    <small>
                        ${escapeHTML(first(order.status, "Pending"))}
                    </small>
                </span>
            </a>
        `).join("");
    }


    /* =====================================
       PRODUCTS
    ===================================== */

    let allProducts = [];

    async function loadProducts() {
        const body = $("#adminProductsTable");

        if (!body) return;

        body.innerHTML = `
            <tr>
                <td colspan="6" class="table-empty">
                    Loading products...
                </td>
            </tr>
        `;

        try {
            allProducts = unwrap(await Admin.getProducts());

            const categories = await loadCategories();

            fillCategorySelect(
                $("#productCategoryFilter"),
                categories
            );

            renderProducts();

        } catch (error) {
            body.innerHTML = `
                <tr>
                    <td colspan="6" class="table-empty">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
        }
    }

    function renderProducts() {
        const body = $("#adminProductsTable");

        if (!body) return;

        const query = (
            $("#productSearch")?.value || ""
        ).trim().toLowerCase();

        const category =
            $("#productCategoryFilter")?.value || "";

        const stockFilter =
            $("#productStockFilter")?.value || "";

        const rows = allProducts.filter(product => {
            const text = `
                ${productName(product)}
                ${product.brand || ""}
                ${productCategory(product)}
            `.toLowerCase();

            const stock = stockValue(product);

            const categoryId =
                typeof product.category === "object"
                    ? getId(product.category)
                    : product.category;

            return (
                (!query || text.includes(query)) &&

                (
                    !category ||
                    String(categoryId) === category ||
                    productCategory(product) === category
                ) &&

                (
                    !stockFilter ||
                    (
                        stockFilter === "in"
                            ? stock > 5
                            : stockFilter === "low"
                                ? stock > 0 && stock <= 5
                                : stock <= 0
                    )
                )
            );
        });

        const count = $("#productsCount");

        if (count) {
            count.textContent =
                `${rows.length} product${rows.length === 1 ? "" : "s"}`;
        }

        if (!rows.length) {
            body.innerHTML = `
                <tr>
                    <td colspan="6" class="table-empty">
                        No products match this search.
                    </td>
                </tr>
            `;

            return;
        }

        body.innerHTML = rows.map(product => {
            const id = getId(product);
            const stock = stockValue(product);

            const status = stock <= 0
                ? "Out of stock"
                : stock <= 5
                    ? "Low stock"
                    : "In stock";

            return `
                <tr>
                    <td>
                        <div class="product-cell">
                            <img
                                src="${escapeHTML(imageURL(product))}"
                                alt="${escapeHTML(productName(product))}"
                                onerror="this.style.visibility='hidden'">

                            <span>
                                <strong>
                                    ${escapeHTML(productName(product))}
                                </strong>

                                <small>
                                    ${escapeHTML(first(product.brand, "—"))}
                                </small>
                            </span>
                        </div>
                    </td>

                    <td>${escapeHTML(productCategory(product))}</td>

                    <td>${money(product.price)}</td>

                    <td>${stock.toLocaleString("en-NG")}</td>

                    <td>${badge(status)}</td>

                    <td>
                        <a class="table-action"
                            href="edit-product.html?id=${encodeURIComponent(id)}"
                            aria-label="Edit product">
                            <i class="fa-solid fa-pen"></i>
                        </a>

                        <button
                            class="table-action danger"
                            type="button"
                            data-delete-product="${escapeHTML(id)}"
                            aria-label="Delete product">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join("");
    }


    /* =====================================
       ADD PRODUCT

       POST /admin/products/

       Image upload:
       POST /admin/products/<id>/images/
    ===================================== */

    async function initAddProduct() {
        const form = $("#addProductForm");

        if (!form) return;

        const categories = await loadCategories();

        fillCategorySelect(
            $("#productCategory"),
            categories
        );

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const feedback = $("#productFormFeedback");
            const button = $('button[type="submit"]', form);

            const payload = {
                name: $("#productName").value.trim(),
                brand: $("#productBrand").value.trim(),
                category: Number($("#productCategory").value),
                price: Number($("#productPrice").value),
                stock: Number($("#productStock").value),
                description: $("#productDescription").value.trim(),
                is_available: true
            };

            if (!payload.category) {
                setFeedback(
                    feedback,
                    "Select a product category.",
                    "error"
                );

                return;
            }

            if (
                !payload.name ||
                !Number.isFinite(payload.price) ||
                payload.price < 0 ||
                !Number.isInteger(payload.stock) ||
                payload.stock < 0
            ) {
                setFeedback(
                    feedback,
                    "Enter valid product information.",
                    "error"
                );

                return;
            }

            setBusy(button, true, "Saving product...");

            try {
                const created = await Admin.addProduct(payload);

                const product = created?.data || created;
                const id = getId(product);

                if (!id) {
                    throw new Error(
                        "Product was created, but the server did not return its ID."
                    );
                }

                const files = $("#productImages")?.files || [];

                for (let index = 0; index < files.length; index++) {
                    const file = files[index];

                    const formData = new FormData();

                    formData.append("image", file);
                    formData.append(
                        "is_primary",
                        index === 0 ? "true" : "false"
                    );

                    await Admin.uploadProductImage(id, formData);
                }

                setFeedback(
                    feedback,
                    files.length
                        ? "Product and images saved successfully."
                        : "Product saved successfully.",
                    "success"
                );

                form.reset();

            } catch (error) {
                setFeedback(
                    feedback,
                    error.message || "Could not save product.",
                    "error"
                );
            } finally {
                setBusy(button, false);
            }
        });
    }


    /* =====================================
       EDIT PRODUCT

       GET    /admin/products/<id>/
       PATCH  /admin/products/<id>/
    ===================================== */

    async function initEditProduct() {
        const form = $("#editProductForm");

        if (!form) return;

        const id = new URLSearchParams(location.search).get("id");
        const feedback = $("#editProductFeedback");

        if (!id) {
            setFeedback(
                feedback,
                "No product ID was provided.",
                "error"
            );

            return;
        }

        const categories = await loadCategories();

        fillCategorySelect(
            $("#editProductCategory"),
            categories
        );

        let product;

        try {
            product = await Admin.getProduct(id);

            product = product?.data || product;

            $("#editProductId").value = id;
            $("#editProductName").value = product.name || "";
            $("#editProductBrand").value = product.brand || "";
            $("#editProductPrice").value = product.price ?? "";
            $("#editProductStock").value = stockValue(product);

            $("#editProductDescription").value =
                product.description || "";

            const categoryId =
                typeof product.category === "object"
                    ? getId(product.category)
                    : product.category;

            $("#editProductCategory").value = categoryId || "";

        } catch (error) {
            setFeedback(
                feedback,
                error.message || "Could not load product.",
                "error"
            );

            return;
        }

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const button = $('button[type="submit"]', form);

            const payload = {
                name: $("#editProductName").value.trim(),
                brand: $("#editProductBrand").value.trim(),
                category: Number($("#editProductCategory").value),
                price: Number($("#editProductPrice").value),
                stock: Number($("#editProductStock").value),
                description: $("#editProductDescription").value.trim(),
                is_available: product.is_available !== false
            };

            if (
                !payload.category ||
                !payload.name ||
                !Number.isFinite(payload.price) ||
                payload.price < 0 ||
                !Number.isInteger(payload.stock) ||
                payload.stock < 0
            ) {
                setFeedback(
                    feedback,
                    "Enter valid product information.",
                    "error"
                );

                return;
            }

            setBusy(button, true, "Saving...");

            try {
                await Admin.updateProduct(id, payload);

                setFeedback(
                    feedback,
                    "Product updated successfully.",
                    "success"
                );

            } catch (error) {
                setFeedback(
                    feedback,
                    error.message || "Could not update product.",
                    "error"
                );
            } finally {
                setBusy(button, false);
            }
        });
    }


    /* =====================================
       CATEGORIES TABLE

       Category management API unconfirmed.
    ===================================== */

    async function loadCategoriesTable() {
        const body = $("#adminCategoriesTable");

        if (!body) return;

        try {
            const list = unwrap(await Admin.getCategories());

            body.innerHTML = list.length
                ? list.map(category => `
                    <tr>
                        <td>
                            <strong>
                                ${escapeHTML(first(
                                    category.name,
                                    category.title,
                                    "Category"
                                ))}
                            </strong>
                        </td>

                        <td>
                            ${escapeHTML(first(
                                category.description,
                                "—"
                            ))}
                        </td>

                        <td>
                            ${escapeHTML(first(
                                category.products_count,
                                category.product_count,
                                "—"
                            ))}
                        </td>

                        <td>
                            <button
                                class="table-action"
                                type="button"
                                data-edit-category="${escapeHTML(
                                    getId(category)
                                )}"
                                aria-label="Edit category">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                        </td>
                    </tr>
                `).join("")
                : `
                    <tr>
                        <td colspan="4" class="table-empty">
                            No categories found.
                        </td>
                    </tr>
                `;

            window._adminCategories = list;

        } catch (error) {
            body.innerHTML = `
                <tr>
                    <td colspan="4" class="table-empty">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
        }
    }


    /* =====================================
       ADD CATEGORY
    ===================================== */

    function initCategoryForm() {
        const panel = $("#categoryFormPanel");
        const form = $("#categoryForm");

        $("#showCategoryForm")?.addEventListener("click", () => {
            if (panel) panel.hidden = false;
            $("#categoryName")?.focus();
        });

        $("#cancelCategoryForm")?.addEventListener("click", () => {
            if (panel) panel.hidden = true;
            form?.reset();
        });

        form?.addEventListener("submit", async event => {
            event.preventDefault();

            const button = $('button[type="submit"]', form);
            const feedback = $("#categoryFeedback");

            setBusy(button, true, "Saving...");

            try {
                await Admin.addCategory({
                    name: $("#categoryName").value.trim(),
                    description: $("#categoryDescription").value.trim()
                });

                form.reset();

                if (panel) panel.hidden = true;

                await loadCategoriesTable();

            } catch (error) {
                setFeedback(
                    feedback,
                    error.message || "Could not save category.",
                    "error"
                );
            } finally {
                setBusy(button, false);
            }
        });
    }


    /* =====================================
       CUSTOMERS

       Admin customer endpoint unconfirmed.
    ===================================== */

    async function loadCustomers() {
        const body = $("#adminCustomersTable");

        if (!body) return;

        try {
            const list = unwrap(await Admin.getCustomers());

            const render = () => {
                const query = (
                    $("#customerSearch")?.value || ""
                ).toLowerCase();

                const rows = list.filter(customer =>
                    `${customer.name || ""} ${customer.email || ""}`
                        .toLowerCase()
                        .includes(query)
                );

                const count = $("#customersCount");

                if (count) {
                    count.textContent =
                        `${rows.length} customer${rows.length === 1 ? "" : "s"}`;
                }

                body.innerHTML = rows.length
                    ? rows.map(customer => `
                        <tr>
                            <td>
                                <strong>
                                    ${escapeHTML(first(
                                        customer.name,
                                        `${customer.first_name || ""} ${customer.last_name || ""}`.trim(),
                                        "Customer"
                                    ))}
                                </strong>
                            </td>

                            <td>
                                ${escapeHTML(first(customer.email, "—"))}
                            </td>

                            <td>
                                ${escapeHTML(first(
                                    customer.orders_count,
                                    customer.total_orders,
                                    "—"
                                ))}
                            </td>

                            <td>
                                ${dateText(first(
                                    customer.date_joined,
                                    customer.created_at
                                ))}
                            </td>

                            <td>
                                ${badge(
                                    customer.is_active === false
                                        ? "Inactive"
                                        : "Active"
                                )}
                            </td>
                        </tr>
                    `).join("")
                    : `
                        <tr>
                            <td colspan="5" class="table-empty">
                                No customers found.
                            </td>
                        </tr>
                    `;
            };

            $("#customerSearch")?.addEventListener("input", render);

            render();

        } catch (error) {
            body.innerHTML = `
                <tr>
                    <td colspan="5" class="table-empty">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
        }
    }


    /* =====================================
       ORDERS

       GET   /orders/admin/
       PATCH /orders/admin/<id>/
    ===================================== */

    let ordersCache = [];

    function orderCustomer(order) {
        return first(
            order.full_name,
            order.customer_name,
            order.customer?.name,
            order.customer?.username,
            order.customer?.email,
            "Customer"
        );
    }

    function orderTotal(order) {
        return first(
            order.total_amount,
            order.total,
            order.total_price,
            order.amount,
            0
        );
    }

    function orderDate(order) {
        return first(
            order.created_at,
            order.created,
            order.date
        );
    }

    async function loadOrders() {
        const body = $("#adminOrdersTable");

        if (!body) return;

        body.innerHTML = `
            <tr>
                <td colspan="7" class="table-empty">
                    <i class="fa-solid fa-spinner fa-spin"></i>
                    Loading orders...
                </td>
            </tr>
        `;

        try {
            ordersCache = unwrap(await Admin.getOrders());

            renderOrders();

        } catch (error) {
            console.error("Admin orders error:", error);

            body.innerHTML = `
                <tr>
                    <td colspan="7" class="table-empty">
                        ${escapeHTML(
                            error.message || "Unable to load orders."
                        )}
                    </td>
                </tr>
            `;
        }
    }

    function renderOrders() {
        const body = $("#adminOrdersTable");

        if (!body) return;

        const query = (
            $("#orderSearch")?.value || ""
        ).trim().toLowerCase();

        const status = (
            $("#orderStatusFilter")?.value || ""
        ).toLowerCase();

        const rows = ordersCache.filter(order => {
            const text = `
                ${getId(order) || ""}
                ${order.order_number || ""}
                ${orderCustomer(order)}
                ${order.phone || ""}
            `.toLowerCase();

            return (
                (!query || text.includes(query)) &&
                (
                    !status ||
                    String(order.status || "").toLowerCase() === status
                )
            );
        });

        const count = $("#ordersCount");

        if (count) {
            count.textContent =
                `${rows.length} order${rows.length === 1 ? "" : "s"}`;
        }

        if (!rows.length) {
            body.innerHTML = `
                <tr>
                    <td colspan="7" class="table-empty">
                        No orders match your search.
                    </td>
                </tr>
            `;

            return;
        }

        body.innerHTML = rows.map(order => {
            const id = getId(order);

            return `
                <tr>
                    <td>
                        <strong>
                            #${escapeHTML(first(
                                order.order_number,
                                id,
                                "—"
                            ))}
                        </strong>
                    </td>

                    <td>
                        <strong>
                            ${escapeHTML(orderCustomer(order))}
                        </strong>

                        ${order.phone
                            ? `<small>${escapeHTML(order.phone)}</small>`
                            : ""
                        }
                    </td>

                    <td>${dateText(orderDate(order))}</td>

                    <td>${money(orderTotal(order))}</td>

                    <td>${badge("Pay on Delivery")}</td>

                    <td>${badge(order.status)}</td>

                    <td>
                        <a class="table-action"
                            href="order-details.html?id=${encodeURIComponent(id)}"
                            aria-label="View order">
                            <i class="fa-solid fa-arrow-up-right-from-square"></i>
                        </a>
                    </td>
                </tr>
            `;
        }).join("");
    }


    /* =====================================
       ORDER DETAILS

       Uses the confirmed admin orders list.
       No separate detail endpoint assumed.
    ===================================== */

    async function loadOrderDetails() {
        const host = $("#adminOrderDetails");

        if (!host) return;

        const id = new URLSearchParams(location.search).get("id");

        if (!id) {
            host.textContent = "No order ID was provided.";
            return;
        }

        try {
            let order = ordersCache.find(
                item => String(getId(item)) === String(id)
            );

            if (!order) {
                const response = await Admin.getOrders();

                order = unwrap(response).find(
                    item => String(getId(item)) === String(id)
                );
            }

            if (!order) {
                throw new Error("Order not found.");
            }

            const items = first(
                order.items,
                order.order_items,
                []
            );

            host.innerHTML = `
                <section class="admin-panel">

                    <div class="panel-heading">
                        <div>
                            <span class="eyebrow">ORDER</span>
                            <h3>Order #${escapeHTML(id)}</h3>
                        </div>

                        ${badge(order.status)}
                    </div>

                    <div class="inventory-summary">

                        <div class="summary-line">
                            <span>Customer</span>
                            <strong>
                                ${escapeHTML(orderCustomer(order))}
                            </strong>
                        </div>

                        <div class="summary-line">
                            <span>Phone</span>
                            <strong>
                                ${escapeHTML(first(order.phone, "—"))}
                            </strong>
                        </div>

                        <div class="summary-line">
                            <span>Delivery address</span>
                            <strong>
                                ${escapeHTML(first(order.address, "—"))}
                            </strong>
                        </div>

                        <div class="summary-line">
                            <span>Order date</span>
                            <strong>${dateText(orderDate(order))}</strong>
                        </div>

                        <div class="summary-line">
                            <span>Payment method</span>
                            <strong>Pay on Delivery</strong>
                        </div>

                        <div class="summary-line">
                            <span>Total</span>
                            <strong>${money(orderTotal(order))}</strong>
                        </div>

                    </div>

                    <h3 style="margin:25px 0 12px;color:#071a36;font:800 14px Manrope">
                        Order Items
                    </h3>

                    <div class="admin-table-wrap">
                        <table class="admin-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>Quantity</th>
                                    <th>Price</th>
                                </tr>
                            </thead>

                            <tbody>
                                ${
                                    Array.isArray(items) && items.length
                                        ? items.map(item => `
                                            <tr>
                                                <td>
                                                    ${escapeHTML(first(
                                                        item.product_name,
                                                        item.product?.name,
                                                        item.name,
                                                        "Product"
                                                    ))}
                                                </td>

                                                <td>
                                                    ${escapeHTML(first(
                                                        item.quantity,
                                                        1
                                                    ))}
                                                </td>

                                                <td>
                                                    ${money(first(
                                                        item.price,
                                                        item.unit_price,
                                                        0
                                                    ))}
                                                </td>
                                            </tr>
                                        `).join("")
                                        : `
                                            <tr>
                                                <td colspan="3" class="table-empty">
                                                    No item details were provided.
                                                </td>
                                            </tr>
                                        `
                                }
                            </tbody>
                        </table>
                    </div>

                    <div class="form-actions">

                        <label style="margin-right:auto;display:flex;align-items:center;gap:9px;color:#536177;font-size:12px">
                            Update status

                            <select id="orderStatusUpdate">
                                ${ORDER_STATUSES.map(status => `
                                    <option value="${status}">
                                        ${status.replaceAll("_", " ").replace(/\b\w/g, char => char.toUpperCase())}
                                    </option>
                                `).join("")}
                            </select>
                        </label>

                        <button
                            class="admin-button admin-button-primary"
                            id="saveOrderStatus"
                            type="button">
                            Update order
                        </button>

                    </div>

                    <p
                        id="orderStatusFeedback"
                        class="form-feedback"
                        role="status">
                    </p>

                </section>
            `;

            $("#orderStatusUpdate").value =
                ORDER_STATUSES.includes(
                    String(order.status).toLowerCase()
                )
                    ? String(order.status).toLowerCase()
                    : "pending";

            $("#saveOrderStatus").addEventListener(
                "click",
                async event => {
                    const button = event.currentTarget;
                    const newStatus = $("#orderStatusUpdate").value;

                    if (!ORDER_STATUSES.includes(newStatus)) {
                        setFeedback(
                            $("#orderStatusFeedback"),
                            "Select a valid order status.",
                            "error"
                        );

                        return;
                    }

                    setBusy(button, true, "Updating...");

                    try {
                        const updated =
                            await Admin.updateOrderStatus(id, newStatus);

                        order.status = updated?.status || newStatus;

                        const cached = ordersCache.find(
                            item => String(getId(item)) === String(id)
                        );

                        if (cached) {
                            cached.status = order.status;
                        }

                        setFeedback(
                            $("#orderStatusFeedback"),
                            "Order status updated successfully.",
                            "success"
                        );

                    } catch (error) {
                        setFeedback(
                            $("#orderStatusFeedback"),
                            error.message || "Could not update order.",
                            "error"
                        );
                    } finally {
                        setBusy(button, false);
                    }
                }
            );

        } catch (error) {
            host.innerHTML = `
                <section class="admin-panel">
                    <div class="admin-empty-state">
                        ${escapeHTML(error.message)}
                    </div>
                </section>
            `;
        }
    }


    /* =====================================
       INVENTORY

       Uses confirmed admin product listing.
    ===================================== */

    async function loadInventory() {
        const body = $("#adminInventoryTable");

        if (!body) return;

        try {
            const products = unwrap(await Admin.getProducts());

            const total = products.reduce(
                (sum, product) => sum + stockValue(product),
                0
            );

            const low = products.filter(
                product =>
                    stockValue(product) > 0 &&
                    stockValue(product) <= 5
            ).length;

            const out = products.filter(
                product => stockValue(product) <= 0
            ).length;

            [
                ["total", total],
                ["available", products.length - low - out],
                ["low", low],
                ["out", out]
            ].forEach(([key, value]) => {
                const element =
                    $(`[data-inventory-stat="${key}"]`);

                if (element) {
                    element.textContent =
                        Number(value).toLocaleString("en-NG");
                }
            });

            const render = () => {
                const query = (
                    $("#inventorySearch")?.value || ""
                ).toLowerCase();

                const filter =
                    $("#inventoryStatusFilter")?.value || "";

                const rows = products.filter(product => {
                    const stock = stockValue(product);

                    const status = stock <= 0
                        ? "out"
                        : stock <= 5
                            ? "low"
                            : "in";

                    return (
                        `${productName(product)} ${getId(product)}`
                            .toLowerCase()
                            .includes(query) &&
                        (!filter || status === filter)
                    );
                });

                body.innerHTML = rows.length
                    ? rows.map(product => {
                        const stock = stockValue(product);

                        const status = stock <= 0
                            ? "Out of stock"
                            : stock <= 5
                                ? "Low stock"
                                : "In stock";

                        return `
                            <tr>
                                <td>
                                    <strong>
                                        ${escapeHTML(productName(product))}
                                    </strong>
                                </td>

                                <td>
                                    ${escapeHTML(getId(product) || "—")}
                                </td>

                                <td>${stock}</td>

                                <td>${badge(status)}</td>

                                <td>
                                    <a class="table-action"
                                        href="edit-product.html?id=${encodeURIComponent(
                                            getId(product)
                                        )}">
                                        <i class="fa-solid fa-pen"></i>
                                    </a>
                                </td>
                            </tr>
                        `;
                    }).join("")
                    : `
                        <tr>
                            <td colspan="5" class="table-empty">
                                No inventory items found.
                            </td>
                        </tr>
                    `;
            };

            $("#inventorySearch")?.addEventListener("input", render);

            $("#inventoryStatusFilter")?.addEventListener(
                "change",
                render
            );

            render();

        } catch (error) {
            body.innerHTML = `
                <tr>
                    <td colspan="5" class="table-empty">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
        }
    }


    /* =====================================
       SALES

       Dashboard provides total_sales and
       total_orders only.
    ===================================== */

    async function loadSales() {
        if (!$("#salesChart")) return;

        try {
            const data = await Admin.getDashboard();

            const stats = data?.data || data || {};

            const values = [
                [
                    "gross",
                    first(
                        stats.total_sales,
                        stats.total_revenue,
                        stats.revenue,
                        stats.sales_total
                    )
                ],
                [
                    "orders",
                    stats.total_orders
                ]
            ];

            values.forEach(([key, value]) => {
                const element = $(`[data-sales="${key}"]`);

                if (
                    element &&
                    value !== undefined &&
                    value !== null
                ) {
                    element.textContent =
                        key === "gross"
                            ? money(value)
                            : Number(value).toLocaleString("en-NG");
                }
            });

        } catch (error) {
            console.warn(
                "Sales summary unavailable:",
                error.message
            );
        }

        $("#exportSales")?.addEventListener("click", () => {
            const rows = [
                ["Metric", "Value"],
                ...$$("[data-sales]").map(element => [
                    element.dataset.sales,
                    element.textContent
                ])
            ];

            const csv = rows.map(row =>
                row.map(value =>
                    `"${String(value).replaceAll('"', '""')}"`
                ).join(",")
            ).join("\n");

            const url = URL.createObjectURL(
                new Blob(
                    [csv],
                    { type: "text/csv;charset=utf-8;" }
                )
            );

            const link = document.createElement("a");

            link.href = url;
            link.download = "eagle-arena-sales-summary.csv";
            link.click();

            URL.revokeObjectURL(url);
        });
    }


    /* =====================================
       PAGE EVENTS
    ===================================== */

    function initPageEvents() {
        $("#productSearch")?.addEventListener(
            "input",
            renderProducts
        );

        $("#productCategoryFilter")?.addEventListener(
            "change",
            renderProducts
        );

        $("#productStockFilter")?.addEventListener(
            "change",
            renderProducts
        );

        $("#orderSearch")?.addEventListener(
            "input",
            renderOrders
        );

        $("#orderStatusFilter")?.addEventListener(
            "change",
            renderOrders
        );


        /* DELETE PRODUCT */

        $("#adminProductsTable")?.addEventListener(
            "click",
            async event => {
                const button = event.target.closest(
                    "[data-delete-product]"
                );

                if (!button) return;

                const id = button.dataset.deleteProduct;

                if (!window.confirm(
                    "Delete this product? This action cannot be undone."
                )) {
                    return;
                }

                button.disabled = true;

                try {
                    await Admin.deleteProduct(id);

                    allProducts = allProducts.filter(
                        product =>
                            String(getId(product)) !== String(id)
                    );

                    renderProducts();

                } catch (error) {
                    window.alert(
                        error.message || "Could not delete product."
                    );

                    button.disabled = false;
                }
            }
        );


        /* EDIT CATEGORY */

        $("#adminCategoriesTable")?.addEventListener(
            "click",
            async event => {
                const button = event.target.closest(
                    "[data-edit-category]"
                );

                if (!button) return;

                const category = (
                    window._adminCategories || []
                ).find(
                    item =>
                        String(getId(item)) ===
                        String(button.dataset.editCategory)
                );

                if (!category) return;

                const name = window.prompt(
                    "Category name:",
                    category.name || ""
                );

                if (name === null || !name.trim()) return;

                const description = window.prompt(
                    "Category description:",
                    category.description || ""
                );

                if (description === null) return;

                try {
                    await Admin.updateCategory(
                        getId(category),
                        {
                            name: name.trim(),
                            description: description.trim()
                        }
                    );

                    await loadCategoriesTable();

                } catch (error) {
                    window.alert(
                        error.message || "Could not update category."
                    );
                }
            }
        );
    }


    /* =====================================
       INITIALIZE ADMIN PAGES
    ===================================== */

    document.addEventListener(
        "DOMContentLoaded",
        async () => {
            initSidebar();
            initSharedUI();
            initLogin();

            // The login page does not need admin-page access checks.
            if ($("#adminLoginForm")) return;

            if (!await adminAccess()) return;

            initPageEvents();

            const page = document.body.dataset.adminPage;

            if (page === "dashboard") {
                await loadDashboard();
            }

            if (page === "products") {
                await loadProducts();
            }

            if (page === "categories") {
                initCategoryForm();
                await loadCategoriesTable();
            }

            if (page === "customers") {
                await loadCustomers();
            }

            if (page === "orders") {
                await loadOrders();
            }

            if (page === "order-details") {
                await loadOrderDetails();
            }

            if (page === "inventory") {
                await loadInventory();
            }

            if (page === "sales") {
                await loadSales();
            }

            if (page === "add-product") {
                await initAddProduct();
            }

            if (page === "edit-product") {
                await initEditProduct();
            }
        }
    );

})();
