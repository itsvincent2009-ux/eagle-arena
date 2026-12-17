/* =========================================
   EAGLE ARENA — UTILITY FUNCTIONS
========================================= */

const Utils = (() => {

    /* =====================================
       CURRENCY FORMATTING
    ===================================== */

    function formatPrice(amount) {

        return new Intl.NumberFormat("en-NG", {
            style: "currency",
            currency: "NGN",
            minimumFractionDigits: 2
        }).format(Number(amount) || 0);

    }

    /* =====================================
       NUMBER FORMATTING
    ===================================== */

    function formatNumber(number) {

        return new Intl.NumberFormat("en-NG").format(
            Number(number) || 0
        );

    }

    /* =====================================
       DATE FORMATTING
    ===================================== */

    function formatDate(date) {

        if (!date) return "";

        return new Intl.DateTimeFormat("en-NG", {
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(new Date(date));

    }

    /* =====================================
       HTML ESCAPING
    ===================================== */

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

    /* =====================================
       IMAGE URL HANDLING
    ===================================== */

    function getImageURL(image) {

        if (!image) {
            return "../assets/images/placeholder.png";
        }

        if (
            image.startsWith("http://") ||
            image.startsWith("https://") ||
            image.startsWith("data:")
        ) {
            return image;
        }

        const mediaBase = window.EAGLE_ARENA_CONFIG.MEDIA_BASE_URL;

        return `${mediaBase}/${image.replace(/^\/+/, "")}`;

    }

    /* =====================================
       DEBOUNCE
       Useful for product search.
    ===================================== */

    function debounce(callback, delay = 400) {

        let timer;

        return function (...args) {

            clearTimeout(timer);

            timer = setTimeout(() => {
                callback.apply(this, args);
            }, delay);

        };

    }

    /* =====================================
       URL QUERY PARAMETERS
    ===================================== */

    function getQueryParam(name) {

        const params = new URLSearchParams(
            window.location.search
        );

        return params.get(name);

    }

    /* =====================================
       TOAST NOTIFICATIONS
    ===================================== */

    function showToast(message, type = "info", duration = 3000) {

        let container = document.querySelector(
            ".toast-container"
        );

        if (!container) {

            container = document.createElement("div");

            container.className = "toast-container";

            document.body.appendChild(container);

        }

        const toast = document.createElement("div");

        toast.className = `toast toast-${type}`;

        toast.textContent = message;

        container.appendChild(toast);

        requestAnimationFrame(() => {
            toast.classList.add("show");
        });

        setTimeout(() => {

            toast.classList.remove("show");

            setTimeout(() => {
                toast.remove();
            }, 300);

        }, duration);

    }

    /* =====================================
       BUTTON LOADING STATE
    ===================================== */

    function setButtonLoading(button, loading, loadingText = "Please wait...") {

        if (!button) return;

        if (loading) {

            button.dataset.originalText = button.innerHTML;

            button.disabled = true;

            button.innerHTML = `
                <span class="spinner-border spinner-border-sm me-2"
                      role="status"
                      aria-hidden="true"></span>
                ${escapeHTML(loadingText)}
            `;

        } else {

            button.disabled = false;

            button.innerHTML =
                button.dataset.originalText || "Submit";

            delete button.dataset.originalText;

        }

    }

    /* =====================================
       EMPTY STATE
    ===================================== */

    function showEmptyState(container, message) {

        if (!container) return;

        container.innerHTML = `
            <div class="empty-state">
                <p>${escapeHTML(message)}</p>
            </div>
        `;

    }

    /* =====================================
       SCROLL TO TOP
    ===================================== */

    function scrollToTop() {

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    }

    /* =====================================
       PUBLIC METHODS
    ===================================== */

    return {

        formatPrice,
        formatNumber,
        formatDate,

        escapeHTML,
        getImageURL,

        debounce,
        getQueryParam,

        showToast,
        setButtonLoading,

        showEmptyState,
        scrollToTop

    };

})();