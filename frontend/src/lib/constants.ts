export const EXPENSE_CATEGORIES = [
  "food", "rent", "utilities", "entertainment", "transportation",
  "healthcare", "shopping", "education", "personal", "other",
] as const

export const INCOME_CATEGORIES = [
  "salary", "freelance", "investment", "bonus", "other",
] as const

export const DEBT_TYPES = [
  "home_loan", "education_loan", "vehicle_loan", "credit_card", "personal_loan", "gold_loan", "other",
] as const

export const INVESTMENT_TYPES = [
  "stock", "mutual_fund", "etf", "fd", "gold", "ppf", "crypto", "bond", "other",
] as const

export const EXERCISE_TYPES = [
  "cardio", "strength", "flexibility", "sports", "other",
] as const

export const GOAL_CATEGORIES = [
  "health", "finance", "career", "personal",
] as const

export const CHART_COLORS = [
  "hsl(217, 91%, 60%)",  // blue
  "hsl(142, 71%, 45%)",  // green
  "hsl(0, 84%, 60%)",    // red
  "hsl(45, 93%, 47%)",   // yellow
  "hsl(280, 68%, 60%)",  // purple
  "hsl(330, 65%, 50%)",  // pink
  "hsl(195, 74%, 55%)",  // cyan
  "hsl(25, 95%, 53%)",   // orange
]

export const CATEGORY_LABELS: Record<string, string> = {
  food: "Food & Dining",
  rent: "Rent",
  utilities: "Utilities",
  entertainment: "Entertainment",
  transportation: "Transportation",
  healthcare: "Healthcare",
  shopping: "Shopping",
  education: "Education",
  personal: "Personal",
  other: "Other",
  salary: "Salary",
  freelance: "Freelance",
  investment: "Investment",
  bonus: "Bonus",
  home_loan: "Home Loan",
  education_loan: "Education Loan",
  vehicle_loan: "Vehicle Loan",
  credit_card: "Credit Card",
  personal_loan: "Personal Loan",
  gold_loan: "Gold Loan",
  stock: "Stocks",
  mutual_fund: "Mutual Funds",
  etf: "ETFs",
  fd: "Fixed Deposit",
  gold: "Gold",
  ppf: "PPF",
  crypto: "Crypto",
  bond: "Bonds / Govt Securities",
  cardio: "Cardio",
  strength: "Strength",
  flexibility: "Flexibility",
  sports: "Sports",
  health: "Health",
  finance: "Finance",
  career: "Career",
}
