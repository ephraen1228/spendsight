'use client';

import { Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface DashboardHeaderProps {
  onAddTransaction: () => void;
}

export function DashboardHeader({ onAddTransaction }: DashboardHeaderProps) {
  const { user } = useAuth();
  const email = user?.email ?? '';
  const initials = email.slice(0, 2).toUpperCase() || '?';

  return (
    <header className="flex items-center justify-between gap-4 border-b border-border pb-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Dashboard</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">Your financial overview</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onAddTransaction}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </button>

        <span
          aria-label="User account"
          title={email}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-secondary text-sm font-medium text-secondary-foreground ring-1 ring-border"
        >
          {initials}
        </span>
      </div>
    </header>
  );
}
