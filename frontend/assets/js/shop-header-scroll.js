/* =========================================
   EAGLE ARENA — MOBILE HEADER SCROLL
   Hide on Scroll Down, Show on Scroll Up
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const header = document.getElementById("mainHeader");

    if (!header) return;

    let lastScrollY = window.scrollY;

    window.addEventListener("scroll", () => {

        if (window.innerWidth > 767) return;

        /* Keep header visible when an interface is open */

        if (
            document.body.classList.contains("mobile-nav-open") ||
            document.body.classList.contains("cart-open") ||
            document.getElementById("filterSortPanel")?.classList.contains("active")
        ) {
            header.classList.remove("header-hidden");
            lastScrollY = window.scrollY;
            return;
        }

        const currentScrollY = window.scrollY;

        /* Always show near the top */

        if (currentScrollY < 80) {
            header.classList.remove("header-hidden");
        }

        /* Hide when scrolling down */

        else if (currentScrollY > lastScrollY + 8) {
            header.classList.add("header-hidden");
        }

        /* Show when scrolling up */

        else if (currentScrollY < lastScrollY - 8) {
            header.classList.remove("header-hidden");
        }

        lastScrollY = currentScrollY;

    }, { passive: true });

});
