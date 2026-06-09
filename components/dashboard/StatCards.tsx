'use client';

import { ArrowDownLeft, ArrowUpRight, PiggyBank, Wallet, Landmark } from 'lucide-react';
import type { DashboardStats } from '@/lib/transforms';
import { format } from 'date-fns';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';

interface StatCardsProps {
  stats: DashboardStats;
  totalAssets: number;
}

export function StatCards({ stats, totalAssets }: StatCardsProps) {
  const formatMoney = useFormatCurrency();
  const savingsRate =
    stats.monthIncome > 0
      ? ((stats.monthIncome - stats.monthExpenses) / stats.monthIncome) * 100
      : 0;

  const monthLabel = format(new Date(), 'MMMM');

  const otherCards = [
    {
      label: 'Net Balance',
      value: formatMoney(stats.totalBalance),
      icon: Wallet,
      valueClass: stats.totalBalance >= 0 ? 'text-income' : 'text-expense',
      iconClass:
        stats.totalBalance >= 0
          ? 'bg-income/10 text-income'
          : 'bg-expense/10 text-expense',
      hint: 'All-time balance',
    },
    {
      label: 'Income',
      value: formatMoney(stats.monthIncome),
      icon: ArrowUpRight,
      valueClass: 'text-income',
      iconClass: 'bg-income/10 text-income',
      hint: `${monthLabel} total`,
    },
    {
      label: 'Expenses',
      value: formatMoney(stats.monthExpenses),
      icon: ArrowDownLeft,
      valueClass: 'text-expense',
      iconClass: 'bg-expense/10 text-expense',
      hint: `${monthLabel} total`,
    },
    {
      label: 'Savings Rate',
      value: `${savingsRate.toFixed(1)}%`,
      icon: PiggyBank,
      valueClass: 'text-primary',
      iconClass: 'bg-primary/10 text-primary',
      hint: 'of income saved',
    },
  ];

  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      <div className="col-span-2 rounded-xl border border-border bg-card p-5 lg:col-span-1">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-muted-foreground">Total Assets</p>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Landmark className="h-5 w-5" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-4 font-mono-num text-3xl font-semibold tracking-tight text-primary">
          {formatMoney(totalAssets)}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">Across all accounts</p>
      </div>

      {otherCards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{card.label}</p>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${card.iconClass}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
            <p className={`mt-4 font-mono-num text-3xl font-semibold tracking-tight ${card.valueClass}`}>
              {card.value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
          </div>
        );
      })}
    </section>
  );
}

export function StatCardsSkeleton() {
  return (
    <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
      {[0, 1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className={`rounded-xl border border-border bg-card p-5 ${i === 0 ? 'col-span-2 lg:col-span-1' : ''}`}
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 animate-pulse rounded bg-muted" />
            <div className="h-9 w-9 animate-pulse rounded-lg bg-muted" />
          </div>
          <div className="mt-4 h-9 w-32 animate-pulse rounded bg-muted" />
          <div className="mt-2 h-3 w-20 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </section>
  );
}
