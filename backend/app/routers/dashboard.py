from fastapi import APIRouter, Depends
from datetime import date, datetime, timedelta

from app.auth import get_current_user
from app.models.user import User
from app.models.transaction import Transaction
from app.models.debt import DebtAccount
from app.models.budget import Budget
from app.models.investment import Holding, PortfolioSnapshot
from app.models.workout import Workout
from app.models.habit import HabitLog
from app.schemas.dashboard import (
    DashboardSummary,
    RecentActivity,
    SpendingTrendItem,
    DebtProgressItem,
    InvestmentGrowthItem,
)

router = APIRouter()


def to_dt(d: date) -> datetime:
    """Convert a date to datetime for MongoDB queries."""
    return datetime(d.year, d.month, d.day)


@router.get("/summary", response_model=DashboardSummary)
async def dashboard_summary(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)

    # Investment total
    holdings = await Holding.find(Holding.user_id == uid).to_list()
    total_investments = sum(h.quantity * h.current_price for h in holdings)

    # Total debt
    debts = await DebtAccount.find(DebtAccount.user_id == uid, DebtAccount.is_active == True).to_list()
    total_debt = sum(d.current_balance for d in debts)

    # Net worth
    net_worth = total_investments - total_debt

    # Monthly budget
    today = date.today()
    budgets = await Budget.find(
        Budget.user_id == uid, Budget.month == today.month, Budget.year == today.year
    ).to_list()
    total_budget = sum(b.limit_amount for b in budgets)

    start_of_month = date(today.year, today.month, 1)
    if today.month == 12:
        end_of_month = date(today.year + 1, 1, 1)
    else:
        end_of_month = date(today.year, today.month + 1, 1)

    expense_pipeline = [
        {"$match": {"user_id": uid, "type": "expense", "date": {"$gte": to_dt(start_of_month), "$lt": to_dt(end_of_month)}}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}},
    ]
    expense_result = await Transaction.get_pymongo_collection().aggregate(expense_pipeline).to_list(length=None)
    monthly_expenses = expense_result[0]["total"] if expense_result else 0

    income_pipeline = [
        {"$match": {"user_id": uid, "type": "income", "date": {"$gte": to_dt(start_of_month), "$lt": to_dt(end_of_month)}}},
        {"$group": {"_id": None, "total": {"$sum": "$amount"}}},
    ]
    income_result = await Transaction.get_pymongo_collection().aggregate(income_pipeline).to_list(length=None)
    monthly_income = income_result[0]["total"] if income_result else 0

    # Fitness streak
    all_workouts = await Workout.find(Workout.user_id == uid).sort("-date").to_list()
    streak = 0
    if all_workouts:
        workout_dates = sorted(set(w.date for w in all_workouts), reverse=True)
        check = today
        if workout_dates[0] == today - timedelta(days=1):
            check = today - timedelta(days=1)
        for d in workout_dates:
            if d == check:
                streak += 1
                check -= timedelta(days=1)
            elif d < check:
                break

    return DashboardSummary(
        net_worth=round(net_worth, 2),
        total_debt=round(total_debt, 2),
        monthly_budget_remaining=round(total_budget - monthly_expenses, 2),
        monthly_budget_total=round(total_budget, 2),
        fitness_streak=streak,
        total_investments=round(total_investments, 2),
        monthly_income=round(monthly_income, 2),
        monthly_expenses=round(monthly_expenses, 2),
    )


@router.get("/recent-activity", response_model=list[RecentActivity])
async def recent_activity(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    activities = []

    transactions = await Transaction.find(Transaction.user_id == uid).sort("-date").limit(5).to_list()
    for t in transactions:
        prefix = "Earned" if t.type == "income" else "Spent"
        activities.append(
            RecentActivity(
                type="transaction",
                description=f"{prefix} ₹{t.amount:.2f} - {t.description}",
                amount=t.amount if t.type == "income" else -t.amount,
                date=datetime.combine(t.date, datetime.min.time()),
                category=t.category,
            )
        )

    workouts = await Workout.find(Workout.user_id == uid).sort("-date").limit(5).to_list()
    for w in workouts:
        activities.append(
            RecentActivity(
                type="workout",
                description=f"{w.name} - {w.duration_minutes}min",
                date=datetime.combine(w.date, datetime.min.time()),
                category=w.exercise_type,
            )
        )

    activities.sort(key=lambda a: a.date, reverse=True)
    return activities[:10]


@router.get("/spending-trend", response_model=list[SpendingTrendItem])
async def spending_trend(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    today = date.today()
    months = []
    for i in range(5, -1, -1):
        y = today.year
        m = today.month - i
        while m <= 0:
            m += 12
            y -= 1
        months.append((y, m))

    result = []
    for y, m in months:
        start = datetime(y, m, 1)
        if m == 12:
            end = datetime(y + 1, 1, 1)
        else:
            end = datetime(y, m + 1, 1)

        pipeline = [
            {"$match": {"user_id": uid, "type": "expense", "date": {"$gte": start, "$lt": end}}},
            {"$group": {"_id": None, "total": {"$sum": "$amount"}}},
        ]
        r = await Transaction.get_pymongo_collection().aggregate(pipeline).to_list(length=None)
        total = r[0]["total"] if r else 0

        month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
        result.append(SpendingTrendItem(month=month_names[m - 1], year=y, total=round(total, 2)))
    return result


@router.get("/debt-progress", response_model=list[DebtProgressItem])
async def debt_progress(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    debts = await DebtAccount.find(DebtAccount.user_id == uid, DebtAccount.is_active == True).to_list()
    return [
        DebtProgressItem(
            name=d.name,
            type=d.type,
            original_amount=d.original_amount,
            current_balance=d.current_balance,
            paid_percentage=round(
                (d.original_amount - d.current_balance) / d.original_amount * 100, 1
            ) if d.original_amount > 0 else 0,
        )
        for d in debts
    ]


@router.get("/investment-growth", response_model=list[InvestmentGrowthItem])
async def investment_growth(current_user: User = Depends(get_current_user)):
    uid = str(current_user.id)
    snapshots = await PortfolioSnapshot.find(PortfolioSnapshot.user_id == uid).sort("date").to_list()
    return [
        InvestmentGrowthItem(
            date=s.date,
            total_value=s.total_value,
            total_cost_basis=s.total_cost_basis,
        )
        for s in snapshots
    ]
