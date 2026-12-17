document.addEventListener("DOMContentLoaded", () => {

    const header = document.getElementById("mainHeader");

    if (!header) return;

    let lastScrollY = window.scrollY;

    window.addEventListener("scroll", () => {

        if (window.innerWidth > 767) return;

        // Keep header visible while navigation or cart is open
        if (
            document.body.classList.contains("mobile-nav-open") ||
            document.body.classList.contains("cart-open")
        ) {
            header.classList.remove("header-hidden");
            lastScrollY = window.scrollY;
            return;
        }

        const currentScrollY = window.scrollY;

        // Always show header near the top
        if (currentScrollY < 80) {

            header.classList.remove("header-hidden");

        }

        // Scrolling down: hide header
        else if (currentScrollY > lastScrollY + 8) {

            header.classList.add("header-hidden");

        }

        // Scrolling up: show header
        else if (currentScrollY < lastScrollY - 8) {

            header.classList.remove("header-hidden");

        }

        lastScrollY = currentScrollY;

    }, { passive: true });

});