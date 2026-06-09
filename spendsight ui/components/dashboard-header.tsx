import { Wallet, Plus } from "lucide-react"

export function DashboardHeader() {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Wallet className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="text-xl font-semibold tracking-tight text-foreground">
          SpendSight
        </span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>

        <button
          type="button"
          aria-label="User account"
          className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-medium text-secondary-foreground ring-1 ring-border"
        >
          JD
        </button>
      </div>
    </header>
  )
}
