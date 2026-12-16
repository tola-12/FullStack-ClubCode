# FinTrack — Personal Finance & Expense Management System

A responsive Single-Page Application (SPA) built with **Vanilla JavaScript (ES6+)**, **HTML5**, and **CSS3** to help users track income, manage expenses, set category budgets, visualize spending trends, and convert currencies in real time.

## Key Features
- **Interactive Financial Dashboard:** Real-time calculation of Total Balance, Total Income, Total Expenses, and Monthly Budget using `.filter()` and `.reduce()`.
- **Full Transaction CRUD:** Add, edit, and delete transactions via a unified modal form with instant search and multi-criteria filtering (by keyword, type, and category).
- **Budget Planner & Alerts:** Set spending limits per category with dynamic progress bars and automatic warnings (`Safe`, `80%+ Warning`, and `Over Budget`).
- **Live Currency Exchange API:** Fetches real-time exchange rates (`USD`, `KHR`, `THB`, `EUR`) using `fetch()` and `async/await` with offline `localStorage` fallback.
- **Visual Analytics (Chart.js):** Dynamic Bar Chart (Income vs. Expenses) and Doughnut Chart (Category Breakdown) with savings rate insights.
- **Data Persistence & Dark Mode:** Stores all transactions, budgets, and theme preferences locally in the browser using `localStorage`.

## Tech Stack
- **Frontend:** HTML5, CSS3 (Grid, Flexbox, CSS Variables, Responsive Media Queries), Vanilla JavaScript (ES6+)
- **Data Visualization:** Chart.js
- **External API:** Open Exchange Rates API (`open.er-api.com`)
- **Storage:** Browser `localStorage`

## Project Structure
```text
fintrack/
├── index.html          # Main SPA entry point & modal structure
├── css/
│   ├── style.css       # Core SaaS dashboard styling & Dark Mode variables
│   └── responsive.css  # Tablet & mobile breakpoints
├── js/
│   ├── storage.js      # LocalStorage persistence layer
│   ├── api.js          # Live currency exchange rate fetcher & formatter
│   ├── budgets.js      # Category budget limits & progress calculations
│   ├── transactions.js # CRUD logic, filtering, and dashboard rendering
│   ├── reports.js      # Chart.js visualizations & financial insights
│   └── app.js          # SPA routing, modal controls & event listeners
└── README.md


How to Run Locally
Clone the repository:

Bash
git clone [https://github.com/tola-12/FullStack-ClubCode.git](https://github.com/tola-12/FullStack-ClubCode.git)
Open 01-frontend/fintrack/index.html using VS Code Live Server (or any local HTTP server).


---

### 3. Push កូដចុងក្រោយ និងបង្ហោះ Online (GitHub Pages Deployment)

1. **Push ការងារ Phase 7 ទាំងអស់ទៅ GitHub** (ឈរនៅ `ClubCode-FullStack`)៖
   ```bash
   git add 01-frontend/fintrack/
   git commit -m "Complete Phase 7: Dark mode, settings, and project README"
   git push origin main