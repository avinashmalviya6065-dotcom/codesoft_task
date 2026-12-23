# Ledger — Expense Tracker

Personal income and expense tracker made with HTML, CSS and vanilla JavaScript.

## Run
Open `index.html` in a modern browser. No build step or external dependency is required.

## Features
- Add income and expense transactions
- Edit and delete transactions
- Transaction date, category, amount and description
- Automatic income, expense and balance calculations
- Cash-flow chart grouped by month
- Expense breakdown by category
- Search and filter by category/type
- Responsive dashboard and LocalStorage persistence

## Currency
The interface uses Indian Rupees (INR). Change the `money()` formatter in `script.js` if you need another currency.

## Data
Transactions are saved in browser LocalStorage on the current device/browser. This is a front-end learning project, not a bank-connected accounting service.
