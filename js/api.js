/* =========================================================
   LIVE CURRENCY EXCHANGE API (ទាញយកអត្រាប្តូរប្រាក់ពី Internet)
   ========================================================= */
const EXCHANGE_API_URL = "https://open.er-api.com/v6/latest/USD";
const RATES_STORAGE_KEY = "fintrack_exchange_rates";

// អត្រាបម្រុងទុក ប្រសិនបើបើកលើកដំបូងគ្មាន Internet
let exchangeRates = {
    USD: 1,
    KHR: 4050,
    THB: 34.5,
    EUR: 0.92
};

let currentCurrency = "USD";

const CURRENCY_SYMBOLS = {
    USD: "$",
    KHR: "៛",
    THB: "฿",
    EUR: "€"
};

/**
 * 1. ទាញយកអត្រាប្តូរប្រាក់ថ្មីបំផុតតាម fetch() & async/await
 */
async function fetchLiveExchangeRates() {
    try {
        const response = await fetch(EXCHANGE_API_URL);
        if (!response.ok) throw new Error("Network response was not ok");

        const data = await response.json();
        if (data && data.rates) {
            exchangeRates = {
                USD: 1,
                KHR: data.rates.KHR || 4050,
                THB: data.rates.THB || 34.5,
                EUR: data.rates.EUR || 0.92
            };
            // រក្សាទុកក្នុង LocalStorage ទុកប្រើពេល Offline
            localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(exchangeRates));
            console.log("Live Exchange Rates Loaded:", exchangeRates);
        }
    } catch (error) {
        console.warn("Using cached/fallback exchange rates (Offline mode):", error);
        const cached = localStorage.getItem(RATES_STORAGE_KEY);
        if (cached) {
            exchangeRates = JSON.parse(cached);
        }
    }
}

/**
 * 2. បម្លែងទឹកប្រាក់ពី USD ទៅជារូបិយប័ណ្ណដែល User បានជ្រើសរើស
 */
function formatMoney(amountInUSD) {
    const rate = exchangeRates[currentCurrency] || 1;
    const symbol = CURRENCY_SYMBOLS[currentCurrency] || "$";
    const converted = amountInUSD * rate;

    // សម្រាប់ប្រាក់រៀល (KHR) មិនបាច់បង្ហាញក្បៀសទសភាគទេ
    if (currentCurrency === "KHR") {
        return `${Math.round(converted).toLocaleString()} ${symbol}`;
    }

    return `${symbol}${converted.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}