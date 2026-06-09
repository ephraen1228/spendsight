'use client';

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { MonthlyBarItem } from '@/lib/transforms';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';

function MonthlyTooltip({
  active,
  payload,
  label,
  formatMoney,
}: {
  active?: boolean;
  payload?: Array<{ dataKey: string; value: number }>;
  label?: string;
  formatMoney: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const income = payload.find((p) => p.dataKey === 'income')?.value ?? 0;
  const expenses = payload.find((p) => p.dataKey === 'expenses')?.value ?? 0;
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 font-medium text-popover-foreground">{label}</p>
      <p className="font-mono-num text-income">Income: {formatMoney(income)}</p>
      <p className="font-mono-num text-expense">Expenses: {formatMoney(expenses)}</p>
    </div>
  );
}

interface MonthlyOverviewChartProps {
  data: MonthlyBarItem[];
}

export function MonthlyOverviewChart({ data }: MonthlyOverviewChartProps) {
  const formatMoney = useFormatCurrency();

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold text-card-foreground">Monthly Overview</h2>
        <p className="mt-8 text-center text-sm text-muted-foreground">No data yet</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold text-card-foreground">
        Monthly Overview — Last 6 Months
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Income vs expenses by month</p>

      <div className="mt-4 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 100% / 0.08)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'hsl(220 9% 65%)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tick={{ fill: 'hsl(220 9% 65%)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatMoney(v)}
              width={56}
            />
            <Tooltip content={<MonthlyTooltip formatMoney={formatMoney} />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
            <Bar dataKey="income" name="Income" fill="hsl(160 84% 39%)" radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="expenses" name="Expenses" fill="hsl(347 89% 60%)" radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
