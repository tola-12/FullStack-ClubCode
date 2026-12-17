/* =========================================================
   TRANSACTIONS MODULE (ទិន្នន័យ សង្ខេប តារាង និង CRUD)
   ========================================================= */
let transactions = loadTransactionsFromStorage();

/**
 * បំប្លែងតួអក្សរ HTML ពិសេសៗ ដើម្បីការពារ XSS មុនពេលបង្ហាញក្នុង DOM។
 * Escape HTML special characters before rendering user input.
 */
function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Return Font Awesome icon markup for each transaction category.
 */
function getCategoryIconHtml(category) {
  const icons = {
    Food: '<i class="fa-solid fa-utensils" aria-hidden="true"></i>',
    Salary: '<i class="fa-solid fa-sack-dollar" aria-hidden="true"></i>',
    Transport: '<i class="fa-solid fa-car" aria-hidden="true"></i>',
    Shopping: '<i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>',
    Freelance: '<i class="fa-solid fa-laptop-code" aria-hidden="true"></i>',
    Bills: '<i class="fa-solid fa-file-invoice-dollar" aria-hidden="true"></i>',
    Other: '<i class="fa-solid fa-coins" aria-hidden="true"></i>',
  };
  return icons[category] || '<i class="fa-solid fa-wallet" aria-hidden="true"></i>';
}

/**
 * Keep short code helper available if needed by reports or other helpers.
 */
function getCategoryBadgeCode(category) {
  const codes = {
    Food: "FD",
    Salary: "SAL",
    Transport: "TRN",
    Shopping: "SHP",
    Freelance: "FRL",
    Bills: "BIL",
    Other: "OTH",
  };
  return codes[category] || "FIN";
}

/**
 * Compute all-time balance, income, and expense totals.
 */
function calculateFinancialSummary() {
  const totalIncome = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  const totalExpense = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  return {
    totalBalance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
  };
}

/**
 * Render summary cards and the 4 most recent transactions on Dashboard.
 */
function renderDashboard() {
  const { totalBalance, totalIncome, totalExpense } =
    calculateFinancialSummary();

  const incomeCount = transactions.filter((item) => item.type === "income").length;
  const expenseCount = transactions.filter((item) => item.type === "expense").length;

  document.getElementById("total-balance").textContent =
    formatMoney(totalBalance);
  document.getElementById("total-income").textContent =
    formatMoney(totalIncome);
  document.getElementById("total-expense").textContent =
    formatMoney(totalExpense);
  document.getElementById("monthly-budget").textContent = formatMoney(
    getTotalMonthlyBudget(),
  );

  const incomeCountEl = document.getElementById("income-count");
  const expenseCountEl = document.getElementById("expense-count");
  if (incomeCountEl) {
    incomeCountEl.textContent = `${incomeCount} income ${incomeCount === 1 ? "entry" : "entries"}`;
  }
  if (expenseCountEl) {
    expenseCountEl.textContent = `${expenseCount} expense ${expenseCount === 1 ? "entry" : "entries"}`;
  }

  const recentList = document.getElementById("recent-transactions-list");
  if (!recentList) return;

  const recentItems = transactions.slice(0, 4);
  if (recentItems.length === 0) {
    recentList.innerHTML = `<p class="setting-help-text">No transactions recorded yet.</p>`;
    return;
  }

  recentList.innerHTML = recentItems
    .map((item) => {
      const isIncome = item.type === "income";
      return `
        <div class="transaction-item">
          <div class="transaction-icon">${getCategoryIconHtml(item.category)}</div>
          <div class="transaction-details">
            <h4>${escapeHtml(item.title)}</h4>
            <p>${escapeHtml(item.date)} - ${escapeHtml(item.category)}</p>
          </div>
          <strong class="${isIncome ? "income-amount" : "expense-amount"}">
            ${isIncome ? "+" : "-"}${formatMoney(item.amount)}
          </strong>
        </div>
      `;
    })
    .join("");
}

