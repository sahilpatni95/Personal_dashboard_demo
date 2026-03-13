export interface Transaction {
  id: string
  type: "income" | "expense"
  category: string
  amount: number
  description: string
  date: string
  notes: string | null
  created_at: string
  updated_at: string
}

export interface TransactionCreate {
  type: string
  category: string
  amount: number
  description: string
  date: string
  notes?: string
}

export interface TransactionListResponse {
  items: Transaction[]
  total: number
  skip: number
  limit: number
}

export interface MonthlySummary {
  month: number
  year: number
  total_income: number
  total_expenses: number
  net: number
}

export interface CategorySpending {
  category: string
  total: number
  percentage: number
}

export interface Budget {
  id: string
  category: string
  month: number
  year: number
  limit_amount: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface BudgetCreate {
  category: string
  month: number
  year: number
  limit_amount: number
  notes?: string
}

export interface BudgetStatus {
  category: string
  budgeted: number
  spent: number
  remaining: number
  percentage_used: number
}

export interface DebtAccount {
  id: string
  name: string
  type: string
  original_amount: number
  current_balance: number
  interest_rate: number
  minimum_payment: number
  due_date: number | null
  start_date: string | null
  is_active: boolean
  paid_percentage: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface DebtAccountCreate {
  name: string
  type: string
  original_amount: number
  current_balance: number
  interest_rate: number
  minimum_payment: number
  due_date?: number
  start_date?: string
  notes?: string
}

export interface DebtPayment {
  id: string
  debt_account_id: string
  amount: number
  date: string
  notes: string | null
  created_at: string
}

export interface DebtPaymentCreate {
  amount: number
  date: string
  notes?: string
}

export interface DebtOverview {
  total_debt: number
  total_minimum_payments: number
  total_original: number
  overall_paid_percentage: number
  accounts: DebtAccount[]
}

export interface SalaryRecord {
  id: string
  month: number
  year: number
  gross_amount: number
  basic_salary: number
  hra: number
  special_allowance: number
  pf_employee: number
  professional_tax: number
  tds: number
  other_deductions: number
  net_amount: number
  total_deductions: number
  is_bonus: boolean
  notes: string | null
  created_at: string
  updated_at: string
}

export interface SalaryRecordCreate {
  month: number
  year: number
  gross_amount: number
  basic_salary?: number
  hra?: number
  special_allowance?: number
  pf_employee?: number
  professional_tax?: number
  tds?: number
  other_deductions?: number
  net_amount: number
  is_bonus?: boolean
  notes?: string
}

export interface AnnualSummary {
  year: number
  total_gross: number
  total_net: number
  total_deductions: number
  total_bonuses: number
  months_recorded: number
  average_monthly_net: number
}

export interface Holding {
  id: string
  name: string
  ticker: string | null
  type: string
  quantity: number
  buy_price: number
  current_price: number
  buy_date: string | null
  total_cost: number
  current_value: number
  gain_loss: number
  gain_loss_percentage: number
  notes: string | null
  created_at: string
  updated_at: string
}

export interface HoldingCreate {
  name: string
  ticker?: string
  type: string
  quantity: number
  buy_price: number
  current_price: number
  buy_date?: string
  notes?: string
}

export interface PortfolioSummary {
  total_invested: number
  total_current_value: number
  total_gain_loss: number
  total_gain_loss_percentage: number
  holdings_count: number
}

export interface AllocationItem {
  type: string
  total_value: number
  percentage: number
  holdings_count: number
}

export interface PortfolioSnapshot {
  id: string
  date: string
  total_value: number
  total_cost_basis: number
  gain_loss: number
  created_at: string
}

export interface Workout {
  id: string
  date: string
  exercise_type: string
  name: string
  duration_minutes: number
  calories_burned: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export interface WorkoutCreate {
  date: string
  exercise_type: string
  name: string
  duration_minutes: number
  calories_burned?: number
  notes?: string
}

export interface WorkoutListResponse {
  items: Workout[]
  total: number
  skip: number
  limit: number
}

export interface WorkoutStreak {
  current_streak: number
  longest_streak: number
}

export interface Goal {
  id: string
  title: string
  description: string | null
  category: string
  status: string
  target_value: number | null
  current_value: number
  unit: string | null
  target_date: string | null
  completed_date: string | null
  progress_percentage: number
  created_at: string
  updated_at: string
}

export interface GoalCreate {
  title: string
  description?: string
  category: string
  target_value?: number
  current_value?: number
  unit?: string
  target_date?: string
}

export interface Habit {
  id: string
  name: string
  category: string
  frequency: string
  target_per_period: number
  is_active: boolean
  color: string | null
  created_at: string
  updated_at: string
}

export interface HabitCreate {
  name: string
  category: string
  frequency?: string
  target_per_period?: number
  color?: string
}

export interface HabitWithStatus {
  id: string
  name: string
  category: string
  frequency: string
  target_per_period: number
  color: string | null
  completed_today: boolean
  current_streak: number
}

export interface HabitLog {
  id: string
  habit_id: string
  date: string
  completed: boolean
  created_at: string
}

export interface DashboardSummary {
  net_worth: number
  total_debt: number
  monthly_budget_remaining: number
  monthly_budget_total: number
  fitness_streak: number
  total_investments: number
  monthly_income: number
  monthly_expenses: number
}

export interface RecentActivity {
  type: string
  description: string
  amount: number | null
  date: string
  category: string | null
}

export interface SpendingTrendItem {
  month: string
  year: number
  total: number
}

export interface DebtProgressItem {
  name: string
  type: string
  original_amount: number
  current_balance: number
  paid_percentage: number
}

export interface InvestmentGrowthItem {
  date: string
  total_value: number
  total_cost_basis: number
}

export interface UserProfile {
  id: string
  name: string
  email: string | null
  avatar_url: string | null
  currency: string
  timezone: string
  date_format: string
  theme: string
  created_at: string
  updated_at: string
}

export interface UserProfileUpdate {
  name?: string
  email?: string
  avatar_url?: string
  currency?: string
  timezone?: string
  date_format?: string
  theme?: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user_id: string
  name: string
  email: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}
