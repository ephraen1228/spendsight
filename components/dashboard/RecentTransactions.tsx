'use client';

import { format } from 'date-fns';
import type { TransactionWithCategory } from '@/lib/transforms';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';

interface RecentTransactionsProps {
  transactions: TransactionWithCategory[];
  onRowClick: (t: TransactionWithCategory) => void;
}

function truncate(str: string, max: number) {
  return str.length > max ? `${str.slice(0, max)}…` : str;
}

export function RecentTransactions({ transactions, onRowClick }: RecentTransactionsProps) {
  const formatMoney = useFormatCurrency();
  if (transactions.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-base font-semibold text-card-foreground">
          Recent Transactions
        </h2>
        <p className="mt-8 text-center text-sm text-muted-foreground">
          No transactions yet
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-base font-semibold text-card-foreground">
        Recent Transactions
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">Latest activity</p>

      <ul className="mt-4 flex flex-col">
        {transactions.map((tx) => {
          const isIncome = tx.type === 'income';
          const cat = tx.categories;
          const account = tx.accounts;
          return (
            <li key={tx.id}>
              <button
                type="button"
                onClick={() => onRowClick(tx)}
                className="flex w-full items-center gap-3 border-b border-border py-3 text-left transition-colors last:border-0 hover:bg-secondary/50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-base">
                  {cat?.emoji ?? (isIncome ? '💰' : '📦')}
                </span>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-card-foreground">
                    {tx.description}
                  </p>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">
                      {cat?.name ?? 'Uncategorized'}
                    </span>
                    {account ? (
                      <span className="text-xs text-muted-foreground sm:hidden">
                        {account.emoji} {truncate(account.name, 12)}
                      </span>
                    ) : (
                      <span className="text-xs text-muted-foreground sm:hidden">—</span>
                    )}
                    <span className="hidden text-xs text-muted-foreground sm:inline">
                      {account ? (
                        <>
                          {account.emoji} {account.name}
                        </>
                      ) : (
                        '—'
                      )}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(tx.date), 'MMM d')}
                    </span>
                  </div>
                </div>

                <span
                  className={`shrink-0 text-sm font-semibold tabular-nums ${
                    isIncome ? 'text-income' : 'text-expense'
                  }`}
                >
                  {isIncome ? '+' : '-'}
                  {formatMoney(Number(tx.amount))}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
