'use client';

import { Pencil, Trash2 } from 'lucide-react';
import type { AccountBalance } from '@/hooks/useAccountBalances';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';

const TYPE_LABELS: Record<AccountBalance['type'], string> = {
  cash: 'Cash',
  bank: 'Bank',
  ewallet: 'E-Wallet',
};

interface AccountCardProps {
  account: AccountBalance;
  onEdit: (account: AccountBalance) => void;
  onDelete: (account: AccountBalance) => void;
}

export function AccountCard({ account, onEdit, onDelete }: AccountCardProps) {
  const formatMoney = useFormatCurrency();
  const netChange = account.current_balance - account.initial_balance;

  return (
    <div
      className="relative overflow-hidden rounded-xl border border-border bg-card p-5"
      style={{ borderLeftWidth: '3px', borderLeftColor: account.color }}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-3xl">{account.emoji}</span>
        <div className="flex gap-1">
          <button
            onClick={() => onEdit(account)}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            title="Edit account"
          >
            <Pencil size={14} />
          </button>
          <button
            onClick={() => onDelete(account)}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-expense/10 hover:text-expense"
            title="Delete account"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <h3 className="mt-3 font-semibold text-card-foreground">{account.name}</h3>
      <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
        {TYPE_LABELS[account.type]}
      </span>

      <p
        className={`mt-4 text-3xl font-semibold tracking-tight ${
          account.current_balance >= 0 ? 'text-income' : 'text-expense'
        }`}
      >
        {formatMoney(account.current_balance)}
      </p>

      <div className="mt-3 space-y-1 text-xs text-muted-foreground">
        <p>Initial: {formatMoney(account.initial_balance)}</p>
        <p>
          Net change:{' '}
          <span className={netChange >= 0 ? 'text-income' : 'text-expense'}>
            {netChange >= 0 ? '+' : '-'}
            {formatMoney(Math.abs(netChange))}
          </span>
        </p>
      </div>
    </div>
  );
}
