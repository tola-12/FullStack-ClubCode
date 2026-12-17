/* =========================================================
   SPA NAVIGATION (ប្តូរទំព័រក្នុង SPA និងកែចំណងជើង Header)
   ========================================================= */
const pageHeaders = {
    dashboard: {
        title: "Dashboard",
        subtitle: "Welcome back! Here is your financial overview."
    },
    transactions: {
        title: "Transactions",
        subtitle: "View, search, and manage all your income and expenses."
    },
    budgets: {
        title: "Budgets",
        subtitle: "Plan your monthly spending limits by category."
    },
    reports: {
        title: "Reports",
        subtitle: "Analyze your income vs expenses visually."
    },
    settings: {
        title: "Settings",
        subtitle: "Manage your FinTrack preferences and local data."
    }
};

/**
 * Switch active SPA view section and update header metadata.
 */
function switchSection(targetId) {
    document.querySelectorAll(".page-section").forEach((sec) => {
        sec.hidden = true;
        sec.classList.remove("active");
    });

    const targetSection = document.getElementById(targetId);
    if (targetSection) {
        targetSection.hidden = false;
        targetSection.classList.add("active");
    }

    document.querySelectorAll(".nav-link").forEach((link) => {
        link.classList.toggle("active", link.dataset.target === targetId);
    });

    if (pageHeaders[targetId]) {
        document.getElementById("page-title").textContent = pageHeaders[targetId].title;
        document.getElementById("page-subtitle").textContent = pageHeaders[targetId].subtitle;
    }

    // Re-render charts when entering views containing canvas elements
    if ((targetId === "dashboard" || targetId === "reports") && typeof renderAllCharts === "function") {
        renderAllCharts();
    }
}

/**
 * Attach click listeners to all navigation triggers.
 */
function initNavigation() {
    document.querySelectorAll("[data-target]").forEach((trigger) => {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            switchSection(trigger.dataset.target);
        });
    });
}
