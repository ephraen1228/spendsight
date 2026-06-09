'use client';

import { Pencil, Trash2 } from 'lucide-react';
import type { Database } from '@/lib/database.types';

type Category = Database['public']['Tables']['categories']['Row'];

interface CategoryCardProps {
  category: Category;
  transactionCount: number;
  onEdit: (c: Category) => void;
  onDelete: (c: Category) => void;
}

export function CategoryCard({ category, transactionCount, onEdit, onDelete }: CategoryCardProps) {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card transition-colors duration-150"
      style={{ borderLeftWidth: '3px', borderLeftColor: category.color }}
    >
      <div className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{category.emoji}</span>
            <div>
              <h3 className="font-medium">{category.name}</h3>
              <p className="text-xs text-muted-foreground">
                {transactionCount} transaction{transactionCount !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => onEdit(category)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => onDelete(category)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-expense/10 hover:text-expense"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
