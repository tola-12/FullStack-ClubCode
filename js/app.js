/* =========================================================
   1. PAGE HEADERS DATA
   ========================================================= */
const pageHeaders = {
    dashboard: { title: "Dashboard", subtitle: "Welcome back! Here's your financial overview." },
    transactions: { title: "Transactions", subtitle: "View, search, and manage all your income and expenses." },
    budgets: { title: "Budgets", subtitle: "Plan your monthly spending limits by category." },
    reports: { title: "Reports", subtitle: "Analyze your income vs expenses visually." },
    settings: { title: "Settings", subtitle: "Manage your FinTrack preferences and data." }
};

/* =========================================================
   2. SPA NAVIGATION
   ========================================================= */
function switchSection(targetId) {
    document.querySelectorAll(".page-section").forEach(sec => sec.hidden = true);

    const targetSection = document.getElementById(targetId);
    if (targetSection) targetSection.hidden = false;

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.target === targetId);
    });

    if (pageHeaders[targetId]) {
        document.getElementById("page-title").textContent = pageHeaders[targetId].title;
        document.getElementById("page-subtitle").textContent = pageHeaders[targetId].subtitle;
    }
}

/* =========================================================
   3. MODAL CONTROLS (បើក/បិទ Modal សម្រាប់ Add និង Edit)
   ========================================================= */
const modal = document.getElementById("transaction-modal");
const form = document.getElementById("transaction-form");

function openAddModal() {
    form.reset();
    document.getElementById("transaction-id").value = "";
    document.getElementById("modal-title").textContent = "Add New Transaction";
    // កំណត់ថ្ងៃនេះជា default
    document.getElementById("trans-date").value = new Date().toISOString().split("T")[0];
    modal.hidden = false;
}

function openEditModal(id) {
    const item = transactions.find(t => t.id === id);
    if (!item) return;

    document.getElementById("transaction-id").value = item.id;
    document.getElementById("trans-type").value = item.type;
    document.getElementById("trans-title").value = item.title;
    document.getElementById("trans-amount").value = item.amount;
    document.getElementById("trans-category").value = item.category;
    document.getElementById("trans-date").value = item.date;
    document.getElementById("trans-note").value = item.note || "";

    document.getElementById("modal-title").textContent = "Edit Transaction";
    modal.hidden = false;
}

function closeModal() {
    modal.hidden = true;
}

/* =========================================================
   4. INITIALIZE APP & EVENT LISTENERS
   ========================================================= */
document.addEventListener("DOMContentLoaded", () => {
    // 1. Navigation links
    document.querySelectorAll("[data-target]").forEach(trigger => {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            switchSection(trigger.dataset.target);
        });
    });

    // 2. Open / Close Modal buttons
    document.getElementById("open-transaction-modal").addEventListener("click", openAddModal);
    document.getElementById("open-transaction-modal-2").addEventListener("click", openAddModal);
    document.getElementById("close-modal-btn").addEventListener("click", closeModal);
    document.getElementById("cancel-modal-btn").addEventListener("click", closeModal);

    // 3. Submit Add/Edit Form
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const editId = document.getElementById("transaction-id").value;
        const transactionData = {
            type: document.getElementById("trans-type").value,
            title: document.getElementById("trans-title").value.trim(),
            amount: parseFloat(document.getElementById("trans-amount").value),
            category: document.getElementById("trans-category").value,
            date: document.getElementById("trans-date").value,
            note: document.getElementById("trans-note").value.trim()
        };

        saveTransaction(transactionData, editId);
        closeModal();
    });

    // 4. Search & Filter Listeners
    document.getElementById("search-input").addEventListener("input", renderTransactionsTable);
    document.getElementById("filter-type").addEventListener("change", renderTransactionsTable);
    document.getElementById("filter-category").addEventListener("change", renderTransactionsTable);

    // 5. Render Initial UI
    renderDashboard();
    renderTransactionsTable();
});