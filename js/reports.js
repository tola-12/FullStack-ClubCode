/* =========================================================
   REPORTS & VISUAL CHARTS (ក្រាហ្វិក Chart.js និងការវិភាគសង្ខេប)
   ========================================================= */
let dashboardChartInstance = null;
let categoryChartInstance = null;

/**
 * ច្រោះប្រតិបត្តិការតាមរយៈពេលដែលបានជ្រើសរើស ("week", "month", ឬ "year")។
 * Filter transactions by selected period ("week", "month", or "year").
 */
function getTransactionsByPeriod(period) {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();

    return transactions.filter((item) => {
        if (!item.date) return false;

        // Parse YYYY-MM-DD safely in local time
        const itemDate = new Date(`${item.date}T00:00:00`);
        if (Number.isNaN(itemDate.getTime())) return false;

        if (period === "week") {
            const weekAgo = new Date(now);
            weekAgo.setHours(0, 0, 0, 0);
            weekAgo.setDate(weekAgo.getDate() - 7);
            return itemDate >= weekAgo && itemDate <= now;
        }

        if (period === "month") {
            return itemDate.getFullYear() === currentYear && itemDate.getMonth() === currentMonth;
        }

        if (period === "year") {
            return itemDate.getFullYear() === currentYear;
        }

        return true;
    });
}

/**
 * Pick axis and grid colors matching Light or Dark Mode.
 */
function getChartThemeColors() {
    const isDark = document.body.classList.contains("dark-mode");
    return {
        textColor: isDark ? "#cbd5e1" : "#475569",
        gridColor: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(100, 116, 139, 0.16)"
    };
}

/**
 * Render Bar Chart on Dashboard: Income vs Expenses vs Net Balance
 * for the active period.
 */
function renderDashboardChart() {
    const canvas = document.getElementById("dashboard-chart");
    if (!canvas || typeof Chart === "undefined") return;

    const periodSelect = document.getElementById("chart-period");
    const period = periodSelect ? periodSelect.value : "month";
    const periodTransactions = getTransactionsByPeriod(period);

    const totalIncome = periodTransactions
        .filter((t) => t.type === "income")
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const totalExpense = periodTransactions
        .filter((t) => t.type === "expense")
        .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    const netBalance = totalIncome - totalExpense;
    const rate = exchangeRates[currentCurrency] || 1;
    const { textColor, gridColor } = getChartThemeColors();

    // Destroy previous instance before recreating to avoid overlapping canvases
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
                    netBalance * rate
                ],
                backgroundColor: [
                    "rgba(21, 128, 61, 0.85)",
                    "rgba(220, 38, 38, 0.85)",
                    "rgba(37, 99, 235, 0.85)"
                ],
                borderRadius: 8,
                barThickness: 44
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    ticks: { color: textColor },
                    grid: { display: false }
                },
                y: {
                    beginAtZero: true,
                    ticks: { color: textColor },
                    grid: { color: gridColor }
                }
            }
        }
    });
}

/**
 * Render Doughnut Chart on Reports view showing expenses by category.
 */
function renderCategoryChart() {
    const canvas = document.getElementById("category-chart");
    if (!canvas || typeof Chart === "undefined") return;

    const rate = exchangeRates[currentCurrency] || 1;
    const { textColor } = getChartThemeColors();

    const expenseTotals = transactions
        .filter((t) => t.type === "expense")
        .reduce((acc, item) => {
            const amount = Number(item.amount) || 0;
            acc[item.category] = (acc[item.category] || 0) + (amount * rate);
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
                    "#2563eb",
                    "#dc2626",
                    "#d97706",
                    "#15803d",
                    "#7c3aed",
                    "#0891b2",
                    "#db2777"
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom",
                    labels: { color: textColor }
                }
            }
        }
    });

    renderFinancialInsights(expenseTotals);
}

/**
 * Render key summary metrics alongside the category chart.
 */
function renderFinancialInsights(expenseTotals) {
    const container = document.getElementById("financial-insights");
    if (!container) return;

    const { totalIncome, totalExpense } = calculateFinancialSummary();
    const savingsRate = totalIncome > 0
        ? (((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)
        : "0.0";

    let topCategory = "None";
    let topAmount = 0;

    for (const [cat, amount] of Object.entries(expenseTotals)) {
        if (amount > topAmount) {
            topAmount = amount;
            topCategory = cat;
        }
    }

    const topCategoryLabel = topCategory !== "None"
        ? `${getCategoryIconHtml(topCategory)} <span>${escapeHtml(topCategory)}</span>`
        : "None";

    container.innerHTML = `
        <div class="insight-item">
            <span>Savings Rate</span>
            <strong class="income-amount">${escapeHtml(savingsRate)}% of income saved</strong>
        </div>
        <div class="insight-item">
            <span>Highest Spending Category</span>
            <strong>${topCategoryLabel}</strong>
        </div>
        <div class="insight-item">
            <span>Total Recorded Transactions</span>
            <strong>${transactions.length} entries</strong>
        </div>
    `;
}

/**
 * Refresh both Dashboard and Reports charts.
 */
function renderAllCharts() {
    renderDashboardChart();
    renderCategoryChart();
}