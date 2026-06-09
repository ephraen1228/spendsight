'use client';

import { Search } from 'lucide-react';
import type { Database } from '@/lib/database.types';
import { DatePicker } from '@/components/ui/date-picker';

type Category = Database['public']['Tables']['categories']['Row'];

interface TransactionFiltersProps {
  type: string;
  categoryId: string;
  search: string;
  from: string;
  to: string;
  categories: Category[];
  onTypeChange: (v: string) => void;
  onCategoryChange: (v: string) => void;
  onSearchChange: (v: string) => void;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
}

export function TransactionFilters({
  type,
  categoryId,
  search,
  from,
  to,
  categories,
  onTypeChange,
  onCategoryChange,
  onSearchChange,
  onFromChange,
  onToChange,
}: TransactionFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative min-w-[200px] flex-1">
        <Search
          size={15}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search transactions..."
          className="w-full rounded-lg border border-border bg-secondary py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      <select
        value={type}
        onChange={(e) => onTypeChange(e.target.value)}
        className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      >
        <option value="all">All Types</option>
        <option value="income">Income</option>
        <option value="expense">Expense</option>
      </select>

      <select
        value={categoryId}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
      >
        <option value="">All Categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.emoji} {c.name}
          </option>
        ))}
      </select>

      <div className="w-full sm:w-44">
        <DatePicker
          value={from}
          onChange={onFromChange}
          placeholder="From date"
          onSelectComplete={() => {
            document.getElementById('filter-to-date')?.focus();
          }}
        />
      </div>
      <div className="w-full sm:w-44">
        <DatePicker
          id="filter-to-date"
          value={to}
          onChange={onToChange}
          placeholder="To date"
        />
      </div>
    </div>
  );
}
