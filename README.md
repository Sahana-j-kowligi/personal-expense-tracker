# Personal Expense Tracker

A full-stack personal finance tracker built with Python, Flask, SQLite, HTML, CSS and JavaScript. Record income and expenses, categorize transactions, and see your current balance at a glance.

## Features
- Add income and expense transactions.
- Categorize transactions and optionally add descriptions.
- View total income, total expenses and current balance.
- Review monthly income, expenses and net totals.
- Compare income and expenses across the last six months.
- See a category-wise breakdown of monthly spending.
- Filter transactions by income or expense.
- Delete transactions.
- Export all transactions to a spreadsheet-friendly CSV file.
- Store data locally in SQLite.

## Tech stack
- Backend: Python and Flask
- Database: SQLite
- Frontend: HTML, CSS and vanilla JavaScript

## Run locally
1. Install Python 3.10 or later.
2. Clone this repository and open its folder in a terminal.
3. Create and activate a virtual environment:

   **Windows PowerShell**
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   ```

   **macOS/Linux**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
5. Start the app:
   ```bash
   python app.py
   ```
6. Open http://127.0.0.1:5000 in your browser.

The SQLite database is created automatically in the local `instance/` folder. It is excluded from Git.

## Project structure
```text
personal-expense-tracker/
├── app.py
├── database.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── app.js
    └── style.css
```

## Planned improvements
- Edit existing transactions.
- Category budget limits.

## Disclaimer
This is an educational portfolio project. It is not a banking application and does not connect to bank accounts or process payments.
