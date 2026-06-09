'use client';

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { DailyLineItem } from '@/lib/transforms';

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

interface DailyLineChartProps {
  data: DailyLineItem[];
}

export function DailyLineChart({ data }: DailyLineChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(0 0% 100% / 0.04)" />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: 'hsl(0 0% 63.9%)' }}
          tickLine={false}
          axisLine={false}
          interval="preserveStartEnd"
        />
        <YAxis
          tick={{ fontSize: 11, fill: 'hsl(0 0% 63.9%)' }}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v: number) => currencyFormatter.format(v)}
          width={70}
        />
        <Tooltip content={<CustomTooltip />} />
        <Line
          type="monotone"
          dataKey="expenses"
          stroke="hsl(0 84% 60%)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
        <Line
          type="monotone"
          dataKey="income"
          stroke="hsl(142 71% 45%)"
          strokeWidth={2}
          dot={false}
          activeDot={{ r: 4 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
