export type Transaction = {
  id: string
  description: string
  category: string
  amount: number // negative = expense, positive = income
  date: string
  icon: "shopping" | "food" | "transport" | "salary" | "home" | "entertainment" | "health"
}

export const stats = {
  netBalance: 12480.52,
  income: 8200.0,
  expenses: 5340.18,
  savingsRate: 34.9,
}

export const spendingByCategory = [
  { name: "Housing", value: 1850, color: "var(--chart-1)" },
  { name: "Food & Dining", value: 1120, color: "var(--chart-2)" },
  { name: "Transport", value: 640, color: "var(--chart-3)" },
  { name: "Entertainment", value: 480, color: "var(--chart-4)" },
  { name: "Health", value: 390, color: "var(--chart-5)" },
  { name: "Other", value: 860.18, color: "#64748b" },
]

export const recentTransactions: Transaction[] = [
  {
    id: "t1",
    description: "Monthly Salary",
    category: "Income",
    amount: 8200.0,
    date: "Jun 1",
    icon: "salary",
  },
  {
    id: "t2",
    description: "Whole Foods Market",
    category: "Food & Dining",
    amount: -184.32,
    date: "Jun 3",
    icon: "food",
  },
  {
    id: "t3",
    description: "Apartment Rent",
    category: "Housing",
    amount: -1850.0,
    date: "Jun 4",
    icon: "home",
  },
  {
    id: "t4",
    description: "Uber Rides",
    category: "Transport",
    amount: -47.5,
    date: "Jun 5",
    icon: "transport",
  },
  {
    id: "t5",
    description: "Netflix Subscription",
    category: "Entertainment",
    amount: -15.99,
    date: "Jun 6",
    icon: "entertainment",
  },
  {
    id: "t6",
    description: "Amazon Order",
    category: "Shopping",
    amount: -129.99,
    date: "Jun 7",
    icon: "shopping",
  },
  {
    id: "t7",
    description: "Pharmacy",
    category: "Health",
    amount: -38.2,
    date: "Jun 8",
    icon: "health",
  },
]

// Daily spending for the last 30 days
export const dailySpending = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1
  const base = 120 + Math.sin(i / 3) * 60 + (i % 7 === 0 ? 180 : 0)
  const noise = (Math.sin(i * 12.9898) * 43758.5453) % 1
  const amount = Math.max(20, Math.round(base + Math.abs(noise) * 90))
  return { day: `${day}`, amount }
})
