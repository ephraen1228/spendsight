import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet } from "lucide-react"
import { stats } from "@/lib/finance-data"

const currency = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD" })

type Card = {
  label: string
  value: string
  icon: typeof Wallet
  valueClass: string
  iconClass: string
  hint: string
}

const cards: Card[] = [
  {
    label: "Net Balance",
    value: currency(stats.netBalance),
    icon: Wallet,
    valueClass: "text-income",
    iconClass: "bg-income/10 text-income",
    hint: "+4.2% this month",
  },
  {
    label: "Income",
    value: currency(stats.income),
    icon: ArrowUpRight,
    valueClass: "text-income",
    iconClass: "bg-income/10 text-income",
    hint: "June total",
  },
  {
    label: "Expenses",
    value: currency(stats.expenses),
    icon: ArrowDownLeft,
    valueClass: "text-expense",
    iconClass: "bg-expense/10 text-expense",
    hint: "June total",
  },
  {
    label: "Savings Rate",
    value: `${stats.savingsRate}%`,
    icon: PiggyBank,
    valueClass: "text-primary",
    iconClass: "bg-primary/10 text-primary",
    hint: "of income saved",
  },
]

export function StatCards() {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon
        return (
          <div
            key={card.label}
            className="rounded-xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {card.label}
              </p>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p
              className={`mt-4 text-3xl font-semibold tracking-tight ${card.valueClass}`}
            >
              {card.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
          </div>
        )
      })}
    </section>
  )
}
