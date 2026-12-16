/* =========================================================
   LOCALSTORAGE MANAGER (រក្សាទុក និងទាញយកទិន្នន័យពី Browser)
   ========================================================= */
const STORAGE_KEY = "fintrack_transactions_v1";

// ទិន្នន័យគំរូ សម្រាប់ប្រើតែពេលបើកកម្មវិធីលើកដំបូងប៉ុណ្ណោះ
const DEFAULT_TRANSACTIONS = [
    { id: 1, title: "Food & Dining", amount: 25.00, type: "expense", category: "Food", date: "2026-12-15", note: "Lunch with friends" },
    { id: 2, title: "Monthly Salary", amount: 1500.00, type: "income", category: "Salary", date: "2026-12-10", note: "December salary" },
    { id: 3, title: "Transportation", amount: 15.00, type: "expense", category: "Transport", date: "2026-12-08", note: "PassApp ride" },
    { id: 4, title: "Shopping", amount: 45.00, type: "expense", category: "Shopping", date: "2026-12-05", note: "Clothes" },
    { id: 5, title: "Freelance Web Project", amount: 350.00, type: "income", category: "Freelance", date: "2026-12-02", note: "Landing page design" }
];

/**
 * 1. ទាញយកប្រតិបត្តិការទាំងអស់ពី LocalStorage
 */
function loadTransactionsFromStorage() {
    try {
        const rawData = localStorage.getItem(STORAGE_KEY);

        // បើមិនទាន់មានទិន្នន័យសោះ (បើកលើកដំបូង) ឱ្យប្រើទិន្នន័យគំរូ និងរក្សាទុក
        if (rawData === null) {
            saveTransactionsToStorage(DEFAULT_TRANSACTIONS);
            return [...DEFAULT_TRANSACTIONS];
        }

        // បំប្លែង JSON String ត្រឡប់ទៅជា Array វិញ
        return JSON.parse(rawData);
    } catch (error) {
        console.error("Failed to load transactions from localStorage:", error);
        return [...DEFAULT_TRANSACTIONS];
    }
}

/**
 * 2. រក្សាទុក Array ប្រតិបត្តិការចូល LocalStorage
 */
function saveTransactionsToStorage(transactionsList) {
    try {
        const jsonString = JSON.stringify(transactionsList);
        localStorage.setItem(STORAGE_KEY, jsonString);
    } catch (error) {
        console.error("Failed to save transactions to localStorage:", error);
    }
}

/**
 * 3. កំណត់ទិន្នន័យឡើងវិញទៅជាទិន្នន័យគំរូដើម (សម្រាប់ប៊ូតុង Reset ក្នុង Settings)
 */
function resetStorageToDefault() {
    saveTransactionsToStorage(DEFAULT_TRANSACTIONS);
    return [...DEFAULT_TRANSACTIONS];
}