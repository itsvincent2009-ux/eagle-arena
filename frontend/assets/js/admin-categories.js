/* =========================================
   EAGLE ARENA — ADMIN CATEGORY MANAGEMENT
   Category Listing and Editing
========================================= */

(() => {
    "use strict";

    const tableBody = document.getElementById("adminCategoriesTable");

    const editDialog = document.getElementById("editCategoryDialog");
    const editForm = document.getElementById("editCategoryForm");

    const categoryIdInput = document.getElementById("editCategoryId");
    const categoryNameInput = document.getElementById("editCategoryName");
    const categoryDescriptionInput = document.getElementById("editCategoryDescription");

    const messageElement = document.getElementById("editCategoryMessage");
    const saveButton = document.getElementById("saveCategoryButton");
    const cancelButton = document.getElementById("cancelCategoryEdit");

    if (!tableBody) return;

    let categories = [];

    /* =====================================
       HELPERS
    ===================================== */

    function escapeText(value) {
        return String(value ?? "");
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

    function showTableMessage(message) {
        tableBody.replaceChildren();

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 4;
        cell.className = "table-empty";
        cell.textContent = message;

        row.appendChild(cell);
        tableBody.appendChild(row);
    }

    function getProductCount(category) {
        const count =
            category.product_count ??
            category.products_count ??
            category.products?.length;

        return Number.isFinite(Number(count))
            ? Number(count)
            : "—";
    }

    /* =====================================
       RENDER CATEGORIES
    ===================================== */

    function renderCategories() {
        tableBody.replaceChildren();

        if (!categories.length) {
            showTableMessage("No categories have been added yet.");
            return;
        }

        categories.forEach(category => {
            const row = document.createElement("tr");

            const nameCell = document.createElement("td");
            const descriptionCell = document.createElement("td");
            const productsCell = document.createElement("td");
            const actionsCell = document.createElement("td");

            nameCell.textContent = escapeText(category.name);

            descriptionCell.textContent =
                escapeText(category.description || "No description");

            productsCell.textContent = getProductCount(category);

            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "category-edit-button";
            editButton.innerHTML = '<i class="fa-solid fa-pen"></i> Edit';

            editButton.addEventListener("click", () => {
                openEditDialog(category);
            });

            actionsCell.appendChild(editButton);

            row.append(
                nameCell,
                descriptionCell,
                productsCell,
                actionsCell
            );

            tableBody.appendChild(row);
        });
    }

    /* =====================================
       LOAD CATEGORIES
    ===================================== */

    async function loadCategories() {
        showTableMessage("Loading categories...");

        try {
            const response = await Admin.getCategories();

            categories = getCategoryList(response);

            renderCategories();

        } catch (error) {
            console.error("Category loading error:", error);

            showTableMessage(
                error.message || "Unable to load categories."
            );
        }
    }

    /* =====================================
       EDIT CATEGORY DIALOG
    ===================================== */

    function openEditDialog(category) {
        if (!editDialog || !editForm) return;

        categoryIdInput.value = category.id;

        categoryNameInput.value = category.name || "";

        categoryDescriptionInput.value =
            category.description || "";

        messageElement.textContent = "";
        messageElement.style.color = "";

        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";

        editDialog.showModal();
    }

    function closeEditDialog() {
        if (editDialog?.open) {
            editDialog.close();
        }

        editForm?.reset();

        messageElement.textContent = "";
    }

    /* =====================================
       UPDATE CATEGORY
    ===================================== */

    async function updateCategory(event) {
        event.preventDefault();

        const categoryId = categoryIdInput.value;

        const name = categoryNameInput.value.trim();

        const description =
            categoryDescriptionInput.value.trim();

        if (!categoryId || !name) {
            messageElement.textContent =
                "Please provide a valid category name.";

            messageElement.style.color = "#dc2626";
            return;
        }

        saveButton.disabled = true;
        saveButton.textContent = "Saving...";

        messageElement.textContent = "";

        try {
            await Admin.updateCategory(categoryId, {
                name,
                description
            });

            messageElement.textContent =
                "Category updated successfully.";

            messageElement.style.color = "#15803d";

            await loadCategories();

            setTimeout(() => {
                closeEditDialog();
            }, 700);

        } catch (error) {
            console.error("Category update error:", error);

            messageElement.textContent =
                error.message || "Unable to update category.";

            messageElement.style.color = "#dc2626";

        } finally {
            saveButton.disabled = false;
            saveButton.textContent = "Save Changes";
        }
    }

    /* =====================================
       EVENT LISTENERS
    ===================================== */

    editForm?.addEventListener("submit", updateCategory);

    cancelButton?.addEventListener("click", closeEditDialog);

    editDialog?.addEventListener("click", event => {
        if (event.target === editDialog) {
            closeEditDialog();
        }
    });

    /* =====================================
       INITIALIZE
    ===================================== */

    document.addEventListener("DOMContentLoaded", loadCategories);

})();
