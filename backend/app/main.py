from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import init_db
from app.routers import (
    auth,
    dashboard,
    transactions,
    budgets,
    debts,
    salaries,
    investments,
    workouts,
    goals,
    habits,
    user_profile,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Personal Dashboard API", version="1.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(dashboard.router, prefix="/api/v1/dashboard", tags=["Dashboard"])
app.include_router(transactions.router, prefix="/api/v1/transactions", tags=["Transactions"])
app.include_router(budgets.router, prefix="/api/v1/budgets", tags=["Budgets"])
app.include_router(debts.router, prefix="/api/v1/debts", tags=["Debts"])
app.include_router(salaries.router, prefix="/api/v1/salaries", tags=["Salaries"])
app.include_router(investments.router, prefix="/api/v1/investments", tags=["Investments"])
app.include_router(workouts.router, prefix="/api/v1/workouts", tags=["Workouts"])
app.include_router(goals.router, prefix="/api/v1/goals", tags=["Goals"])
app.include_router(habits.router, prefix="/api/v1/habits", tags=["Habits"])
app.include_router(user_profile.router, prefix="/api/v1/profile", tags=["Profile"])
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Auth"])


@app.get("/health")
async def health_check():
    return {"status": "ok"}
