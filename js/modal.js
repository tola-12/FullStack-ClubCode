/* =========================================================
   MODAL CONTROLS (គ្រប់គ្រងផ្ទាំង Popup បន្ថែម និងកែប្រែប្រតិបត្តិការ)
   ========================================================= */
let modal = null;
let form = null;

function openAddModal() {
    form.reset();
    document.getElementById("transaction-id").value = "";
    document.getElementById("modal-title").textContent = "Add New Transaction";
    document.getElementById("trans-date").value = new Date().toISOString().split("T")[0];
    modal.hidden = false;
}

function openEditModal(id) {
    const item = transactions.find((t) => String(t.id) === String(id));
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

/**
 * Bind modal open, close, backdrop, Escape, and form submit events.
 */
function initModal() {
    modal = document.getElementById("transaction-modal");
    form = document.getElementById("transaction-form");
    if (!modal || !form) return;

    document.getElementById("open-transaction-modal").addEventListener("click", openAddModal);
    document.getElementById("open-transaction-modal-2").addEventListener("click", openAddModal);
    document.getElementById("close-modal-btn").addEventListener("click", closeModal);
    document.getElementById("cancel-modal-btn").addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && !modal.hidden) closeModal();
    });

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
}
