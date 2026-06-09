'use client';

import { ResponsiveContainer, PieChart, Pie, Tooltip, Cell } from 'recharts';
import type { PieDataItem } from '@/lib/transforms';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

interface CustomTooltipProps {
  active?: boolean;
  payload?: { payload: PieDataItem }[];
}

function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload?.[0]) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg bg-[hsl(225_25%_15%)] border border-[hsl(0_0%_100%/0.06)] px-3 py-2 text-xs shadow-lg">
      <p>
        {item.emoji} {item.name}
      </p>
      <p className="mt-1 font-mono-num font-medium">{currencyFormatter.format(item.value)}</p>
    </div>
  );
}

interface CategoryDonutProps {
  data: PieDataItem[];
}

export function CategoryDonut({ data }: CategoryDonutProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  return (
    <div>
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={90}
            strokeWidth={0}
            paddingAngle={2}
          >
            {data.map((entry, idx) => (
              <Cell key={idx} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="mt-2 space-y-1.5 max-h-[80px] overflow-y-auto">
        {data.slice(0, 5).map((item) => (
          <div key={item.category_id} className="flex items-center gap-2 text-xs">
            <span>{item.emoji}</span>
            <span className="flex-1 truncate text-foreground">{item.name}</span>
            <span className="font-mono-num text-muted-foreground">{item.percent.toFixed(1)}%</span>
          </div>
        ))}
        {data.length > 5 && (
          <p className="text-xs text-muted-foreground">+{data.length - 5} more</p>
        )}
      </div>
    </div>
  );
}
