'use client';

import { TrendingUp, TrendingDown, DollarSign, Wallet } from 'lucide-react';
import { cn } from '@/lib/utils';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

interface StatCardProps {
  title: string;
  value: number;
  type: 'balance' | 'income' | 'expense' | 'net';
}

const iconMap = {
  balance: Wallet,
  income: TrendingUp,
  expense: TrendingDown,
  net: DollarSign,
};

const colorMap = {
  balance: (v: number) => (v >= 0 ? 'text-[hsl(142_71%_45%)]' : 'text-[hsl(0_84%_60%)]'),
  income: () => 'text-[hsl(142_71%_45%)]',
  expense: () => 'text-[hsl(0_84%_60%)]',
  net: (v: number) => (v >= 0 ? 'text-[hsl(142_71%_45%)]' : 'text-[hsl(0_84%_60%)]'),
};

export function StatCard({ title, value, type }: StatCardProps) {
  const Icon = iconMap[type];
  const colorClass = colorMap[type](value);

  return (
    <div className="surface-card rounded-xl p-5 transition-colors duration-150">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        <Icon size={18} className={colorClass} />
      </div>
      <p className={cn('mt-2 font-mono-num text-2xl font-semibold', colorClass)}>
        {currencyFormatter.format(value)}
      </p>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="surface-card rounded-xl p-5">
      <div className="flex items-center justify-between">
        <div className="h-4 w-24 animate-pulse rounded bg-muted" />
        <div className="h-5 w-5 animate-pulse rounded bg-muted" />
      </div>
      <div className="mt-2 h-8 w-32 animate-pulse rounded bg-muted" />
    </div>
  );
}
