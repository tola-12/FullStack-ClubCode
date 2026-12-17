/* =========================================================
   LOCALSTORAGE MANAGER (រក្សាទុក និងផ្ទៀងផ្ទាត់ទិន្នន័យក្នុង Browser)
   ========================================================= */
const STORAGE_KEY = "fintrack_transactions_v1";

// ទិន្នន័យគំរូ សម្រាប់ប្រើពេលបើកកម្មវិធីលើកដំបូង ឬពេលចុច Reset Demo
const DEFAULT_TRANSACTIONS = [
    { id: 1, title: "Food & Dining", amount: 25.00, type: "expense", category: "Food", date: "2026-12-15", note: "Lunch with friends" },
    { id: 2, title: "Monthly Salary", amount: 1500.00, type: "income", category: "Salary", date: "2026-12-10", note: "December salary" },
    { id: 3, title: "Transportation", amount: 15.00, type: "expense", category: "Transport", date: "2026-12-08", note: "PassApp ride" },
    { id: 4, title: "Shopping", amount: 45.00, type: "expense", category: "Shopping", date: "2026-12-05", note: "Clothes" },
    { id: 5, title: "Freelance Web Project", amount: 350.00, type: "income", category: "Freelance", date: "2026-12-02", note: "Landing page design" }
];

/**
 * Normalize a single transaction record so calculations never break
 * on missing or malformed fields.
 */
function normalizeTransaction(item) {
    if (!item || typeof item !== "object") return null;

    const parsedAmount = Number(item.amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) return null;

    const validType = item.type === "income" || item.type === "expense" ? item.type : "expense";

    return {
        id: item.id ?? Date.now() + Math.random(),
        title: String(item.title ?? "Untitled").trim() || "Untitled",
        amount: parsedAmount,
        type: validType,
        category: String(item.category ?? "Other").trim() || "Other",
        date: String(item.date ?? "").trim(),
        note: String(item.note ?? "").trim()
    };
}

/**
 * Load transactions from LocalStorage; seed defaults if missing.
 */
function loadTransactionsFromStorage() {
    try {
        const rawData = localStorage.getItem(STORAGE_KEY);

        if (rawData === null) {
            const initial = DEFAULT_TRANSACTIONS.map(normalizeTransaction);
            saveTransactionsToStorage(initial);
            return initial;
        }

        const parsed = JSON.parse(rawData);
        if (!Array.isArray(parsed)) {
            return DEFAULT_TRANSACTIONS.map(normalizeTransaction);
        }

        return parsed
            .map(normalizeTransaction)
            .filter(Boolean);
    } catch (error) {
        console.error("Failed to load transactions from localStorage:", error);
        return DEFAULT_TRANSACTIONS.map(normalizeTransaction);
    }
}

/**
 * Save transactions array to LocalStorage.
 */
function saveTransactionsToStorage(transactionsList) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactionsList));
    } catch (error) {
        console.error("Failed to save transactions to localStorage:", error);
    }
}

/**
 * Restore default demo transactions.
 */
function resetStorageToDefault() {
    const freshCopy = DEFAULT_TRANSACTIONS.map(normalizeTransaction);
    saveTransactionsToStorage(freshCopy);
    return freshCopy;
}