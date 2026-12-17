/* =========================================================
   MAIN SPA BOOTSTRAPPER (ចំណុចចាប់ផ្តើមភ្ជាប់ Module ទាំងអស់ និង Render ដំបូង)
   ========================================================= */

/**
 * អាប់ដេតផ្ទាំងបង្ហាញទិន្នន័យទាំងអស់ឡើងវិញ ពេលប្តូររូបិយប័ណ្ណ ឬទិន្នន័យ។
 * Re-render all visible data components after currency or dataset changes.
 */
function refreshAllViews() {
    renderDashboard();
    renderTransactionsTable();
    if (typeof renderBudgets === "function") renderBudgets();
    if (typeof renderAllCharts === "function") renderAllCharts();
}

/**
 * Bind search, filter, and reset filter controls.
 */
function initFilters() {
    document.getElementById("search-input").addEventListener("input", renderTransactionsTable);
    document.getElementById("filter-type").addEventListener("change", renderTransactionsTable);
    document.getElementById("filter-category").addEventListener("change", renderTransactionsTable);

    const resetFiltersBtn = document.getElementById("reset-filters-btn");
    if (resetFiltersBtn) {
        resetFiltersBtn.addEventListener("click", () => {
            document.getElementById("search-input").value = "";
            document.getElementById("filter-type").value = "all";
            document.getElementById("filter-category").value = "all";
            renderTransactionsTable();
        });
    }
}

/**
 * Bind header date, budget alert button, currency selector, and chart period.
 */
function initHeaderActions() {
    const currentDateEl = document.getElementById("current-date");
    if (currentDateEl) {
        currentDateEl.textContent = new Date().toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });
    }

    const notificationBtn = document.getElementById("notification-btn");
    if (notificationBtn) {
        notificationBtn.addEventListener("click", () => {
            const alerts = Object.keys(categoryBudgets).reduce((list, cat) => {
                const limit = Number(categoryBudgets[cat]) || 0;
                const spent = transactions
                    .filter((t) => t.type === "expense" && t.category === cat)
                    .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

                const percent = limit > 0 ? (spent / limit) * 100 : 0;
                if (percent > 100) {
                    list.push(`${escapeHtml(cat)}: Over budget by ${escapeHtml(formatMoney(spent - limit))}`);
                } else if (percent >= 80) {
                    list.push(`${escapeHtml(cat)}: ${percent.toFixed(0)}% used`);
                }
                return list;
            }, []);

            if (typeof Swal !== "undefined") {
                Swal.fire({
                    title: alerts.length ? "Budget Alerts" : "Budget Status",
                    html: alerts.length
                        ? `<ul style="text-align:left;padding-left:18px;margin:0;">${alerts.map((a) => `<li>${a}</li>`).join("")}</ul>`
                        : "All category budgets are on track.",
                    icon: alerts.length ? "warning" : "success",
                    confirmButtonText: "Got it",
                    customClass: {
                        popup: "fintrack-swal",
                        confirmButton: "fintrack-swal-confirm confirm-green"
                    },
                    buttonsStyling: false
                });
            } else {
                alert(
                    alerts.length
                        ? `Budget Alerts:\n${alerts.map((a) => `- ${a}`).join("\n")}`
                        : "All category budgets are on track."
                );
            }
        });
    }

    document.getElementById("currency-selector").addEventListener("change", (e) => {
        currentCurrency = e.target.value;
        refreshAllViews();
    });

    const chartPeriodSelect = document.getElementById("chart-period");
    if (chartPeriodSelect) {
        chartPeriodSelect.addEventListener("change", () => {
            if (typeof renderDashboardChart === "function") {
                renderDashboardChart();
            }
        });
    }
}

/**
 * Bind budget limit form and demo data reset button.
 */
function initBudgetAndResetActions() {
    document.getElementById("budget-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const category = document.getElementById("budget-category").value;
        const limit = document.getElementById("budget-limit").value;
        setCategoryBudget(category, limit);
        e.target.reset();
    });

    document.getElementById("reset-data-btn").addEventListener("click", async () => {
        let confirmed = false;

        if (typeof Swal !== "undefined") {
            const result = await Swal.fire({
                title: "Reset Demo Data?",
                text: "All current transactions and budgets will be replaced with default demo data.",
                icon: "warning",
                showCancelButton: true,
                confirmButtonText: "Reset Data",
                cancelButtonText: "Cancel",
                reverseButtons: true,
                customClass: {
                    popup: "fintrack-swal",
                    confirmButton: "fintrack-swal-confirm",
                    cancelButton: "fintrack-swal-cancel"
                },
                buttonsStyling: false
            });
            confirmed = Boolean(result.isConfirmed);
        } else {
            confirmed = confirm("Reset all transactions and budgets back to sample demo data?");
        }

        if (!confirmed) return;

        transactions = resetStorageToDefault();
        categoryBudgets = { ...DEFAULT_BUDGETS };
        saveBudgetsToStorage();
        refreshAllViews();

        if (typeof Swal !== "undefined") {
            Swal.fire({
                title: "Demo Data Restored",
                text: "Transactions and budgets have been reset to sample values.",
                icon: "success",
                timer: 1500,
                showConfirmButton: false,
                customClass: {
                    popup: "fintrack-swal"
                }
            });
        } else {
            alert("Demo data restored.");
        }
    });
}

document.addEventListener("DOMContentLoaded", async () => {
    if (typeof loadHtmlPartials === "function") {
        await loadHtmlPartials();
    }

    initNavigation();
    initModal();
    initExport();
    initFilters();
    initHeaderActions();
    initBudgetAndResetActions();
    initThemeToggle();

    // បង្ហាញទិន្នន័យដំបូង រួចអាប់ដេតម្តងទៀតពេលទាញអត្រាប្តូរប្រាក់ពី API រួចរាល់
    refreshAllViews();
    fetchLiveExchangeRates().then(() => {
        refreshAllViews();
    });
});
