/* =========================================================
   CSV EXPORT (ទាញយកទិន្នន័យប្រតិបត្តិការជា File .csv)
   ========================================================= */

/**
 * Escape a single CSV cell so commas, quotes, or newlines stay intact.
 */
function escapeCsvCell(value) {
    const str = String(value ?? "");
    if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

/**
 * Download currently recorded transactions as a CSV file.
 */
function exportTransactionsToCSV() {
    if (!Array.isArray(transactions) || transactions.length === 0) {
        if (typeof Swal !== "undefined") {
            Swal.fire({
                title: "Nothing to Export",
                text: "No transactions available to export.",
                icon: "info",
                confirmButtonText: "OK",
                customClass: {
                    popup: "fintrack-swal",
                    confirmButton: "fintrack-swal-confirm"
                },
                buttonsStyling: false
            });
        } else {
            alert("No transactions available to export.");
        }
        return;
    }

    const headers = ["ID", "Title", "Type", "Category", "Date", "Amount (USD)", "Note"];
    const rows = transactions.map((item) => [
        item.id,
        item.title,
        item.type,
        item.category,
        item.date,
        Number(item.amount).toFixed(2),
        item.note || ""
    ]);

    const csvContent = [headers, ...rows]
        .map((row) => row.map(escapeCsvCell).join(","))
        .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    const today = new Date().toISOString().split("T")[0];
    link.href = url;
    link.download = `fintrack-transactions-${today}.csv`;
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    if (typeof Swal !== "undefined") {
        Swal.fire({
            title: "Exported",
            text: `Downloaded fintrack-transactions-${today}.csv`,
            icon: "success",
            timer: 1500,
            showConfirmButton: false,
            customClass: {
                popup: "fintrack-swal"
            }
        });
    }
}

/**
 * Bind CSV export button click handler.
 */
function initExport() {
    const exportCsvBtn = document.getElementById("export-csv-btn");
    if (exportCsvBtn) {
        exportCsvBtn.addEventListener("click", exportTransactionsToCSV);
    }
}
