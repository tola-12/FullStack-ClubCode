/* =========================================================
   BUDGET MANAGEMENT SYSTEM (គ្រប់គ្រងកញ្ចប់ថវិកា និងរបារតាមដាន)
   ========================================================= */
const BUDGET_STORAGE_KEY = "fintrack_budgets_v1";

const DEFAULT_BUDGETS = {
    Food: 200,
    Transport: 80,
    Shopping: 150,
    Bills: 120,
    Other: 100
};

/**
 * Load and validate budget limits from LocalStorage.
 */
function loadBudgetsFromStorage() {
    try {
        const raw = localStorage.getItem(BUDGET_STORAGE_KEY);
        if (!raw) return { ...DEFAULT_BUDGETS };

        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") {
            return { ...DEFAULT_BUDGETS };
        }

        const merged = { ...DEFAULT_BUDGETS };
        Object.keys(merged).forEach((cat) => {
            const val = Number(parsed[cat]);
            if (Number.isFinite(val) && val > 0) {
                merged[cat] = val;
            }
        });
        return merged;
    } catch (error) {
        console.error("Failed to load budgets from localStorage:", error);
        return { ...DEFAULT_BUDGETS };
    }
}

let categoryBudgets = loadBudgetsFromStorage();

function saveBudgetsToStorage() {
    try {
        localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(categoryBudgets));
    } catch (error) {
        console.error("Failed to save budgets to localStorage:", error);
    }
}

/**
 * Sum all category budget limits for the Monthly Budget card.
 */
function getTotalMonthlyBudget() {
    return Object.values(categoryBudgets).reduce(
        (sum, val) => sum + (Number.isFinite(Number(val)) ? Number(val) : 0),
        0
    );
}

/**
 * Set or update the monthly USD limit for a category.
 */
function setCategoryBudget(category, limitAmount) {
    const numericLimit = Number(limitAmount);
    if (!category || !Number.isFinite(numericLimit) || numericLimit <= 0) {
        return;
    }

    categoryBudgets[category] = numericLimit;
    saveBudgetsToStorage();
    renderBudgets();
    if (typeof renderDashboard === "function") {
        renderDashboard();
    }
}

/**
 * Render budget progress cards on the Budgets view.
 */
function renderBudgets() {
    const container = document.getElementById("budgets-list");
    if (!container) return;

    const categories = Object.keys(categoryBudgets);

    container.innerHTML = categories.map((cat) => {
        const limit = Number(categoryBudgets[cat]) || 0;

        // Calculate total expenses recorded under this category
        const spent = transactions
            .filter((t) => t.type === "expense" && t.category === cat)
            .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

        const rawPercent = limit > 0 ? (spent / limit) * 100 : 0;
        const barWidth = Math.min(Math.max(rawPercent, 0), 100);

        let statusClass = "safe";
        let alertText = `${Math.max(0, 100 - rawPercent).toFixed(0)}% remaining`;

        if (rawPercent > 100) {
            statusClass = "danger";
            alertText = `Over budget by ${formatMoney(spent - limit)}`;
        } else if (rawPercent >= 80) {
            statusClass = "warning";
            alertText = `Warning: ${rawPercent.toFixed(0)}% used`;
        }

        return `
            <div class="content-card budget-card">
                <div class="budget-header">
                    <h4>${escapeHtml(cat)}</h4>
                    <span>${formatMoney(spent)} / <strong>${formatMoney(limit)}</strong></span>
                </div>

                <div class="progress-track">
                    <div class="progress-fill ${statusClass}" style="width: ${barWidth}%;"></div>
                </div>

                <div class="budget-footer">
                    <span class="budget-status ${statusClass}">${escapeHtml(alertText)}</span>
                    <span>${rawPercent.toFixed(1)}%</span>
                </div>
            </div>
        `;
    }).join("");
}