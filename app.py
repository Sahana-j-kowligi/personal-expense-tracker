from datetime import date
from flask import Flask, jsonify, render_template, request
from database import get_db, init_db

app = Flask(__name__)
init_db()

@app.get("/")
def index():
    return render_template("index.html")

@app.get("/api/transactions")
def transactions():
    db = get_db()
    rows = db.execute("SELECT id, entry_type, category, amount, description, transaction_date FROM transactions ORDER BY transaction_date DESC, id DESC").fetchall()
    db.close()
    return jsonify([dict(row) for row in rows])

@app.post("/api/transactions")
def add_transaction():
    data = request.get_json(silent=True) or {}
    entry_type = data.get("entry_type")
    category = str(data.get("category", "")).strip()
    description = str(data.get("description", "")).strip()
    transaction_date = data.get("transaction_date")
    try:
        amount = round(float(data.get("amount")), 2)
    except (TypeError, ValueError):
        return jsonify({"error": "Enter a valid amount."}), 400
    if entry_type not in ("income", "expense"):
        return jsonify({"error": "Choose income or expense."}), 400
    if not category or not transaction_date:
        return jsonify({"error": "Category and date are required."}), 400
    if amount <= 0:
        return jsonify({"error": "Amount must be greater than zero."}), 400
    try:
        date.fromisoformat(transaction_date)
    except (TypeError, ValueError):
        return jsonify({"error": "Enter a valid date."}), 400
    db = get_db()
    cursor = db.execute("INSERT INTO transactions (entry_type, category, amount, description, transaction_date) VALUES (?, ?, ?, ?, ?)", (entry_type, category, amount, description, transaction_date))
    db.commit()
    new_id = cursor.lastrowid
    db.close()
    return jsonify({"id": new_id, "message": "Transaction added."}), 201

@app.delete("/api/transactions/<int:transaction_id>")
def delete_transaction(transaction_id):
    db = get_db()
    cursor = db.execute("DELETE FROM transactions WHERE id = ?", (transaction_id,))
    db.commit()
    deleted = cursor.rowcount
    db.close()
    if not deleted:
        return jsonify({"error": "Transaction not found."}), 404
    return jsonify({"message": "Transaction deleted."})

if __name__ == "__main__":
    app.run(debug=True)
