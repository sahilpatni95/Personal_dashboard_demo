from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient

from app.config import settings
from app.models.user import User
from app.models.transaction import Transaction
from app.models.budget import Budget
from app.models.debt import DebtAccount, DebtPayment
from app.models.salary import SalaryRecord
from app.models.investment import Holding, PortfolioSnapshot
from app.models.workout import Workout
from app.models.goal import Goal
from app.models.habit import Habit, HabitLog
from app.models.user_profile import UserProfile


async def init_db():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    await init_beanie(
        database=client[settings.DATABASE_NAME],
        document_models=[
            User,
            Transaction,
            Budget,
            DebtAccount,
            DebtPayment,
            SalaryRecord,
            Holding,
            PortfolioSnapshot,
            Workout,
            Goal,
            Habit,
            HabitLog,
            UserProfile,
        ],
    )
