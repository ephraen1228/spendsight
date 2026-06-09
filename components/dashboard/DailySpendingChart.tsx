'use client';

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DailyLineItem } from '@/lib/transforms';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';

interface DailySpendingChartProps {
  data: DailyLineItem[];
}

function DailyTooltip({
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

export function DailySpendingChart({ data }: DailySpendingChartProps) {
  const formatMoney = useFormatCurrency();

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold text-card-foreground">Daily Activity — Last 30 Days</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Income and expenses over time</p>

      <div className="mt-4 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 100% / 0.08)" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fill: 'hsl(220 9% 65%)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              interval={4}
            />
            <YAxis
              tick={{ fill: 'hsl(220 9% 65%)', fontSize: 12 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => formatMoney(v)}
              width={56}
            />
            <Tooltip content={<DailyTooltip formatMoney={formatMoney} />} />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} />
            <Line
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="hsl(160 84% 39%)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="expenses"
              name="Expenses"
              stroke="hsl(347 89% 60%)"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
