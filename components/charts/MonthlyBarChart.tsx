'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { MonthlyBarItem } from '@/lib/transforms';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

interface CustomTooltipProps {
  active?: boolean;
  payload?: { value: number; dataKey: string }[];
  label?: string;
}

function CustomTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload) return null;
  return (
    <div className="rounded-lg bg-[hsl(225_25%_15%)] border border-[hsl(0_0%_100%/0.06)] px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 text-muted-foreground">{label}</p>
      {payload.map((entry) => (
        <p
          key={entry.dataKey}
          className={
            entry.dataKey === 'income'
              ? 'text-[hsl(142_71%_45%)]'
              : 'text-[hsl(0_84%_60%)]'
          }
        >
          {entry.dataKey === 'income' ? 'Income' : 'Expenses'}:{' '}
          {currencyFormatter.format(entry.value)}
        </p>
      ))}
    </div>
  );
}

interface MonthlyBarChartProps {
  data: MonthlyBarItem[];
}

export function MonthlyBarChart({ data }: MonthlyBarChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 100% / 0.04)" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: 'hsl(0 0% 63.9%)' }}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'hsl(0 0% 63.9%)' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: number) => currencyFormatter.format(v)}
          width={70}
        />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="income" fill="hsl(142 71% 45%)" radius={[4, 4, 0, 0]} maxBarSize={32} />
        <Bar dataKey="expenses" fill="hsl(0 84% 60%)" radius={[4, 4, 0, 0]} maxBarSize={32} />
      </BarChart>
    </ResponsiveContainer>
  );
}
