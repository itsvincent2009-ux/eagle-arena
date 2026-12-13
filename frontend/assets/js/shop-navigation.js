
document.addEventListener("DOMContentLoaded", () => {

    const menuButton = document.getElementById("mobileMenuButton");
    const mainNav = document.getElementById("mainNav");
    const overlay = document.getElementById("mobileNavOverlay");

    if (!menuButton || !mainNav || !overlay) return;

    function openMenu() {

        mainNav.classList.add("active");
        overlay.classList.add("active");
        document.body.classList.add("mobile-nav-open");

        menuButton.classList.add("active");

        menuButton.setAttribute("aria-expanded", "true");
        menuButton.setAttribute("aria-label", "Close navigation menu");

    }

    function closeMenu() {

        mainNav.classList.remove("active");
        overlay.classList.remove("active");
        document.body.classList.remove("mobile-nav-open");

        menuButton.classList.remove("active");

        menuButton.setAttribute("aria-expanded", "false");
        menuButton.setAttribute("aria-label", "Open navigation menu");

    }

    menuButton.addEventListener("click", () => {

        if (mainNav.classList.contains("active")) {
            closeMenu();
        } else {
            openMenu();
        }

    });

    overlay.addEventListener("click", closeMenu);

    mainNav.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

});
