import {
  Briefcase,
  Car,
  Film,
  HeartPulse,
  Home,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react"
import { recentTransactions, type Transaction } from "@/lib/finance-data"

const iconMap: Record<Transaction["icon"], LucideIcon> = {
  shopping: ShoppingBag,
  food: Utensils,
  transport: Car,
  salary: Briefcase,
  home: Home,
  entertainment: Film,
  health: HeartPulse,
}

const currency = (n: number) =>
  Math.abs(n).toLocaleString("en-US", { style: "currency", currency: "USD" })

export function RecentTransactions() {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold text-card-foreground">
        Recent Transactions
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Last 7 days</p>

      <ul className="mt-4 flex flex-col">
        {recentTransactions.map((tx) => {
          const Icon = iconMap[tx.icon]
          const isIncome = tx.amount > 0
          return (
            <li
              key={tx.id}
              className="flex items-center gap-3 border-b border-border py-3 last:border-0"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-card-foreground">
                  {tx.description}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                    {tx.category}
                  </span>
                  <span className="text-xs text-muted-foreground">{tx.date}</span>
                </div>
              </div>

              <span
                className={`shrink-0 text-sm font-semibold tabular-nums ${
                  isIncome ? "text-income" : "text-expense"
                }`}
              >
                {isIncome ? "+" : "-"}
                {currency(tx.amount)}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
