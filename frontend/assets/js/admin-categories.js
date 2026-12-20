/* =========================================
   EAGLE ARENA — ADMIN CATEGORY MANAGEMENT
   Category Listing, Editing and Deletion
========================================= */

(() => {
    "use strict";

    /* =====================================
       ELEMENT REFERENCES
    ===================================== */

    const tableBody = document.getElementById("adminCategoriesTable");

    const editDialog = document.getElementById("editCategoryDialog");
    const editForm = document.getElementById("editCategoryForm");

    const categoryIdInput = document.getElementById("editCategoryId");
    const categoryNameInput = document.getElementById("editCategoryName");
    const categoryDescriptionInput = document.getElementById(
        "editCategoryDescription"
    );

    const editMessage = document.getElementById("editCategoryMessage");
    const saveButton = document.getElementById("saveCategoryButton");
    const cancelButton = document.getElementById("cancelCategoryEdit");

    /* =====================================
       VALIDATION
    ===================================== */

    if (!tableBody) {
        return;
    }

    if (
        !editDialog ||
        !editForm ||
        !categoryIdInput ||
        !categoryNameInput ||
        !categoryDescriptionInput
    ) {
        console.error("Category management elements are missing.");
        return;
    }

    /* =====================================
       HELPERS
    ===================================== */

    function showMessage(message, type = "error") {
        if (!editMessage) return;

        editMessage.textContent = message;
        editMessage.className = `category-message ${type}`;
    }

    function clearMessage() {
        if (!editMessage) return;

        editMessage.textContent = "";
        editMessage.className = "category-message";
    }

    function getCategoryList(response) {
        if (Array.isArray(response)) {
            return response;
        }

        if (Array.isArray(response?.results)) {
            return response.results;
        }

        if (Array.isArray(response?.categories)) {
            return response.categories;
        }

        return [];
    }

    function createCell(value) {
        const cell = document.createElement("td");
        cell.textContent = value ?? "—";
        return cell;
    }

    function createActionButton(text, className, action) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = text;
        button.className = className;
        button.addEventListener("click", action);

        return button;
    }

    /* =====================================
       CATEGORY TABLE
    ===================================== */

    function renderCategories(categories) {
        tableBody.replaceChildren();

        if (!categories.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 4;
            cell.textContent = "No categories found.";
            cell.className = "empty-state";

            row.appendChild(cell);
            tableBody.appendChild(row);

            return;
        }

        categories.forEach((category) => {
            const row = document.createElement("tr");

            const categoryId = category.id;
            const categoryName = category.name || "Unnamed category";
            const categoryDescription = category.description || "—";

            const productCount =
                category.product_count ??
                category.products_count ??
                category.total_products ??
                0;

            row.appendChild(createCell(categoryId));
            row.appendChild(createCell(categoryName));
            row.appendChild(createCell(categoryDescription));
            row.appendChild(createCell(productCount));

            const actionsCell = document.createElement("td");
            actionsCell.className = "category-actions";

            const editButton = createActionButton(
                "Edit",
                "category-edit-button",
                () => openEditDialog(category)
            );

            const deleteButton = createActionButton(
                "Delete",
                "category-delete-button",
                () => deleteCategory(category)
            );

            actionsCell.append(editButton, deleteButton);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);
        });
    }

    /* =====================================
       LOAD CATEGORIES
    ===================================== */

    async function loadCategories() {
        tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-state">
                    Loading categories...
                </td>
            </tr>
        `;

        try {
            const response = await Admin.getCategories();
            const categories = getCategoryList(response);

            renderCategories(categories);

        } catch (error) {
            console.error("Failed to load categories:", error);

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-state">
                        Unable to load categories. Please try again.
                    </td>
                </tr>
            `;
        }
    }

    /* =====================================
       EDIT CATEGORY
    ===================================== */

    function openEditDialog(category) {
        clearMessage();

        categoryIdInput.value = category.id;
        categoryNameInput.value = category.name || "";
        categoryDescriptionInput.value = category.description || "";

        if (typeof editDialog.showModal === "function") {
            editDialog.showModal();
        } else {
            editDialog.setAttribute("open", "");
        }
    }

    function closeEditDialog() {
        editForm.reset();
        clearMessage();

        if (typeof editDialog.close === "function") {
            editDialog.close();
        } else {
            editDialog.removeAttribute("open");
        }
    }

    /* =====================================
       UPDATE CATEGORY
    ===================================== */

    editForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const categoryId = categoryIdInput.value.trim();
        const name = categoryNameInput.value.trim();
        const description = categoryDescriptionInput.value.trim();

        if (!categoryId) {
            showMessage("Invalid category ID.");
            return;
        }

        if (!name) {
            showMessage("Category name is required.");
            categoryNameInput.focus();
            return;
        }

        const payload = {
            name,
            description
        };

        try {
            saveButton.disabled = true;
            saveButton.textContent = "Saving...";

            await Admin.updateCategory(categoryId, payload);

            closeEditDialog();
            await loadCategories();

        } catch (error) {
            console.error("Category update failed:", error);

            showMessage(
                error.message || "Unable to update category."
            );

        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";
        }
    });

    /* =====================================
       DELETE CATEGORY
    ===================================== */

    async function deleteCategory(category) {
        const categoryName = category.name || "this category";

        const confirmed = window.confirm(
            `Are you sure you want to delete "${categoryName}"?\n\n` +
            "This action cannot be undone."
        );

        if (!confirmed) {
            return;
        }

        try {
            await Admin.deleteCategory(category.id);

            window.alert("Category deleted successfully.");

            await loadCategories();

        } catch (error) {
            console.error("Category deletion failed:", error);

            window.alert(
                error.message ||
                "Unable to delete category. It may still contain products."
            );
        }
    }

    /* =====================================
       CANCEL EDITING
    ===================================== */

    if (cancelButton) {
        cancelButton.addEventListener("click", closeEditDialog);
    }

    /* =====================================
       INITIALIZATION
    ===================================== */

    document.addEventListener("DOMContentLoaded", loadCategories);

})();
