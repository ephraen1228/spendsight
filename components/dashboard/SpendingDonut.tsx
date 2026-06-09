'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { PieDataItem } from '@/lib/transforms';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';

interface SpendingDonutProps {
  data: PieDataItem[];
}

function CategoryTooltip({
  active,
  payload,
  total,
  formatMoney,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number }>;
  total: number;
  formatMoney: (n: number) => string;
}) {
  if (!active || !payload?.length) return null;
  const item = payload[0];
  const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0';
  return (
    <div className="rounded-lg border border-border bg-popover px-3 py-2 text-sm shadow-lg">
      <p className="font-medium text-popover-foreground">{item.name}</p>
      <p className="font-mono-num text-muted-foreground">
        {formatMoney(item.value)} · {pct}%
      </p>
    </div>
  );
}

export function SpendingDonut({ data }: SpendingDonutProps) {
  const formatMoney = useFormatCurrency();
  const total = data.reduce((sum, c) => sum + c.value, 0);

  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
        <h2 className="text-base font-semibold text-card-foreground">Spending by Category</h2>
        <p className="mt-8 text-center text-sm text-muted-foreground">No expense data this month</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
      <h2 className="text-base font-semibold text-card-foreground">Spending by Category</h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Total {formatMoney(total)} this month</p>

      <div className="mt-4 flex flex-col items-center gap-6 md:flex-row">
        <div className="relative h-56 w-56 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={70}
                outerRadius={100}
                paddingAngle={2}
                stroke="none"
              >
                {data.map((entry) => (
                  <Cell key={entry.category_id} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CategoryTooltip total={total} formatMoney={formatMoney} />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xs text-muted-foreground">Total</span>
            <span className="font-mono-num text-xl font-semibold text-card-foreground">
              {formatMoney(total)}
            </span>
          </div>
        </div>

        <ul className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 md:flex-1">
          {data.map((cat) => {
            const pct = total > 0 ? ((cat.value / total) * 100).toFixed(0) : '0';
            return (
              <li key={cat.category_id} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-sm text-card-foreground">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <span>{cat.emoji}</span>
                  {cat.name}
                </span>
                <span className="text-sm tabular-nums text-muted-foreground">{pct}%</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
