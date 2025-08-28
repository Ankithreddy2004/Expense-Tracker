from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime, date
import google.generativeai as genai
from dotenv import load_dotenv
import os

# Load environment variables from .env
load_dotenv()
api_key = os.getenv("GENAI_API_KEY")

if not api_key:
    raise ValueError("GENAI_API_KEY not found in .env file")

genai.configure(api_key=api_key)

app = Flask(__name__)
CORS(app)

# MySQL connection
app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://root:root@localhost/expense'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)
# --------------------- Database Models ---------------------
class Expense(db.Model):
    __tablename__ = 'expenses'
    id = db.Column(db.Integer, primary_key=True)
    category = db.Column(db.String(100), nullable=False)
    amount = db.Column(db.Float, nullable=False)
    note = db.Column(db.Text)
    date = db.Column(db.String(20), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'category': self.category,
            'amount': self.amount,
            'note': self.note,
            'date': self.date
        }

class MonthlyIncome(db.Model):
    __tablename__ = 'monthly_income'
    id = db.Column(db.Integer, primary_key=True)
    income = db.Column(db.Float, nullable=False)

# --------------------- API Endpoints ---------------------

@app.route('/add_expense', methods=['POST'])
def add_expense():
    data = request.get_json()
    category = data.get('category')
    amount = data.get('amount')
    note = data.get('note')
    date_str = data.get('date')

    if not category or amount is None or not date_str:
        return jsonify({'message': 'Missing required fields'}), 400

    new_expense = Expense(category=category, amount=amount, note=note, date=date_str)
    db.session.add(new_expense)
    db.session.commit()

    return jsonify(new_expense.to_dict()), 201

@app.route('/api/expenses', methods=['GET'])
def get_expenses():
    expenses = Expense.query.all()
    return jsonify([exp.to_dict() for exp in expenses])

@app.route('/api/income', methods=['GET'])
def get_income():
    income_record = MonthlyIncome.query.first()
    return jsonify({'income': income_record.income if income_record else 0})

@app.route('/api/income', methods=['POST'])
def set_income():
    data = request.get_json()
    income = data.get('income')
    if income is None:
        return jsonify({'error': 'No income provided'}), 400

    income_record = MonthlyIncome.query.first()
    if income_record:
        income_record.income = income
    else:
        income_record = MonthlyIncome(income=income)
        db.session.add(income_record)

    db.session.commit()
    return jsonify({'message': 'Income updated successfully', 'income': income})

@app.route('/api/suggestions', methods=['POST'])
def get_suggestions():
    try:
        today = date.today()
        first_day = date(today.year, today.month, 1)

        all_expenses = Expense.query.all()
        current_month_expenses = []

        for exp in all_expenses:
            try:
                # exp_date = datetime.strptime(exp.date, '%Y-%m-%d').date()
                exp_date = exp.date  # Already a datetime.date object from SQLAlchemy if column is DATE

                if first_day <= exp_date <= today:
                    current_month_expenses.append(exp)
            except Exception as e:
                print(f"❌ Skipping invalid date format: {exp.date} -> {e}")

        if not current_month_expenses:
            return jsonify({'suggestions': "No valid expenses found for this month. Please ensure dates are in YYYY-MM-DD format and within this month."})

        summary = {}
        total = 0
        for exp in current_month_expenses:
            summary[exp.category] = summary.get(exp.category, 0) + exp.amount
            total += exp.amount




        prompt = f"""I'm tracking my expenses this month. Here's a summary:
Total spent: ₹{total}
Category breakdown:\n""" + "\n".join([f"- {k}: ₹{v}" for k, v in summary.items()]) + """\n
Please give me practical financial advice to reduce unnecessary spending. Keep it short and helpful
My goal is to save more and avoid wasteful expenses. Please:
- Highlight any categories where I'm overspending.
- Suggest specific, actionable ways to cut costs.
- Keep it realistic and under 100 words."""

        model = genai.GenerativeModel('gemini-1.5-flash')  # ✅ Use 1.5 Flash model
        response = model.generate_content(prompt)

        return jsonify({'suggestions': response.text})

    except Exception as e:
        print("🔥 Exception occurred:", e)
        return jsonify({'error': str(e)}), 500

# --------------------- App Run ---------------------
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True)

