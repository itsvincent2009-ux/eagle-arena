document.addEventListener("DOMContentLoaded", () => {

    const toggle = document.getElementById("filterToggle");
    const panel = document.getElementById("filterSortPanel");
    const overlay = document.getElementById("filterSortOverlay");
    const close = document.getElementById("closeFilterSort");
    const apply = document.getElementById("applyFilters");

    if (!toggle || !panel || !overlay || !close) return;

    function openPanel() {
        panel.classList.add("active");
        overlay.classList.add("active");
        document.body.style.overflow = "hidden";
    }

    function closePanel() {
        panel.classList.remove("active");
        overlay.classList.remove("active");
        document.body.style.overflow = "";
    }

    toggle.addEventListener("click", openPanel);
    close.addEventListener("click", closePanel);
    overlay.addEventListener("click", closePanel);

    if (apply) {
        apply.addEventListener("click", closePanel);
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closePanel();
        }
    });

});