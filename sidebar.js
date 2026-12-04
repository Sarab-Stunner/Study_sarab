document.addEventListener("DOMContentLoaded", () => {
    const layout = document.querySelector(".layout");
    const toggleBtn = document.getElementById("sidebar-toggle");

    if (!layout || !toggleBtn) return;

    if (localStorage.getItem("sidebarHidden") === "true") {
        layout.classList.add("sidebar-hidden");
    }

    toggleBtn.addEventListener("click", () => {
        layout.classList.toggle("sidebar-hidden");
        localStorage.setItem(
            "sidebarHidden",
            layout.classList.contains("sidebar-hidden")
        );
    });
});
