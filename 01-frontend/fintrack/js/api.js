/* =========================================================
   LIVE CURRENCY EXCHANGE API (ទាញអត្រាប្តូរប្រាក់ពី API និង Cache ទុកពេល Offline)
   ========================================================= */
const EXCHANGE_API_URL = "https://open.er-api.com/v6/latest/USD";
const RATES_STORAGE_KEY = "fintrack_exchange_rates";

// អត្រាបម្រុងទុក (Fallback rates) មុនពេល API ឆ្លើយតប ឬពេលគ្មាន Internet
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
 * Fetch latest USD exchange rates and cache them in LocalStorage.
 */
async function fetchLiveExchangeRates() {
    try {
        const response = await fetch(EXCHANGE_API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
        }

        const data = await response.json();
        if (data && data.rates) {
            const khr = Number(data.rates.KHR);
            const thb = Number(data.rates.THB);
            const eur = Number(data.rates.EUR);

            exchangeRates = {
                USD: 1,
                KHR: Number.isFinite(khr) && khr > 0 ? khr : exchangeRates.KHR,
                THB: Number.isFinite(thb) && thb > 0 ? thb : exchangeRates.THB,
                EUR: Number.isFinite(eur) && eur > 0 ? eur : exchangeRates.EUR
            };

            localStorage.setItem(RATES_STORAGE_KEY, JSON.stringify(exchangeRates));
        }
    } catch (error) {
        console.warn("Using cached/fallback exchange rates:", error);
        try {
            const cached = localStorage.getItem(RATES_STORAGE_KEY);
            if (cached) {
                const parsedRates = JSON.parse(cached);
                if (parsedRates && typeof parsedRates === "object") {
                    exchangeRates = {
                        USD: 1,
                        KHR: Number(parsedRates.KHR) > 0 ? Number(parsedRates.KHR) : exchangeRates.KHR,
                        THB: Number(parsedRates.THB) > 0 ? Number(parsedRates.THB) : exchangeRates.THB,
                        EUR: Number(parsedRates.EUR) > 0 ? Number(parsedRates.EUR) : exchangeRates.EUR
                    };
                }
            }
        } catch (cacheError) {
            console.warn("Could not read cached exchange rates:", cacheError);
        }
    }
}

/**
 * Convert an amount in USD to the active currency and format it cleanly.
 */
function formatMoney(amountInUSD) {
    const numericAmount = Number.isFinite(Number(amountInUSD)) ? Number(amountInUSD) : 0;
    const rate = exchangeRates[currentCurrency] || 1;
    const symbol = CURRENCY_SYMBOLS[currentCurrency] || "$";
    const converted = numericAmount * rate;

    // KHR uses whole riel without decimal places
    if (currentCurrency === "KHR") {
        return `${Math.round(converted).toLocaleString()} ${symbol}`;
    }

    return `${symbol}${converted.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}
