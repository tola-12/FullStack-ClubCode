/* =========================================================
   BUDGET MANAGEMENT SYSTEM (គ្រប់គ្រងកញ្ចប់ថវិកា និងការព្រមាន)
   ========================================================= */
const BUDGET_STORAGE_KEY = "fintrack_budgets_v1";

const DEFAULT_BUDGETS = {
    Food: 200,
    Transport: 80,
    Shopping: 150,
    Bills: 120,
    Other: 100
};

// ទាញយកថវិកាពី LocalStorage
let categoryBudgets = JSON.parse(localStorage.getItem(BUDGET_STORAGE_KEY)) || { ...DEFAULT_BUDGETS };

function saveBudgetsToStorage() {
    localStorage.setItem(BUDGET_STORAGE_KEY, JSON.stringify(categoryBudgets));
}

/**
 * គណនាថវិកាសរុបប្រចាំខែ (Monthly Budget Card លើ Dashboard)
 */
function getTotalMonthlyBudget() {
    return Object.values(categoryBudgets).reduce((sum, val) => sum + val, 0);
}

/**
 * កំណត់ ឬកែប្រែថវិកាសម្រាប់ Category ណាមួយ
 */
function setCategoryBudget(category, limitAmount) {
    categoryBudgets[category] = Number(limitAmount);
    saveBudgetsToStorage();
    renderBudgets();
    renderDashboard();
}

/**
 * បង្ហាញ Progress Bars និង Status Alerts លើទំព័រ Budgets
 */
function renderBudgets() {
    const container = document.getElementById("budgets-list");
    if (!container) return;

    const categories = Object.keys(categoryBudgets);

    container.innerHTML = categories.map(cat => {
        const limit = categoryBudgets[cat];

        // គណនាចំណាយសរុបសម្រាប់ Category នេះពី Array transactions
        const spent = transactions
            .filter(t => t.type === "expense" && t.category === cat)
            .reduce((sum, t) => sum + t.amount, 0);

        const rawPercent = limit > 0 ? (spent / limit) * 100 : 0;
        const barWidth = Math.min(rawPercent, 100); // កុំឱ្យរបារលៀនចេញក្រៅប្រអប់ 100%

        // កំណត់ពណ៌ និងសារព្រមានតាមកម្រិតចំណាយ
        let statusClass = "safe";
        let alertText = `${(100 - rawPercent).toFixed(0)}% remaining`;

        if (rawPercent > 100) {
            statusClass = "danger";
            alertText = `⚠️ Over budget by ${formatMoney(spent - limit)}!`;
        } else if (rawPercent >= 80) {
            statusClass = "warning";
            alertText = `⚡ Warning: ${rawPercent.toFixed(0)}% used!`;
        }

        return `
            <div class="content-card budget-card">
                <div class="budget-header">
                    <h4>${getCategoryIcon(cat)} ${cat}</h4>
                    <span>${formatMoney(spent)} / <strong>${formatMoney(limit)}</strong></span>
                </div>

                <div class="progress-track">
                    <div class="progress-fill ${statusClass}" style="width: ${barWidth}%;"></div>
                </div>

                <div class="budget-footer">
                    <span class="budget-status ${statusClass}">${alertText}</span>
                    <span>${rawPercent.toFixed(1)}%</span>
                </div>
            </div>
        `;
    }).join("");
}