/* =========================================
   EAGLE ARENA — SHOP NAVIGATION
   Mobile Navigation Controller
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const menuButton = document.getElementById("mobileMenuButton");
    const mainNav = document.getElementById("mainNav");
    const overlay = document.getElementById("mobileNavOverlay");

    if (!menuButton || !mainNav || !overlay) return;

    /* =====================================
       OPEN MENU
    ===================================== */

    function openMenu() {
        mainNav.classList.add("active");
        overlay.classList.add("active");

        document.body.classList.add("mobile-nav-open");

        menuButton.classList.add("active");

        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute(
            "aria-label",
            "Close navigation menu"
        );

    }

    /* =====================================
       CLOSE MENU
    ===================================== */

    function closeMenu() {
        mainNav.classList.remove("active");
        overlay.classList.remove("active");

        document.body.classList.remove("mobile-nav-open");

        menuButton.classList.remove("active");

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute(
            "aria-label",
            "Open navigation menu"
        );
    }

    /* =====================================
       MENU BUTTON
    ===================================== */

    menuButton.setAttribute("aria-expanded", "false");

    menuButton.addEventListener("click", () => {
        if (mainNav.classList.contains("active")) {
            closeMenu();
        } else {
            openMenu();
        }
    });

    /* =====================================
       OVERLAY
    ===================================== */

    overlay.addEventListener("click", closeMenu);

    /* =====================================
       NAVIGATION LINKS
    ===================================== */

    mainNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    /* =====================================
       ESCAPE KEY
    ===================================== */

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

});
