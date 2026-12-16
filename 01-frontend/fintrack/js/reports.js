/* =========================================================
   REPORTS & VISUAL CHARTS (ប្រើប្រាស់ Chart.js)
   ========================================================= */
let dashboardChartInstance = null;
let categoryChartInstance = null;

/**
 * 1. គូរ Bar Chart លើ Dashboard (Income vs Expenses vs Balance)
 */
function renderDashboardChart() {
    const canvas = document.getElementById("dashboard-chart");
    if (!canvas) return;

    const { totalBalance, totalIncome, totalExpense } = calculateFinancialSummary();
    const rate = exchangeRates[currentCurrency] || 1;

    // លុប Chart ចាស់ចោលសិន មុននឹងគូរថ្មី (ការពារកុំឱ្យជាន់គ្នា)
    if (dashboardChartInstance) {
        dashboardChartInstance.destroy();
    }

    dashboardChartInstance = new Chart(canvas, {
        type: "bar",
        data: {
            labels: ["Total Income", "Total Expenses", "Net Balance"],
            datasets: [{
                label: `Amount (${currentCurrency})`,
                data: [
                    totalIncome * rate,
                    totalExpense * rate,
                    totalBalance * rate
                ],
                backgroundColor: [
                    "rgba(22, 163, 74, 0.8)",   // បៃតង (Income)
                    "rgba(239, 68, 68, 0.8)",   // ក្រហម (Expense)
                    "rgba(59, 130, 246, 0.8)"   // ខៀវ (Balance)
                ],
                borderRadius: 8,
                barThickness: 48
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { beginAtZero: true }
            }
        }
    });
}

/**
 * 2. គូរ Doughnut Chart លើទំព័រ Reports (ចំណាយតាមប្រភេទនីមួយៗ)
 */
function renderCategoryChart() {
    const canvas = document.getElementById("category-chart");
    if (!canvas) return;

    const rate = exchangeRates[currentCurrency] || 1;

    // បូកសរុបចំណាយតាម Category នីមួយៗដោយប្រើ .reduce()
    const expenseTotals = transactions
        .filter(t => t.type === "expense")
        .reduce((acc, item) => {
            acc[item.category] = (acc[item.category] || 0) + (item.amount * rate);
            return acc;
        }, {});

    const labels = Object.keys(expenseTotals);
    const values = Object.values(expenseTotals);

    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }

    categoryChartInstance = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: labels.length ? labels : ["No Expenses Yet"],
            datasets: [{
                data: values.length ? values : [1],
                backgroundColor: [
                    "#3b82f6", "#ef4444", "#f59e0b",
                    "#10b981", "#8b5cf6", "#ec4899"
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });

    renderFinancialInsights(expenseTotals);
}

/**
 * 3. បង្ហាញការវិភាគសង្ខេប (Savings Rate & Highest Expense Category)
 */
function renderFinancialInsights(expenseTotals) {
    const container = document.getElementById("financial-insights");
    if (!container) return;

    const { totalIncome, totalExpense } = calculateFinancialSummary();
    const savingsRate = totalIncome > 0
        ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)
        : 0;

    // រកមើលប្រភេទចំណាយដែលអស់លុយច្រើនជាងគេ
    let topCategory = "None";
    let topAmount = 0;
    for (const [cat, amount] of Object.entries(expenseTotals)) {
        if (amount > topAmount) {
            topAmount = amount;
            topCategory = cat;
        }
    }

    container.innerHTML = `
        <div class="insight-item">
            <span>Savings Rate</span>
            <strong style="color: var(--success);">${savingsRate}% of income saved</strong>
        </div>
        <div class="insight-item">
            <span>Highest Spending Category</span>
            <strong>${topCategory} (${topCategory !== "None" ? getCategoryIcon(topCategory) : "-"})</strong>
        </div>
        <div class="insight-item">
            <span>Total Recorded Transactions</span>
            <strong>${transactions.length} entries</strong>
        </div>
    `;
}

/**
 * 4. Function រួមសម្រាប់អាប់ដេត Charts ទាំងអស់ក្នុងពេលតែមួយ
 */
function renderAllCharts() {
    renderDashboardChart();
    renderCategoryChart();
}