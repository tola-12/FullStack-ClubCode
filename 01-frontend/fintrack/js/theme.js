/* =========================================================
   THEME MANAGER (ប្តូរ និងរក្សាទុក Light / Dark Mode ក្នុង LocalStorage)
   ========================================================= */
const THEME_STORAGE_KEY = "fintrack_theme";

function setThemeToggleContent(button, isDark) {
    if (!button) return;
    if (isDark) {
        button.innerHTML = '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Enable Light Mode</span>';
    } else {
        button.innerHTML = '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Enable Dark Mode</span>';
    }
}

/**
 * Restore saved theme preference and wire the toggle button.
 */
function initThemeToggle() {
    const themeToggleBtn = document.getElementById("theme-toggle-btn");
    if (!themeToggleBtn) return;

    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    const initiallyDark = savedTheme === "dark";

    if (initiallyDark) {
        document.body.classList.add("dark-mode");
    }
    setThemeToggleContent(themeToggleBtn, initiallyDark);

    themeToggleBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem(THEME_STORAGE_KEY, isDark ? "dark" : "light");
        setThemeToggleContent(themeToggleBtn, isDark);

        if (typeof renderAllCharts === "function") {
            renderAllCharts();
        }
    });
}