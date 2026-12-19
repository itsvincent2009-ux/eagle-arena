/* =========================================
   EAGLE ARENA — SHOP FILTER UI
   Mobile Filter & Sort Panel Controller
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const toggle = document.getElementById("filterToggle");
    const panel = document.getElementById("filterSortPanel");
    const overlay = document.getElementById("filterSortOverlay");
    const close = document.getElementById("closeFilterSort");
    const apply = document.getElementById("applyFilters");

    if (!toggle || !panel || !overlay || !close) return;

    /* =====================================
       OPEN PANEL
    ===================================== */

    function openPanel() {
        panel.classList.add("active");
        overlay.classList.add("active");

        toggle.setAttribute("aria-expanded", "true");
        panel.setAttribute("aria-hidden", "false");

        document.body.style.overflow = "hidden";
    }

    /* =====================================
       CLOSE PANEL
    ===================================== */

    function closePanel() {
        panel.classList.remove("active");
        overlay.classList.remove("active");

        toggle.setAttribute("aria-expanded", "false");
        panel.setAttribute("aria-hidden", "true");

        document.body.style.overflow = "";
    }

    /* =====================================
       EVENT LISTENERS
    ===================================== */

    toggle.setAttribute("aria-expanded", "false");
    panel.setAttribute("aria-hidden", "true");

    toggle.addEventListener("click", openPanel);

    close.addEventListener("click", closePanel);

    overlay.addEventListener("click", closePanel);

    if (apply) {
        apply.addEventListener("click", closePanel);
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closePanel();
        }
    });

});
