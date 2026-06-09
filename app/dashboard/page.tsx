'use client';

import { useState } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { StatCards, StatCardsSkeleton } from '@/components/dashboard/StatCards';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { DailySpendingChart } from '@/components/dashboard/DailySpendingChart';
import { MonthlyOverviewChart } from '@/components/dashboard/MonthlyOverviewChart';
import { SpendingDonut } from '@/components/dashboard/SpendingDonut';
import { useAccountBalances } from '@/hooks/useAccountBalances';
import { TransactionModal } from '@/components/transactions/TransactionModal';
import { PlusCircle } from 'lucide-react';
import type { TransactionWithCategory } from '@/lib/transforms';

export default function DashboardPage() {
  const { stats, pieData, lineData, barData, recentTransactions, loading, refetch } =
    useDashboardData();
  const { totalAssets, refetch: refetchBalances } = useAccountBalances();
  const [modalOpen, setModalOpen] = useState(false);
  const [editTransaction, setEditTransaction] = useState<TransactionWithCategory | null>(null);

  const handleRowClick = (t: TransactionWithCategory) => {
    setEditTransaction(t);
    setModalOpen(true);
  };

  const openAddModal = () => {
    setEditTransaction(null);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <DashboardHeader onAddTransaction={openAddModal} />

        {loading ? (
          <StatCardsSkeleton />
        ) : recentTransactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <PlusCircle size={32} />
            </div>
            <h2 className="text-lg font-semibold">No transactions yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Start tracking your finances by adding your first transaction
            </p>
            <button
              onClick={openAddModal}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
            >
              Add your first transaction
            </button>
          </div>
        ) : (
          <>
            <StatCards stats={stats} totalAssets={totalAssets} />
            <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <SpendingDonut data={pieData} />
              <RecentTransactions
                transactions={recentTransactions}
                onRowClick={handleRowClick}
              />
            </section>
            <DailySpendingChart data={lineData} />
            <MonthlyOverviewChart data={barData} />
          </>
        )}
      </div>

      <TransactionModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditTransaction(null);
        }}
        transaction={editTransaction}
        onSave={() => {
          refetch();
          refetchBalances();
        }}
      />
    </div>
  );
}
