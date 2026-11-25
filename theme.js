const themeKey = "nadzmi-theme";
const root = document.documentElement;

let savedTheme = null;

try {
    savedTheme = localStorage.getItem(themeKey);
} catch {
    // Fall back to the default dark theme when storage is unavailable.
}

root.dataset.theme = savedTheme === "light" ? "light" : "dark";

document.addEventListener("DOMContentLoaded", () => {
    const button = document.querySelector(".theme-toggle");

    if (!button) return;

    const status = button.querySelector(".theme-status");

    function applyThemeState(theme) {
        const isDark = theme === "dark";
        const nextTheme = isDark ? "light" : "dark";
        const label = `Switch to ${nextTheme} mode`;

        button.dataset.theme = theme;
        button.setAttribute("aria-label", label);
        button.setAttribute("aria-pressed", String(isDark));
        button.setAttribute("title", label);

        if (status) {
            status.textContent = isDark ? "Dark mode" : "Light mode";
        }
    }

    applyThemeState(root.dataset.theme);
    root.classList.add("theme-ready");

    // Wait two painted frames so restoring a saved preference never spins the icon on load.
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            button.classList.add("is-settled");
        });
    });

    button.addEventListener("click", () => {
        const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";

        root.dataset.theme = nextTheme;
        applyThemeState(nextTheme);

        try {
            localStorage.setItem(themeKey, nextTheme);
        } catch {
            // Theme still toggles in-memory for the active session.
        }
    });

    window.addEventListener("storage", (event) => {
        if (event.key !== themeKey) return;

        const syncedTheme = event.newValue === "light" ? "light" : "dark";
        root.dataset.theme = syncedTheme;
        applyThemeState(syncedTheme);
    });
});
