"""Seed script to populate the database with sample data for Indian context."""
import asyncio
from datetime import date, datetime, timedelta
from random import choice, randint, uniform, random

from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

from app.config import settings
from app.auth import hash_password
from app.models.user import User
from app.models.transaction import Transaction, TransactionType, ExpenseCategory, IncomeCategory
from app.models.budget import Budget
from app.models.debt import DebtAccount, DebtPayment, DebtType
from app.models.salary import SalaryRecord
from app.models.investment import Holding, PortfolioSnapshot, InvestmentType
from app.models.workout import Workout, ExerciseType
from app.models.goal import Goal, GoalCategory, GoalStatus
from app.models.habit import Habit, HabitLog, HabitFrequency


async def seed():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DATABASE_NAME]

    # Clear existing data
    for name in await db.list_collection_names():
        await db.drop_collection(name)

    await init_beanie(
        database=db,
        document_models=[
            User, Transaction, Budget, DebtAccount, DebtPayment, SalaryRecord,
            Holding, PortfolioSnapshot, Workout, Goal, Habit, HabitLog,
        ],
    )

    # --- DEMO USER ---
    demo_user = User(
        email="demo@lifetracker.com",
        hashed_password=hash_password("demo123"),
        name="Demo User",
    )
    await demo_user.insert()
    uid = str(demo_user.id)
    print(f"Created demo user: demo@lifetracker.com / demo123 (id={uid})")

    today = date.today()

    # --- TRANSACTIONS (6 months of Indian data) ---
    expense_descs = {
        "food": ["Swiggy order", "Zomato delivery", "BigBasket groceries", "D-Mart shopping", "Chai & snacks", "Restaurant dinner", "Domino's pizza"],
        "rent": ["Monthly rent"],
        "utilities": ["Electricity bill", "Water bill", "Jio broadband", "Airtel mobile recharge", "Gas cylinder", "DTH recharge"],
        "entertainment": ["Netflix subscription", "Hotstar premium", "Movie tickets (PVR)", "Spotify subscription", "Amazon Prime"],
        "transportation": ["Ola ride", "Uber auto", "Metro recharge", "Petrol fill-up", "Car servicing", "Rapido bike"],
        "healthcare": ["Apollo Pharmacy", "Doctor consultation", "Gym membership", "Practo consultation", "Lab tests"],
        "shopping": ["Flipkart order", "Amazon India order", "Myntra fashion", "Croma electronics", "Reliance Digital"],
        "education": ["Udemy course", "Books from Amazon", "Unacademy subscription", "Coursera certificate"],
        "personal": ["Salon visit", "Gift for family", "Dry cleaning", "Urban Company service"],
    }
    expense_ranges = {
        "food": (100, 2000), "rent": (20000, 20000), "utilities": (200, 3000),
        "entertainment": (150, 1500), "transportation": (50, 3000), "healthcare": (200, 5000),
        "shopping": (500, 15000), "education": (500, 5000), "personal": (200, 3000),
    }

    transactions = []
    for months_ago in range(6):
        y = today.year
        m = today.month - months_ago
        while m <= 0:
            m += 12
            y -= 1

        # Monthly salary income (matching salary tracker net ₹88,500)
        transactions.append(Transaction(
            user_id=uid,
            type=TransactionType.INCOME, category="salary",
            amount=88500.00, description="Monthly salary credit",
            date=date(y, m, 1), created_at=datetime(y, m, 1),
            updated_at=datetime(y, m, 1),
        ))

        # Occasional freelance
        if random() > 0.5:
            transactions.append(Transaction(
                user_id=uid,
                type=TransactionType.INCOME, category="freelance",
                amount=round(uniform(5000, 25000), 2),
                description="Freelance project payment",
                date=date(y, m, randint(5, 25)),
                created_at=datetime(y, m, 15), updated_at=datetime(y, m, 15),
            ))

        # Rent (fixed)
        transactions.append(Transaction(
            user_id=uid,
            type=TransactionType.EXPENSE, category="rent",
            amount=20000.00, description="Monthly rent",
            date=date(y, m, 1), created_at=datetime(y, m, 1),
            updated_at=datetime(y, m, 1),
        ))

        # Random expenses
        for cat, descs in expense_descs.items():
            if cat == "rent":
                continue
            num_transactions = randint(3, 8) if cat == "food" else randint(1, 3)
            for _ in range(num_transactions):
                low, high = expense_ranges[cat]
                day = min(randint(1, 28), 28)
                transactions.append(Transaction(
                    user_id=uid,
                    type=TransactionType.EXPENSE, category=cat,
                    amount=round(uniform(low, high), 2),
                    description=choice(descs),
                    date=date(y, m, day),
                    created_at=datetime(y, m, day), updated_at=datetime(y, m, day),
                ))

    await Transaction.insert_many(transactions)
    print(f"Inserted {len(transactions)} transactions")

    # --- BUDGETS (current month, Indian amounts) ---
    budget_limits = {
        "food": 8000, "rent": 20000, "utilities": 3000, "entertainment": 3000,
        "transportation": 3000, "healthcare": 2000, "shopping": 5000,
        "education": 2000, "personal": 2000,
    }
    budgets = [
        Budget(user_id=uid, category=cat, month=today.month, year=today.year, limit_amount=amt)
        for cat, amt in budget_limits.items()
    ]
    await Budget.insert_many(budgets)
    print(f"Inserted {len(budgets)} budgets")

    # --- DEBT ACCOUNTS (Indian loan types with INR amounts) ---
    debt_data = [
        {"name": "SBI Home Loan", "type": DebtType.HOME_LOAN, "original": 5000000, "current": 3500000, "rate": 8.5, "min_pay": 45000, "due": 5},
        {"name": "HDFC Education Loan", "type": DebtType.EDUCATION_LOAN, "original": 800000, "current": 550000, "rate": 9.0, "min_pay": 12000, "due": 15},
        {"name": "ICICI Credit Card", "type": DebtType.CREDIT_CARD, "original": 200000, "current": 80000, "rate": 36.0, "min_pay": 5000, "due": 20},
        {"name": "Bajaj Personal Loan", "type": DebtType.PERSONAL_LOAN, "original": 300000, "current": 120000, "rate": 12.0, "min_pay": 8000, "due": 10},
    ]
    debt_accounts = []
    for d in debt_data:
        acct = DebtAccount(
            user_id=uid,
            name=d["name"], type=d["type"], original_amount=d["original"],
            current_balance=d["current"], interest_rate=d["rate"],
            minimum_payment=d["min_pay"], due_date=d["due"],
            start_date=today - timedelta(days=randint(365, 1095)),
        )
        await acct.insert()
        debt_accounts.append(acct)

        # Add payment history
        for months_ago in range(1, 7):
            py = today.year
            pm = today.month - months_ago
            while pm <= 0:
                pm += 12
                py -= 1
            payment = DebtPayment(
                user_id=uid,
                debt_account_id=str(acct.id),
                amount=d["min_pay"] + round(uniform(0, 5000), 2),
                date=date(py, pm, d["due"]),
            )
            await payment.insert()

    print(f"Inserted {len(debt_accounts)} debt accounts with payments")

    # --- SALARY RECORDS (12 months, Indian salary structure) ---
    salary_records = []
    for months_ago in range(12):
        y = today.year
        m = today.month - months_ago
        while m <= 0:
            m += 12
            y -= 1
        gross = 100000.00
        basic = 40000.00
        hra_amt = 20000.00
        special = 40000.00
        pf = 4800.00
        prof_tax = 200.00
        tds = 6500.00
        other = 0.00
        net = round(gross - pf - prof_tax - tds - other, 2)

        salary_records.append(SalaryRecord(
            user_id=uid,
            month=m, year=y, gross_amount=gross,
            basic_salary=basic, hra=hra_amt,
            special_allowance=special, pf_employee=pf,
            professional_tax=prof_tax, tds=tds,
            other_deductions=other, net_amount=net,
        ))

    # Add a bonus (Diwali / performance bonus)
    salary_records.append(SalaryRecord(
        user_id=uid,
        month=11, year=today.year - 1, gross_amount=50000,
        basic_salary=50000, hra=0, special_allowance=0,
        pf_employee=0, professional_tax=0, tds=15000,
        other_deductions=0, net_amount=35000, is_bonus=True,
        notes="Diwali performance bonus",
    ))
    await SalaryRecord.insert_many(salary_records)
    print(f"Inserted {len(salary_records)} salary records")

    # --- INVESTMENTS (Indian market) ---
    holdings_data = [
        {"name": "Reliance Industries", "ticker": "RELIANCE", "type": InvestmentType.STOCK, "qty": 20, "buy": 2200.00, "current": 2580.00},
        {"name": "TCS", "ticker": "TCS", "type": InvestmentType.STOCK, "qty": 15, "buy": 3400.00, "current": 3750.00},
        {"name": "Infosys", "ticker": "INFY", "type": InvestmentType.STOCK, "qty": 30, "buy": 1400.00, "current": 1620.00},
        {"name": "HDFC Bank", "ticker": "HDFCBANK", "type": InvestmentType.STOCK, "qty": 25, "buy": 1550.00, "current": 1680.00},
        {"name": "Nippon India Nifty 50 BeES", "ticker": "NIFTYBEES", "type": InvestmentType.ETF, "qty": 100, "buy": 230.00, "current": 258.00},
        {"name": "SBI Small Cap Fund", "ticker": None, "type": InvestmentType.MUTUAL_FUND, "qty": 500, "buy": 120.00, "current": 145.00},
        {"name": "HDFC Mid-Cap Opportunities", "ticker": None, "type": InvestmentType.MUTUAL_FUND, "qty": 300, "buy": 180.00, "current": 210.00},
        {"name": "SBI FD (1 Year)", "ticker": None, "type": InvestmentType.FD, "qty": 1, "buy": 200000.00, "current": 214000.00},
        {"name": "Sovereign Gold Bond 2024", "ticker": "SGB", "type": InvestmentType.GOLD, "qty": 10, "buy": 5500.00, "current": 6200.00},
        {"name": "PPF Account", "ticker": None, "type": InvestmentType.PPF, "qty": 1, "buy": 150000.00, "current": 161250.00},
    ]
    holdings = []
    for h in holdings_data:
        holding = Holding(
            user_id=uid,
            name=h["name"], ticker=h["ticker"], type=h["type"],
            quantity=h["qty"], buy_price=h["buy"], current_price=h["current"],
            buy_date=today - timedelta(days=randint(90, 730)),
        )
        holdings.append(holding)
    await Holding.insert_many(holdings)

    # Portfolio snapshots (6 months)
    snapshots = []
    base_value = 800000
    base_cost = 720000
    for months_ago in range(5, -1, -1):
        y = today.year
        m = today.month - months_ago
        while m <= 0:
            m += 12
            y -= 1
        growth = uniform(0.97, 1.05)
        base_value = round(base_value * growth, 2)
        snapshots.append(PortfolioSnapshot(
            user_id=uid,
            date=date(y, m, 1),
            total_value=base_value,
            total_cost_basis=base_cost,
        ))
    await PortfolioSnapshot.insert_many(snapshots)
    print(f"Inserted {len(holdings)} holdings and {len(snapshots)} snapshots")

    # --- WORKOUTS (2 months, added Indian sports) ---
    workout_names = {
        "cardio": ["Morning Run", "Cycling", "Swimming", "Jump Rope", "Treadmill"],
        "strength": ["Bench Press", "Deadlifts", "Squats", "Pull-ups", "Dumbbell Rows"],
        "flexibility": ["Yoga Session", "Stretching", "Surya Namaskar"],
        "sports": ["Cricket", "Badminton", "Football", "Table Tennis"],
    }
    workouts = []
    for days_ago in range(60):
        d = today - timedelta(days=days_ago)
        if random() > 0.35:
            ex_type = choice(list(workout_names.keys()))
            workouts.append(Workout(
                user_id=uid,
                date=d,
                exercise_type=ex_type,
                name=choice(workout_names[ex_type]),
                duration_minutes=randint(20, 90),
                calories_burned=randint(150, 600),
            ))
    await Workout.insert_many(workouts)
    print(f"Inserted {len(workouts)} workouts")

    # --- GOALS (Indian context) ---
    goals_data = [
        {"title": "Save ₹10,00,000 emergency fund", "cat": GoalCategory.FINANCE, "target": 1000000, "current": 650000, "unit": "INR", "status": GoalStatus.IN_PROGRESS},
        {"title": "Run a half marathon", "cat": GoalCategory.HEALTH, "target": 21.1, "current": 13.0, "unit": "km", "status": GoalStatus.IN_PROGRESS},
        {"title": "Read 24 books this year", "cat": GoalCategory.PERSONAL, "target": 24, "current": 14, "unit": "books", "status": GoalStatus.IN_PROGRESS},
        {"title": "Get AWS certification", "cat": GoalCategory.CAREER, "target": 1, "current": 0, "unit": "cert", "status": GoalStatus.NOT_STARTED},
        {"title": "Pay off ICICI credit card", "cat": GoalCategory.FINANCE, "target": 200000, "current": 120000, "unit": "INR", "status": GoalStatus.IN_PROGRESS},
        {"title": "Learn Kannada basics", "cat": GoalCategory.PERSONAL, "target": 100, "current": 100, "unit": "lessons", "status": GoalStatus.COMPLETED, "completed": today - timedelta(days=30)},
    ]
    for g in goals_data:
        goal = Goal(
            user_id=uid,
            title=g["title"], category=g["cat"],
            target_value=g["target"], current_value=g["current"],
            unit=g["unit"], status=g["status"],
            target_date=today + timedelta(days=randint(30, 365)),
            completed_date=g.get("completed"),
        )
        await goal.insert()
    print(f"Inserted {len(goals_data)} goals")

    # --- HABITS ---
    habits_data = [
        {"name": "Meditate 10 min", "cat": "health", "color": "#8b5cf6"},
        {"name": "Read 30 min", "cat": "personal", "color": "#3b82f6"},
        {"name": "Exercise", "cat": "health", "color": "#10b981"},
        {"name": "Drink 8 glasses of water", "cat": "health", "color": "#06b6d4"},
        {"name": "Review finances", "cat": "finance", "freq": "weekly", "target": 1, "color": "#f59e0b"},
        {"name": "Journal", "cat": "personal", "color": "#ec4899"},
    ]
    for hd in habits_data:
        habit = Habit(
            user_id=uid,
            name=hd["name"], category=hd["cat"],
            frequency=hd.get("freq", "daily"),
            target_per_period=hd.get("target", 1),
            color=hd.get("color"),
        )
        await habit.insert()

        for days_ago in range(30):
            d = today - timedelta(days=days_ago)
            if random() > 0.2:
                log = HabitLog(user_id=uid, habit_id=str(habit.id), date=d, completed=True)
                await log.insert()

    print(f"Inserted {len(habits_data)} habits with logs")
    print("\nSeeding complete!")


if __name__ == "__main__":
    asyncio.run(seed())
