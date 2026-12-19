/* =========================================
   EAGLE ARENA — ADMIN UI
   Uses the existing Admin, Auth and API services.
========================================= */

(() => {
    "use strict";

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

    const money = value => new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 2
    }).format(Number(value) || 0);

    const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));

    const unwrap = response => {
        if (Array.isArray(response)) return response;
        if (response && Array.isArray(response.results)) return response.results;
        if (response && Array.isArray(response.data)) return response.data;
        if (response && response.data && Array.isArray(response.data.results)) return response.data.results;
        return [];
    };

    const first = (...values) => values.find(value =>
        value !== undefined && value !== null && value !== ""
    );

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

    const statusClass = status => {
        const s = String(status || "").toLowerCase();

        if (["paid", "delivered", "completed", "active", "in_stock"].includes(s)) {
            return "status-success";
        }

        if (["pending", "processing", "low_stock", "low"].includes(s)) {
            return "status-warning";
        }

        if (["cancelled", "failed", "out_of_stock", "out"].includes(s)) {
            return "status-danger";
        }

        return "status-neutral";
    };

    const badge = status =>
        `<span class="status-badge ${statusClass(status)}">${escapeHTML(
            String(status || "Unknown").replaceAll("_", " ")
        )}</span>`;

    const imageURL = product => {
        const image = first(
            product?.images?.[0],
            product?.image,
            product?.image_url
        );

        if (!image) return "../assets/images/product-placeholder.png";
        if (typeof image === "string") return image;

        return first(
            image.url,
            image.image_url,
            image.image,
            "../assets/images/product-placeholder.png"
        );
    };

    const setFeedback = (element, message, type = "") => {
        if (!element) return;

        element.textContent = message || "";
        element.className = `form-feedback ${type}`.trim();
    };

    const setBusy = (button, busy, busyText = "Please wait...") => {
        if (!button) return;

        if (busy) {
            button.dataset.originalText = button.innerHTML;
            button.innerHTML = busyText;
            button.disabled = true;
        } else {
            button.innerHTML = button.dataset.originalText || button.innerHTML;
            button.disabled = false;
        }
    };

    const getId = item => first(item?.id, item?.pk, item?.uuid);
    const productName = p => first(p?.name, p?.title, "Unnamed product");
    const stockValue = p => Number(first(p?.stock, p?.quantity, 0)) || 0;

    const productCategory = p =>
        typeof p?.category === "object"
            ? first(p.category.name, p.category.title, "Uncategorised")
            : first(p?.category_name, p?.category, "Uncategorised");


    /* =========================================
       SIDEBAR
    ========================================= */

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
            const collapsed = app.classList.toggle("sidebar-collapsed");

            localStorage.setItem(storageKey, String(collapsed));

            toggle.setAttribute("aria-expanded", String(!collapsed));
            toggle.setAttribute(
                "aria-label",
                collapsed ? "Expand sidebar" : "Collapse sidebar"
            );
        });

        const closeMobile = () => {
            sidebar.classList.remove("mobile-open");
            backdrop?.classList.remove("visible");
            mobileToggle?.setAttribute("aria-expanded", "false");
            document.body.classList.remove("admin-menu-open");
        };

        const openMobile = () => {
            sidebar.classList.add("mobile-open");
            backdrop?.classList.add("visible");
            mobileToggle?.setAttribute("aria-expanded", "true");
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


    /* =========================================
       SHARED ADMIN UI
    ========================================= */

    function initSharedUI() {
        const year = $("[data-current-year]");

        if (year) {
            year.textContent = new Date().getFullYear();
        }

        const user = window.Auth?.getUser?.();

        const name = first(
            user?.name,
            user?.first_name,
            user?.email,
            "Administrator"
        );

        const display = $("#adminDisplayName");

        if (display) {
            display.textContent = name;
        }

        const logout = $("#adminLogout");

        logout?.addEventListener("click", () => {
            if (window.Auth?.logout) {
                window.Auth.logout();
            } else {
                window.API?.clearTokens?.();
                localStorage.removeItem("eagle_user");
                window.location.href = "login.html";
            }
        });
    }


    /* =========================================
       ADMIN LOGIN
    ========================================= */

    function initLogin() {
        const form = $("#adminLoginForm");

        if (!form) return;

        const feedback = $("#adminLoginFeedback");
        const password = $("#adminPassword");

        $("#toggleAdminPassword")?.addEventListener("click", event => {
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
        });

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const button = $('button[type="submit"]', form);

            setFeedback(feedback, "");
            setBusy(button, true, "Signing in...");

            try {
                if (!window.Auth) {
                    throw new Error("Authentication service is not available.");
                }

                const result = await Auth.login(
                    $("#adminEmail").value.trim(),
                    password.value
                );

                if (!result.success) {
                    throw new Error(
                        result.message || "Unable to sign in."
                    );
                }

                // Retrieve the authenticated user's actual profile.
                const user = await Auth.getCurrentUser();

                // Only staff accounts can access the admin dashboard.
                if (user.is_staff !== true) {
                    API.clearTokens();
                    localStorage.removeItem("eagle_user");

                    throw new Error(
                        "This account does not have administrator access."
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


    /* =========================================
       VERIFY ADMIN ACCESS
    ========================================= */

    async function adminAccess() {
        if (!window.Admin || !window.Auth) return false;

        if (!Auth.isLoggedIn()) {
            window.location.href = "login.html";
            return false;
        }

        try {
            // Verify permissions using the backend,
            // not only cached browser data.
            const user = await Auth.getCurrentUser();

            if (user.is_staff !== true) {
                window.location.href = "../customer/index.html";
                return false;
            }

            const display = $("#adminDisplayName");

            if (display) {
                display.textContent = first(
                    user.name,
                    user.username,
                    user.first_name,
                    user.email,
                    "Administrator"
                );
            }

            return true;

        } catch (error) {
            console.error("Admin authentication failed:", error);

            window.location.href = "login.html";
            return false;
        }
    }


    /* =========================================
       CATEGORIES SERVICE
    ========================================= */

    async function loadCategories() {
        try {
            return unwrap(await Admin.getCategories());
        } catch (error) {
            console.warn("Could not load categories:", error.message);
            return [];
        }
    }

    function fillCategorySelect(select, categories, selected = "") {
        if (!select) return;

        const keepFirst = select.options[0]?.value === ""
            ? select.options[0].outerHTML
            : '<option value="">Select category</option>';

        select.innerHTML = keepFirst + categories.map(c => {
            const id = getId(c);
            const label = first(c.name, c.title, "Category");

            return `
                <option value="${escapeHTML(id)}"
                    ${String(id) === String(selected) ? "selected" : ""}>
                    ${escapeHTML(label)}
                </option>
            `;
        }).join("");
    }


    /* =========================================
       DASHBOARD
    ========================================= */

    async function loadDashboard() {
        try {
            const data = await Admin.getDashboard();

            const stats = data?.data || data?.results || data || {};

            const values = {
                revenue: first(
                    stats.total_revenue,
                    stats.revenue,
                    stats.sales_total
                ),

                orders: first(
                    stats.total_orders,
                    stats.orders_count,
                    stats.orders
                ),

                products: first(
                    stats.total_products,
                    stats.products_count,
                    stats.products
                ),

                customers: first(
                    stats.total_customers,
                    stats.customers_count,
                    stats.customers
                )
            };

            Object.entries(values).forEach(([key, value]) => {
                const el = $(`[data-stat="${key}"]`);

                if (
                    el &&
                    (typeof value === "number" || typeof value === "string")
                ) {
                    el.textContent = key === "revenue"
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

            const inventory = stats.inventory || stats.stock_summary || {};

            [
                [
                    "in-stock",
                    first(inventory.in_stock, inventory.available)
                ],
                ["low-stock", inventory.low_stock],
                ["out-of-stock", inventory.out_of_stock]
            ].forEach(([key, value]) => {
                const el = $(`[data-inventory="${key}"]`);

                if (el && value !== undefined) {
                    el.textContent = Number(value).toLocaleString("en-NG");
                }
            });

        } catch (error) {
            console.warn(
                "Dashboard data is not available:",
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
                href="order-details.html?id=${encodeURIComponent(getId(order) || "")}">

                <span>
                    <strong>
                        Order #${escapeHTML(first(order.order_number, getId(order), "—"))}
                    </strong>

                    <small>
                        ${escapeHTML(first(
                            order.customer_name,
                            order.customer?.name,
                            order.customer?.email,
                            "Customer"
                        ))}
                    </small>
                </span>

                <span>
                    <strong>
                        ${money(first(
                            order.total,
                            order.total_price,
                            order.amount,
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


    /* =========================================
       PRODUCTS
    ========================================= */

    let allProducts = [];

    async function loadProducts() {
        const body = $("#adminProductsTable");

        if (!body) return;

        body.innerHTML =
            '<tr><td colspan="6" class="table-empty">Loading products...</td></tr>';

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

        const query = ($("#productSearch")?.value || "")
            .trim()
            .toLowerCase();

        const category = $("#productCategoryFilter")?.value || "";
        const stockFilter = $("#productStockFilter")?.value || "";

        const rows = allProducts.filter(p => {
            const text = `
                ${productName(p)}
                ${p.brand || ""}
                ${productCategory(p)}
            `.toLowerCase();

            const stock = stockValue(p);

            const categoryId = typeof p.category === "object"
                ? getId(p.category)
                : p.category;

            return (
                (!query || text.includes(query)) &&
                (
                    !category ||
                    String(categoryId) === category ||
                    productCategory(p) === category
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
            body.innerHTML =
                '<tr><td colspan="6" class="table-empty">No products match this search.</td></tr>';
            return;
        }

        body.innerHTML = rows.map(p => {
            const id = getId(p);
            const stock = stockValue(p);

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
                                src="${escapeHTML(imageURL(p))}"
                                alt=""
                                onerror="this.style.visibility='hidden'">

                            <span>
                                <strong>${escapeHTML(productName(p))}</strong>
                                <small>${escapeHTML(first(p.brand, "—"))}</small>
                            </span>
                        </div>
                    </td>

                    <td>${escapeHTML(productCategory(p))}</td>
                    <td>${money(p.price)}</td>
                    <td>${stock.toLocaleString("en-NG")}</td>
                    <td>${badge(status)}</td>

                    <td>
                        <a
                            class="table-action"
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


    /* =========================================
       ADD PRODUCT
    ========================================= */

    async function initAddProduct() {
        const form = $("#addProductForm");

        if (!form) return;

        fillCategorySelect(
            $("#productCategory"),
            await loadCategories()
        );

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const feedback = $("#productFormFeedback");
            const button = $('button[type="submit"]', form);

            const payload = {
                name: $("#productName").value.trim(),
                brand: $("#productBrand").value.trim(),
                category: $("#productCategory").value,
                price: Number($("#productPrice").value),
                stock: Number($("#productStock").value),
                description: $("#productDescription").value.trim()
            };

            if (!payload.category) {
                setFeedback(
                    feedback,
                    "Select a product category.",
                    "error"
                );
                return;
            }

            setBusy(button, true, "Saving product...");

            try {
                const created = await Admin.addProduct(payload);
                const product = created?.data || created;
                const id = getId(product);

                const files = $("#productImages").files;

                if (files.length && id) {
                    for (const file of files) {
                        const fd = new FormData();
                        fd.append("image", file);

                        await Admin.uploadProductImage(id, fd);
                    }
                }

                setFeedback(
                    feedback,
                    "Product saved successfully.",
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


    /* =========================================
       EDIT PRODUCT
    ========================================= */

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

        try {
            const products = unwrap(await Admin.getProducts());

            const product = products.find(
                p => String(getId(p)) === String(id)
            );

            if (!product) {
                throw new Error(
                    "Product was not found in the product list."
                );
            }

            $("#editProductId").value = id;
            $("#editProductName").value = product.name || "";
            $("#editProductBrand").value = product.brand || "";
            $("#editProductPrice").value = product.price ?? "";
            $("#editProductStock").value = stockValue(product);
            $("#editProductDescription").value = product.description || "";

            const catId = typeof product.category === "object"
                ? getId(product.category)
                : product.category;

            $("#editProductCategory").value = catId || "";

        } catch (error) {
            setFeedback(feedback, error.message, "error");
        }

        form.addEventListener("submit", async event => {
            event.preventDefault();

            const button = $('button[type="submit"]', form);

            const payload = {
                name: $("#editProductName").value.trim(),
                brand: $("#editProductBrand").value.trim(),
                category: $("#editProductCategory").value,
                price: Number($("#editProductPrice").value),
                stock: Number($("#editProductStock").value),
                description: $("#editProductDescription").value.trim()
            };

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


    /* =========================================
       CATEGORIES TABLE
    ========================================= */

    async function loadCategoriesTable() {
        const body = $("#adminCategoriesTable");

        if (!body) return;

        try {
            const categories = await Admin.getCategories();
            const list = unwrap(categories);

            body.innerHTML = list.length
                ? list.map(c => `
                    <tr>
                        <td>
                            <strong>
                                ${escapeHTML(first(c.name, c.title, "Category"))}
                            </strong>
                        </td>

                        <td>
                            ${escapeHTML(first(c.description, "—"))}
                        </td>

                        <td>
                            ${escapeHTML(first(
                                c.products_count,
                                c.product_count,
                                "—"
                            ))}
                        </td>

                        <td>
                            <button
                                class="table-action"
                                type="button"
                                data-edit-category="${escapeHTML(getId(c))}"
                                aria-label="Edit category">
                                <i class="fa-solid fa-pen"></i>
                            </button>
                        </td>
                    </tr>
                `).join("")
                : '<tr><td colspan="4" class="table-empty">No categories have been created yet.</td></tr>';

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


    /* =========================================
       ADD CATEGORY
    ========================================= */

    function initCategoryForm() {
        const panel = $("#categoryFormPanel");
        const form = $("#categoryForm");

        $("#showCategoryForm")?.addEventListener("click", () => {
            panel.hidden = false;
            $("#categoryName")?.focus();
        });

        $("#cancelCategoryForm")?.addEventListener("click", () => {
            panel.hidden = true;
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
                panel.hidden = true;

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


    /* =========================================
       CUSTOMERS
    ========================================= */

    async function loadCustomers() {
        const body = $("#adminCustomersTable");

        if (!body) return;

        try {
            const list = unwrap(await Admin.getCustomers());

            const render = () => {
                const q = ($("#customerSearch")?.value || "").toLowerCase();

                const rows = list.filter(c =>
                    `${c.name || ""} ${c.email || ""}`
                        .toLowerCase()
                        .includes(q)
                );

                const count = $("#customersCount");

                if (count) {
                    count.textContent =
                        `${rows.length} customer${rows.length === 1 ? "" : "s"}`;
                }

                body.innerHTML = rows.length
                    ? rows.map(c => `
                        <tr>
                            <td>
                                <strong>
                                    ${escapeHTML(first(
                                        c.name,
                                        `${c.first_name || ""} ${c.last_name || ""}`.trim(),
                                        "Customer"
                                    ))}
                                </strong>
                            </td>

                            <td>${escapeHTML(first(c.email, "—"))}</td>

                            <td>
                                ${escapeHTML(first(
                                    c.orders_count,
                                    c.total_orders,
                                    "—"
                                ))}
                            </td>

                            <td>
                                ${dateText(first(c.date_joined, c.created_at))}
                            </td>

                            <td>
                                ${badge(c.is_active === false ? "Inactive" : "Active")}
                            </td>
                        </tr>
                    `).join("")
                    : '<tr><td colspan="5" class="table-empty">No customers found.</td></tr>';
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


    /* =========================================
       ORDERS
    ========================================= */

    let ordersCache = [];

    async function loadOrders() {
        const body = $("#adminOrdersTable");

        if (!body) return;

        try {
            ordersCache = unwrap(await Admin.getOrders());

            const render = () => {
                const q = ($("#orderSearch")?.value || "").toLowerCase();
                const status = ($("#orderStatusFilter")?.value || "").toLowerCase();

                const rows = ordersCache.filter(o => {
                    const text = `
                        ${o.order_number || ""}
                        ${o.id || ""}
                        ${o.customer_name || ""}
                        ${o.customer?.name || ""}
                        ${o.customer?.email || ""}
                    `.toLowerCase();

                    return (
                        (!q || text.includes(q)) &&
                        (
                            !status ||
                            String(o.status || "").toLowerCase() === status
                        )
                    );
                });

                const count = $("#ordersCount");

                if (count) {
                    count.textContent =
                        `${rows.length} order${rows.length === 1 ? "" : "s"}`;
                }

                body.innerHTML = rows.length
                    ? rows.map(o => `
                        <tr>
                            <td>
                                <strong>
                                    #${escapeHTML(first(o.order_number, getId(o)))}
                                </strong>
                            </td>

                            <td>
                                ${escapeHTML(first(
                                    o.customer_name,
                                    o.customer?.name,
                                    o.customer?.email,
                                    "Customer"
                                ))}
                            </td>

                            <td>${dateText(first(o.created_at, o.date))}</td>

                            <td>
                                ${money(first(
                                    o.total,
                                    o.total_price,
                                    o.amount,
                                    0
                                ))}
                            </td>

                            <td>
                                ${badge(first(
                                    o.payment_status,
                                    o.payment?.status,
                                    "Unknown"
                                ))}
                            </td>

                            <td>${badge(o.status)}</td>

                            <td>
                                <a
                                    class="table-action"
                                    href="order-details.html?id=${encodeURIComponent(getId(o))}"
                                    aria-label="View order">
                                    <i class="fa-solid fa-arrow-up-right-from-square"></i>
                                </a>
                            </td>
                        </tr>
                    `).join("")
                    : '<tr><td colspan="7" class="table-empty">No orders match this search.</td></tr>';
            };

            $("#orderSearch")?.addEventListener("input", render);
            $("#orderStatusFilter")?.addEventListener("change", render);

            render();

        } catch (error) {
            body.innerHTML = `
                <tr>
                    <td colspan="7" class="table-empty">
                        ${escapeHTML(error.message)}
                    </td>
                </tr>
            `;
        }
    }


    /* =========================================
       ORDER DETAILS
    ========================================= */

    async function loadOrderDetails() {
        const host = $("#adminOrderDetails");

        if (!host) return;

        const id = new URLSearchParams(location.search).get("id");

        if (!id) return;

        try {
            const order =
                ordersCache.find(o => String(getId(o)) === String(id)) ||
                unwrap(await Admin.getOrders()).find(
                    o => String(getId(o)) === String(id)
                );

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
                            <h3>
                                #${escapeHTML(first(order.order_number, id))}
                            </h3>
                        </div>

                        ${badge(order.status)}
                    </div>

                    <div class="inventory-summary">

                        <div class="summary-line">
                            <span>Customer</span>
                            <strong>
                                ${escapeHTML(first(
                                    order.customer_name,
                                    order.customer?.name,
                                    order.customer?.email,
                                    "—"
                                ))}
                            </strong>
                        </div>

                        <div class="summary-line">
                            <span>Order date</span>
                            <strong>
                                ${dateText(first(order.created_at, order.date))}
                            </strong>
                        </div>

                        <div class="summary-line">
                            <span>Payment</span>
                            <strong>
                                ${escapeHTML(first(
                                    order.payment_status,
                                    order.payment?.status,
                                    "—"
                                ))}
                            </strong>
                        </div>

                        <div class="summary-line">
                            <span>Total</span>
                            <strong>
                                ${money(first(
                                    order.total,
                                    order.total_price,
                                    order.amount,
                                    0
                                ))}
                            </strong>
                        </div>

                    </div>

                    <h3 style="margin:25px 0 12px;color:#071a36;font:800 14px Manrope">
                        Items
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
                                    items.length
                                        ? items.map(i => `
                                            <tr>
                                                <td>
                                                    ${escapeHTML(first(
                                                        i.product_name,
                                                        i.product?.name,
                                                        i.name,
                                                        "Product"
                                                    ))}
                                                </td>

                                                <td>
                                                    ${escapeHTML(first(i.quantity, 1))}
                                                </td>

                                                <td>
                                                    ${money(first(
                                                        i.price,
                                                        i.unit_price,
                                                        0
                                                    ))}
                                                </td>
                                            </tr>
                                        `).join("")
                                        : '<tr><td colspan="3" class="table-empty">Item details were not included in the order response.</td></tr>'
                                }
                            </tbody>
                        </table>
                    </div>

                    <div class="form-actions">
                        <label style="margin-right:auto;display:flex;align-items:center;gap:9px;color:#536177;font-size:11px">
                            Update status

                            <select id="orderStatusUpdate">
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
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
                String(order.status || "pending").toLowerCase();

            $("#saveOrderStatus").addEventListener("click", async event => {
                const button = event.currentTarget;

                setBusy(button, true, "Updating...");

                try {
                    await Admin.updateOrderStatus(
                        id,
                        $("#orderStatusUpdate").value
                    );

                    setFeedback(
                        $("#orderStatusFeedback"),
                        "Order status updated.",
                        "success"
                    );

                } catch (error) {
                    setFeedback(
                        $("#orderStatusFeedback"),
                        error.message,
                        "error"
                    );
                } finally {
                    setBusy(button, false);
                }
            });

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


    /* =========================================
       INVENTORY
    ========================================= */

    async function loadInventory() {
        const body = $("#adminInventoryTable");

        if (!body) return;

        try {
            const products = unwrap(await Admin.getProducts());

            const total = products.reduce(
                (sum, p) => sum + stockValue(p),
                0
            );

            const low = products.filter(
                p => stockValue(p) > 0 && stockValue(p) <= 5
            ).length;

            const out = products.filter(
                p => stockValue(p) <= 0
            ).length;

            [
                ["total", total],
                ["available", products.length - low - out],
                ["low", low],
                ["out", out]
            ].forEach(([key, value]) => {
                const el = $(`[data-inventory-stat="${key}"]`);

                if (el) {
                    el.textContent = Number(value).toLocaleString("en-NG");
                }
            });

            const render = () => {
                const q = ($("#inventorySearch")?.value || "").toLowerCase();
                const filter = $("#inventoryStatusFilter")?.value || "";

                const rows = products.filter(p => {
                    const stock = stockValue(p);

                    const status = stock <= 0
                        ? "out"
                        : stock <= 5
                            ? "low"
                            : "in";

                    return (
                        `${productName(p)} ${getId(p)}`
                            .toLowerCase()
                            .includes(q) &&
                        (!filter || status === filter)
                    );
                });

                body.innerHTML = rows.length
                    ? rows.map(p => {
                        const stock = stockValue(p);

                        const status = stock <= 0
                            ? "Out of stock"
                            : stock <= 5
                                ? "Low stock"
                                : "In stock";

                        return `
                            <tr>
                                <td>
                                    <strong>${escapeHTML(productName(p))}</strong>
                                </td>

                                <td>${escapeHTML(getId(p) || "—")}</td>
                                <td>${stock}</td>
                                <td>${badge(status)}</td>

                                <td>
                                    <a
                                        class="table-action"
                                        href="edit-product.html?id=${encodeURIComponent(getId(p))}"
                                        aria-label="Update stock">
                                        <i class="fa-solid fa-pen"></i>
                                    </a>
                                </td>
                            </tr>
                        `;
                    }).join("")
                    : '<tr><td colspan="5" class="table-empty">No inventory items match this search.</td></tr>';
            };

            $("#inventorySearch")?.addEventListener("input", render);
            $("#inventoryStatusFilter")?.addEventListener("change", render);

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


    /* =========================================
       SALES
    ========================================= */

    async function loadSales() {
        if (!$("#salesChart")) return;

        try {
            const data = await Admin.getDashboard();

            const stats = data?.data || data || {};
            const sales = stats.sales || stats;

            const values = [
                [
                    "gross",
                    first(
                        sales.total_revenue,
                        sales.revenue,
                        sales.sales_total
                    )
                ],
                [
                    "orders",
                    first(
                        sales.completed_orders,
                        sales.total_orders
                    )
                ],
                [
                    "average",
                    first(
                        sales.average_order_value,
                        sales.average_order
                    )
                ],
                [
                    "items",
                    first(
                        sales.items_sold,
                        sales.total_items_sold
                    )
                ]
            ];

            values.forEach(([key, value]) => {
                const el = $(`[data-sales="${key}"]`);

                if (el && value !== undefined) {
                    el.textContent =
                        key === "gross" || key === "average"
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
                ...$$("[data-sales]").map(el => [
                    el.dataset.sales,
                    el.textContent
                ])
            ];

            const csv = rows.map(row =>
                row.map(value =>
                    `"${String(value).replaceAll('"', '""')}"`
                ).join(",")
            ).join("\n");

            const url = URL.createObjectURL(
                new Blob([csv], {
                    type: "text/csv;charset=utf-8;"
                })
            );

            const a = document.createElement("a");

            a.href = url;
            a.download = "eagle-arena-sales-summary.csv";
            a.click();

            URL.revokeObjectURL(url);
        });
    }


    /* =========================================
       PAGE EVENTS
    ========================================= */

    function initPageEvents() {
        $("#productSearch")?.addEventListener("input", renderProducts);

        $("#productCategoryFilter")?.addEventListener(
            "change",
            renderProducts
        );

        $("#productStockFilter")?.addEventListener(
            "change",
            renderProducts
        );

        $("#adminProductsTable")?.addEventListener("click", async event => {
            const button = event.target.closest("[data-delete-product]");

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
                    p => String(getId(p)) !== String(id)
                );

                renderProducts();

            } catch (error) {
                window.alert(
                    error.message || "Could not delete product."
                );

                button.disabled = false;
            }
        });

        $("#adminCategoriesTable")?.addEventListener("click", async event => {
            const button = event.target.closest("[data-edit-category]");

            if (!button) return;

            const category = (window._adminCategories || []).find(
                c => String(getId(c)) === String(button.dataset.editCategory)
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
        });
    }


    /* =========================================
       INITIALIZE ADMIN PAGES
    ========================================= */

    document.addEventListener("DOMContentLoaded", async () => {
        initSidebar();
        initSharedUI();
        initLogin();

        if ($("#adminLoginForm")) return;

        if (!await adminAccess()) return;

        initPageEvents();

        const page = document.body.dataset.adminPage;

        if (page === "dashboard") await loadDashboard();
        if (page === "products") await loadProducts();

        if (page === "categories") {
            initCategoryForm();
            await loadCategoriesTable();
        }

        if (page === "customers") await loadCustomers();
        if (page === "orders") await loadOrders();
        if (page === "order-details") await loadOrderDetails();
        if (page === "inventory") await loadInventory();
        if (page === "sales") await loadSales();

        if (page === "products") await loadCategories();
        if (page === "add-product") await initAddProduct();
        if (page === "edit-product") await initEditProduct();
    });

})();
