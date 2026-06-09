import { DashboardHeader } from "@/components/dashboard-header"
import { StatCards } from "@/components/stat-cards"
import { SpendingDonut } from "@/components/spending-donut"
import { RecentTransactions } from "@/components/recent-transactions"
import { DailySpendingChart } from "@/components/daily-spending-chart"

export default function Page() {
  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <DashboardHeader />
        <StatCards />
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <SpendingDonut />
          <RecentTransactions />
        </section>
        <DailySpendingChart />
      </div>
    </main>
  )
}
