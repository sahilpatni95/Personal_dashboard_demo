# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Backend (FastAPI + MongoDB)
```bash
cd backend
pip install -r requirements.txt          # Install dependencies
uvicorn app.main:app --reload --port 8000 # Start dev server
python -m app.seed                        # Seed database with sample data
```
- API docs: http://localhost:8000/docs
- Health check: http://localhost:8000/health
- Requires MongoDB running on localhost:27017

### Frontend (React + Vite)
```bash
cd frontend
npm install                    # Install dependencies
npm run dev                    # Start dev server on :5173
npm run build                  # TypeScript check + production build (tsc -b && vite build)
npm run lint                   # ESLint
npx tsc --noEmit               # TypeScript check only
```

## Architecture

Monorepo with two independent apps:

```
backend/   → FastAPI + Beanie ODM + MongoDB
frontend/  → React 19 + Vite 7 + Tailwind v4 + shadcn/ui
```

### Data Flow
Frontend hooks (React Query) → `src/lib/api.ts` fetch wrapper (base: `/api/v1`) → Vite dev proxy → FastAPI routers → Beanie document models → MongoDB

### Backend Structure
- **Models** (`app/models/`): Beanie Document classes — Transaction, Budget, DebtAccount, DebtPayment, SalaryRecord, Holding, PortfolioSnapshot, Workout, Goal, Habit, HabitLog, UserProfile
- **Schemas** (`app/schemas/`): Pydantic Create/Update/Response models for each entity
- **Routers** (`app/routers/`): 10 routers mounted at `/api/v1/*` — dashboard, transactions, budgets, debts, salaries, investments, workouts, goals, habits, user_profile
- **Pattern**: Each router has a `to_response(model) → schema` converter function. Aggregation pipelines use raw pymongo collections (see gotchas below).

### Frontend Structure
- **Pages** (`src/pages/`): 8 pages — Dashboard, Finance, Debt, Salary, Investments, Exercise, Goals, Settings
- **Hooks** (`src/hooks/`): One hook file per entity, each exporting useQuery/useMutation hooks with React Query
- **UI** (`src/components/ui/`): shadcn/ui Radix-based components
- **Layout**: `AppLayout` wraps all routes with `SidebarProvider` + collapsible sidebar (`collapsible="icon"`)
- **State**: Zustand for UI state (`stores/uiStore.ts`), React Query for server state
- **Charts**: Recharts (Bar, Area, Line, Pie) — all use dark-themed tooltip styles

## Indian Localization

This app is fully localized for India:
- **Currency**: INR (₹) via `formatCurrency()` in `src/lib/utils.ts` using `Intl.NumberFormat("en-IN", { currency: "INR" })`
- **Salary structure**: Basic + HRA + Special Allowance, deductions: PF (Employee), Professional Tax, TDS
- **Debt types**: Home Loan, Education Loan, Vehicle Loan, Credit Card, Personal Loan, Gold Loan
- **Investments**: Indian stocks (Reliance, TCS, Infosys, HDFC Bank), Nifty ETFs, SBI/HDFC mutual funds, FD, Sovereign Gold Bonds, PPF
- **Seed data**: Indian brands (Swiggy, Zomato, Flipkart, BigBasket, Ola, Jio), Indian banks (SBI, HDFC, ICICI, Bajaj)
- **Defaults**: Timezone Asia/Kolkata, date format DD/MM/YYYY, dark theme
- **Icons**: `IndianRupee` from lucide-react (not `DollarSign`)
- **Chart Y-axes**: Format as `₹${(v / 1000).toFixed(0)}k`

## Critical Compatibility Gotchas

### Beanie 2.x + Motor 3.7+ Aggregation
`Model.aggregate().to_list()` does NOT work — Motor 3.7+ changed how `aggregate()` returns cursors. Use raw pymongo collection instead:
```python
results = await Model.get_pymongo_collection().aggregate(pipeline).to_list(length=None)
```

### Python 3.13 + Beanie Indexed(enum)
`Indexed(SomeEnum)` crashes on Python 3.13 because it tries to subclass the enum. Never wrap enum-typed fields with `Indexed()` — just use the enum type directly.

### datetime.date in Raw Motor Pipelines
Raw pymongo/Motor collections cannot BSON-encode `datetime.date`. Convert to `datetime.datetime` in aggregation `$match` queries. Routers use a `to_dt()` helper:
```python
def to_dt(d: date) -> datetime:
    return datetime(d.year, d.month, d.day)
```

### Tailwind CSS v4 CSS Variable Syntax
Bracket syntax `w-[--sidebar-width]` generates empty CSS rules in Tailwind v4. Use parentheses syntax instead: `w-(--sidebar-width)`. This applies to all arbitrary value classes referencing CSS custom properties.

## Key Patterns

- **Single-user profile**: `GET /api/v1/profile/` auto-creates a default UserProfile document on first access (no auth)
- **Frontend forms**: Simple `useState` objects, no form library
- **Toast notifications**: `sonner` with dark theme, bottom-right position
- **TypeScript imports**: Uses `import type { ... }` (verbatimModuleSyntax enabled)
- **Path alias**: `@/` maps to `src/` in both Vite and TypeScript configs
