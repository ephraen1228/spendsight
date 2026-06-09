'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { X, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { useTransactionForm } from '@/hooks/useTransactionForm';
import { useCategories } from '@/hooks/useCategories';
import { useAccounts } from '@/hooks/useAccounts';
import { useAccountBalances } from '@/hooks/useAccountBalances';
import { usePeriods } from '@/hooks/usePeriods';
import { useTransactionMutations } from '@/hooks/useTransactionMutations';
import { DatePicker } from '@/components/ui/date-picker';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';
import { showTransactionError } from '@/lib/transaction-errors';
import type { TransactionWithCategory } from '@/lib/transforms';
import type { AccountType } from '@/types';
import { toast } from 'sonner';

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  transaction?: TransactionWithCategory | null;
  onSave: () => void;
}

const TYPE_LABELS: Record<AccountType, string> = {
  cash: 'Cash',
  bank: 'Bank',
  ewallet: 'E-Wallet',
};

const TYPE_ORDER: AccountType[] = ['cash', 'bank', 'ewallet'];

export function TransactionModal({ open, onClose, transaction, onSave }: TransactionModalProps) {
  if (!open) return null;
  return (
    <TransactionModalContent
      onClose={onClose}
      transaction={transaction}
      onSave={onSave}
    />
  );
}

function TransactionModalContent({
  onClose,
  transaction,
  onSave,
}: Omit<TransactionModalProps, 'open'>) {
  const router = useRouter();
  const formatMoney = useFormatCurrency();
  const { categories } = useCategories();
  const { accounts } = useAccounts();
  const { balances } = useAccountBalances();
  const { getPeriodStatus } = usePeriods();
  const { addTransaction, updateTransaction } = useTransactionMutations();
  const { form, errors, setField, validate, reset } = useTransactionForm(transaction);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!transaction) reset();
  }, [transaction, reset]);

  const balanceMap = useMemo(
    () => new Map(balances.map((b) => [b.id, b.current_balance])),
    [balances]
  );

  const groupedAccounts = useMemo(() => {
    const groups: Record<AccountType, typeof accounts> = {
      cash: [],
      bank: [],
      ewallet: [],
    };
    for (const account of accounts) {
      groups[account.type].push(account);
    }
    return groups;
  }, [accounts]);

  const formPeriodStatus = useMemo(() => {
    if (!form.date) return 'open' as const;
    const d = new Date(`${form.date}T12:00:00`);
    return getPeriodStatus(d.getFullYear(), d.getMonth() + 1);
  }, [form.date, getPeriodStatus]);

  const editPeriodLabel = useMemo(() => {
    if (!transaction) return null;
    const d = new Date(`${transaction.date}T12:00:00`);
    const status = getPeriodStatus(d.getFullYear(), d.getMonth() + 1);
    if (status !== 'closed') return null;
    return format(d, 'MMMM yyyy');
  }, [transaction, getPeriodStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    try {
      const payload = {
        type: form.type,
        amount: parseFloat(form.amount),
        description: form.description.trim(),
        category_id: form.category_id || null,
        account_id: form.account_id,
        date: form.date,
      };

      if (transaction) {
        await updateTransaction(transaction.id, payload);
        toast.success('Transaction saved.');
      } else {
        await addTransaction(payload);
        toast.success('Transaction saved.');
      }
      onSave();
      onClose();
    } catch (error) {
      showTransactionError(error, () => router.push('/dashboard/periods'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-xl border border-border bg-card p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {transaction ? 'Edit Transaction' : 'Add Transaction'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground"
          >
            <X size={18} />
          </button>
        </div>

        {editPeriodLabel && (
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-300">
            🔒 This transaction is in a closed period. Reopen {editPeriodLabel} in the Periods
            page to edit it.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Type</label>
            <div className="flex gap-2">
              {(['income', 'expense'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setField('type', t)}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors duration-150 ${
                    form.type === t
                      ? t === 'income'
                        ? 'border border-income/30 bg-income/15 text-income'
                        : 'border border-expense/30 bg-expense/15 text-expense'
                      : 'border border-border bg-secondary text-muted-foreground'
                  }`}
                >
                  {t === 'income' ? 'Income' : 'Expense'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Account</label>
            <select
              value={form.account_id}
              onChange={(e) => setField('account_id', e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">Select an account</option>
              {TYPE_ORDER.map((type) => {
                const group = groupedAccounts[type];
                if (group.length === 0) return null;
                return (
                  <optgroup key={type} label={TYPE_LABELS[type]}>
                    {group.map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.emoji} {account.name} ({TYPE_LABELS[account.type]}) —{' '}
                        {formatMoney(balanceMap.get(account.id) ?? account.initial_balance)}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
            {errors.account_id && (
              <p className="mt-1 text-xs text-expense">{errors.account_id}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono-num">
                $
              </span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.amount}
                onChange={(e) => setField('amount', e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary py-2 pl-7 pr-3 text-sm font-mono-num text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="0.00"
              />
            </div>
            {errors.amount && <p className="mt-1 text-xs text-expense">{errors.amount}</p>}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Description</label>
            <input
              type="text"
              value={form.description}
              onChange={(e) => setField('description', e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="What was this for?"
            />
            {errors.description && (
              <p className="mt-1 text-xs text-expense">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Category</label>
            <select
              value={form.category_id}
              onChange={(e) => setField('category_id', e.target.value)}
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            >
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Date</label>
            <DatePicker value={form.date} onChange={(v) => setField('date', v)} />
            {errors.date && <p className="mt-1 text-xs text-expense">{errors.date}</p>}
          </div>

          {formPeriodStatus === 'closed' && form.date && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2.5 text-sm text-amber-300">
              ⚠️ The period for{' '}
              {format(new Date(`${form.date}T12:00:00`), 'MMMM yyyy')} is closed. Save will fail
              unless you reopen it first.
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : transaction ? (
                'Update'
              ) : (
                'Add'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
