/* =========================================================
   1. LOAD INITIAL TRANSACTIONS FROM LOCALSTORAGE
   ========================================================= */
let transactions = loadTransactionsFromStorage();

/* =========================================================
   2. HELPER: CATEGORY ICON
   ========================================================= */
function getCategoryIcon(category) {
    const icons = {
        Food: "🍔", Salary: "💼", Transport: "🚕",
        Shopping: "🛍️", Freelance: "💻", Bills: "🧾", Other: "💰"
    };
    return icons[category] || "💰";
}

/* =========================================================
   3. CALCULATE TOTALS (.filter & .reduce)
   ========================================================= */
function calculateFinancialSummary() {
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    return {
        totalBalance: totalIncome - totalExpense,
        totalIncome,
        totalExpense
    };
}

/* =========================================================
   4. RENDER DASHBOARD (Cards + Recent 4 Items)
   ========================================================= */
function renderDashboard() {
    const { totalBalance, totalIncome, totalExpense } = calculateFinancialSummary();

    document.getElementById("total-balance").textContent = `$${totalBalance.toFixed(2)}`;
    document.getElementById("total-income").textContent = `$${totalIncome.toFixed(2)}`;
    document.getElementById("total-expense").textContent = `$${totalExpense.toFixed(2)}`;

    const recentList = document.getElementById("recent-transactions-list");
    const recentItems = transactions.slice(0, 4);

    if (recentItems.length === 0) {
        recentList.innerHTML = `<p style="color: var(--text-muted); font-size: 14px;">No transactions yet.</p>`;
        return;
    }

    recentList.innerHTML = recentItems.map(item => {
        const isIncome = item.type === "income";
        return `
            <div class="transaction-item">
                <div class="transaction-icon">${getCategoryIcon(item.category)}</div>
                <div class="transaction-details">
                    <h4>${item.title}</h4>
                    <p>${item.date} • ${item.category}</p>
                </div>
                <strong class="${isIncome ? "income-amount" : "expense-amount"}">
                    ${isIncome ? "+" : "-"}$${item.amount.toFixed(2)}
                </strong>
            </div>
        `;
    }).join("");
}

/* =========================================================
   5. RENDER FULL TRANSACTIONS TABLE (ជាមួយ Search & Filter)
   ========================================================= */
function renderTransactionsTable() {
    const tableBody = document.getElementById("all-transactions-body");
    const searchQuery = document.getElementById("search-input").value.toLowerCase().trim();
    const typeFilter = document.getElementById("filter-type").value;
    const categoryFilter = document.getElementById("filter-category").value;

    const filtered = transactions.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchQuery) ||
                              (item.note && item.note.toLowerCase().includes(searchQuery));
        const matchesType = typeFilter === "all" || item.type === typeFilter;
        const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
        return matchesSearch && matchesType && matchesCategory;
    });

    if (filtered.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; color: var(--text-muted);">No matching transactions found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = filtered.map(item => {
        const isIncome = item.type === "income";
        return `
            <tr>
                <td>
                    <strong>${getCategoryIcon(item.category)} ${item.title}</strong>
                    <div style="font-size: 12px; color: var(--text-muted);">${item.note || ""}</div>
                </td>
                <td><span class="badge">${item.category}</span></td>
                <td>${item.date}</td>
                <td>
                    <strong class="${isIncome ? "income-amount" : "expense-amount"}">
                        ${isIncome ? "+" : "-"}$${item.amount.toFixed(2)}
                    </strong>
                </td>
                <td>
                    <button class="action-btn edit-btn" onclick="openEditModal(${item.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteTransaction(${item.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join("");
}

/* =========================================================
   6. ADD, EDIT & DELETE FUNCTIONS + SAVE TO LOCALSTORAGE
   ========================================================= */
function saveTransaction(transactionData, editId) {
    if (editId) {
        const index = transactions.findIndex(item => item.id === Number(editId));
        if (index !== -1) {
            transactions[index] = { id: Number(editId), ...transactionData };
        }
    } else {
        const newTransaction = {
            id: Date.now(),
            ...transactionData
        };
        transactions.unshift(newTransaction);
    }

    // រក្សាទុកចូល LocalStorage រាល់ពេលមានការផ្លាស់ប្តូរ!
    saveTransactionsToStorage(transactions);

    renderDashboard();
    renderTransactionsTable();
}

function deleteTransaction(id) {
    const confirmed = confirm("Are you sure you want to delete this transaction?");
    if (!confirmed) return;

    transactions = transactions.filter(item => item.id !== id);

    // រក្សាទុកចូល LocalStorage បន្ទាប់ពីលុប!
    saveTransactionsToStorage(transactions);

    renderDashboard();
    renderTransactionsTable();
}