import { format, subDays, startOfMonth, endOfMonth, subMonths } from 'date-fns';

import type { AccountType } from '@/types';

export type TransactionWithCategory = {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  description: string;
  date: string;
  category_id: string | null;
  account_id: string | null;
  categories: { name: string; emoji: string; color: string } | null;
  accounts: { name: string; emoji: string; color: string; type: AccountType } | null;
};

export interface PieDataItem {
  category_id: string;
  name: string;
  emoji: string;
  color: string;
  value: number;
  percent: number;
}

export interface DailyLineItem {
  date: string;
  label: string;
  expenses: number;
  income: number;
}

export interface MonthlyBarItem {
  month: string;
  label: string;
  income: number;
  expenses: number;
}

export interface DashboardStats {
  totalBalance: number;
  monthIncome: number;
  monthExpenses: number;
  monthNet: number;
}

export function buildCategoryPieData(transactions: TransactionWithCategory[]): PieDataItem[] {
  const expenses = transactions.filter((t) => t.type === 'expense');
  if (expenses.length === 0) return [];

  const grouped = new Map<string, { sum: number; name: string; emoji: string; color: string }>();
  let total = 0;

  for (const t of expenses) {
    const key = t.category_id ?? 'uncategorized';
    const existing = grouped.get(key);
    const meta = t.categories ?? { name: 'Uncategorized', emoji: '📦', color: '#6366f1' };
    if (existing) {
      existing.sum += Number(t.amount);
    } else {
      grouped.set(key, { sum: Number(t.amount), ...meta });
    }
    total += Number(t.amount);
  }

  return Array.from(grouped.entries())
    .map(([category_id, data]) => ({
      category_id,
      name: data.name,
      emoji: data.emoji,
      color: data.color,
      value: data.sum,
      percent: total > 0 ? (data.sum / total) * 100 : 0,
    }))
    .sort((a, b) => b.value - a.value);
}

export function buildDailyLineData(transactions: TransactionWithCategory[]): DailyLineItem[] {
  const now = new Date();
  const days: Map<string, { expenses: number; income: number }> = new Map();

  for (let i = 29; i >= 0; i--) {
    const d = subDays(now, i);
    const key = format(d, 'yyyy-MM-dd');
    days.set(key, { expenses: 0, income: 0 });
  }

  for (const t of transactions) {
    const key = format(new Date(t.date), 'yyyy-MM-dd');
    const entry = days.get(key);
    if (entry) {
      if (t.type === 'expense') entry.expenses += Number(t.amount);
      else entry.income += Number(t.amount);
    }
  }

  return Array.from(days.entries()).map(([date, data]) => ({
    date,
    label: format(new Date(date), 'MMM dd'),
    ...data,
  }));
}

export function buildMonthlyBarData(transactions: TransactionWithCategory[]): MonthlyBarItem[] {
  const now = new Date();
  const months: Map<string, { income: number; expenses: number }> = new Map();

  for (let i = 5; i >= 0; i--) {
    const m = subMonths(now, i);
    const key = format(m, 'yyyy-MM');
    months.set(key, { income: 0, expenses: 0 });
  }

  for (const t of transactions) {
    const key = format(new Date(t.date), 'yyyy-MM');
    const entry = months.get(key);
    if (entry) {
      if (t.type === 'income') entry.income += Number(t.amount);
      else entry.expenses += Number(t.amount);
    }
  }

  return Array.from(months.entries()).map(([month, data]) => ({
    month,
    label: format(new Date(month + '-01'), 'MMM yy'),
    ...data,
  }));
}

export function buildDashboardStats(transactions: TransactionWithCategory[]): DashboardStats {
  const now = new Date();
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  let totalIncome = 0;
  let totalExpenses = 0;
  let monthIncome = 0;
  let monthExpenses = 0;

  for (const t of transactions) {
    const amt = Number(t.amount);
    const d = new Date(t.date);
    if (t.type === 'income') {
      totalIncome += amt;
      if (d >= monthStart && d <= monthEnd) monthIncome += amt;
    } else {
      totalExpenses += amt;
      if (d >= monthStart && d <= monthEnd) monthExpenses += amt;
    }
  }

  return {
    totalBalance: totalIncome - totalExpenses,
    monthIncome,
    monthExpenses,
    monthNet: monthIncome - monthExpenses,
  };
}