/**
 * Render full transactions table using current search and filter inputs.
 */
function renderTransactionsTable() {
  const tableBody = document.getElementById("all-transactions-body");
  if (!tableBody) return;

  const searchQuery = document
    .getElementById("search-input")
    .value.toLowerCase()
    .trim();
  const typeFilter = document.getElementById("filter-type").value;
  const categoryFilter = document.getElementById("filter-category").value;

  const filtered = transactions.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery) ||
      (item.note && item.note.toLowerCase().includes(searchQuery));
    const matchesType = typeFilter === "all" || item.type === typeFilter;
    const matchesCategory =
      categoryFilter === "all" || item.category === categoryFilter;
    return matchesSearch && matchesType && matchesCategory;
  });

  if (filtered.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="5" class="empty-table-cell">No matching transactions found.</td></tr>`;
    return;
  }

  tableBody.innerHTML = filtered
    .map((item) => {
      const isIncome = item.type === "income";
      const noteMarkup = item.note
        ? `<div class="setting-help-text">${escapeHtml(item.note)}</div>`
        : "";

      return `
        <tr>
          <td>
            <strong>${escapeHtml(item.title)}</strong>
            ${noteMarkup}
          </td>
          <td><span class="badge">${escapeHtml(item.category)}</span></td>
          <td>${escapeHtml(item.date)}</td>
          <td>
            <strong class="${isIncome ? "income-amount" : "expense-amount"}">
              ${isIncome ? "+" : "-"}${formatMoney(item.amount)}
            </strong>
          </td>
          <td>
            <button type="button" class="action-btn edit-btn" onclick="openEditModal(${item.id})">
              <i class="fa-solid fa-pen" aria-hidden="true"></i>
              <span>Edit</span>
            </button>
            <button type="button" class="action-btn delete-btn" onclick="deleteTransaction(${item.id})">
              <i class="fa-solid fa-trash" aria-hidden="true"></i>
              <span>Delete</span>
            </button>
          </td>
        </tr>
      `;
    })
    .join("");
}

/**
 * Add a new transaction or update an existing one by ID.
 */
function saveTransaction(transactionData, editId) {
  const normalized = normalizeTransaction(transactionData);
  if (!normalized) return;

  if (editId) {
    const index = transactions.findIndex((item) => String(item.id) === String(editId));
    if (index !== -1) {
      transactions[index] = { ...normalized, id: transactions[index].id };
    }
  } else {
    transactions.unshift({ ...normalized, id: Date.now() });
  }

  saveTransactionsToStorage(transactions);

  renderDashboard();
  renderTransactionsTable();
  if (typeof renderBudgets === "function") renderBudgets();
  if (typeof renderAllCharts === "function") renderAllCharts();
}

/**
 * Delete a transaction after SweetAlert2 confirmation.
 */
async function deleteTransaction(id) {
  let confirmed = false;

  if (typeof Swal !== "undefined") {
    const result = await Swal.fire({
      title: "Delete Transaction?",
      text: "This record will be removed from your local storage.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
      reverseButtons: true,
      customClass: {
        popup: "fintrack-swal",
        confirmButton: "fintrack-swal-confirm",
        cancelButton: "fintrack-swal-cancel",
      },
      buttonsStyling: false,
    });
    confirmed = Boolean(result.isConfirmed);
  } else {
    confirmed = confirm("Are you sure you want to delete this transaction?");
  }

  if (!confirmed) return;

  transactions = transactions.filter((item) => String(item.id) !== String(id));
  saveTransactionsToStorage(transactions);

  renderDashboard();
  renderTransactionsTable();
  if (typeof renderBudgets === "function") renderBudgets();
  if (typeof renderAllCharts === "function") renderAllCharts();

  if (typeof Swal !== "undefined") {
    Swal.fire({
      title: "Deleted",
      text: "The transaction has been removed.",
      icon: "success",
      timer: 1400,
      showConfirmButton: false,
      customClass: {
        popup: "fintrack-swal",
      },
    });
  }
}
