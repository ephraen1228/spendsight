'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useTransactions } from '@/hooks/useTransactions';
import { useCategories } from '@/hooks/useCategories';
import { useDebounce } from '@/hooks/useDebounce';
import { TopBar } from '@/components/layout/TopBar';
import { TransactionFilters } from '@/components/transactions/TransactionFilters';
import { TransactionModal } from '@/components/transactions/TransactionModal';
import { showTransactionError } from '@/lib/transaction-errors';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { format } from 'date-fns';
import { PlusCircle, Pencil, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { toast } from 'sonner';
import type { TransactionWithCategory } from '@/lib/transforms';

const PAGE_SIZE = 15;

function truncate(str: string, max: number) {
  return str.length > max ? `${str.slice(0, max)}…` : str;
}

export default function TransactionsPage() {
  const router = useRouter();
  const formatMoney = useFormatCurrency();
  const { categories } = useCategories();

  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 300);

  const filters = useMemo(
    () => ({
      type: typeFilter as 'income' | 'expense' | 'all',
      categoryId: categoryFilter || undefined,
      search: debouncedSearch || undefined,
      from: from || undefined,
      to: to || undefined,
      page,
      pageSize: PAGE_SIZE,
    }),
    [typeFilter, categoryFilter, debouncedSearch, from, to, page]
  );

  const { transactions, totalCount, loading, addTransaction, updateTransaction, deleteTransaction, refetch } =
    useTransactions(filters);

  const [modalOpen, setModalOpen] = useState(false);
  const [editTransaction, setEditTransaction] = useState<TransactionWithCategory | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const handleDeleteConfirm = async () => {
    if (!confirmDeleteId) return;
    setDeleting(true);
    try {
      await deleteTransaction(confirmDeleteId);
      toast.success('Transaction deleted.');
      setConfirmDeleteId(null);
      refetch();
    } catch (error) {
      showTransactionError(error, () => router.push('/dashboard/periods'));
    } finally {
      setDeleting(false);
    }
  };

  const handleSave = () => {
    refetch();
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar title="Transactions" description="View and manage all transactions" />

      <div className="mx-auto max-w-7xl space-y-4 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex-1">
            <TransactionFilters
              type={typeFilter}
              categoryId={categoryFilter}
              search={search}
              from={from}
              to={to}
              categories={categories}
              onTypeChange={(v) => { setTypeFilter(v); setPage(1); }}
              onCategoryChange={(v) => { setCategoryFilter(v); setPage(1); }}
              onSearchChange={(v) => { setSearch(v); setPage(1); }}
              onFromChange={(v) => { setFrom(v); setPage(1); }}
              onToChange={(v) => { setTo(v); setPage(1); }}
            />
          </div>
          <button
            onClick={() => {
              setEditTransaction(null);
              setModalOpen(true);
            }}
            className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            <PlusCircle size={16} />
            Add Transaction
          </button>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-xl border border-border bg-card p-4">
                <div className="flex gap-4">
                  <div className="h-4 w-24 rounded bg-muted" />
                  <div className="h-4 w-20 rounded bg-muted" />
                  <div className="h-4 w-40 rounded bg-muted" />
                  <div className="h-4 w-16 rounded bg-muted" />
                  <div className="h-4 w-24 rounded bg-muted" />
                </div>
              </div>
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-muted-foreground">No transactions found</p>
          </div>
        ) : (
          <>
            <div className="overflow-hidden rounded-xl border border-border bg-card">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Category</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Account</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Description</th>
                      <th className="px-4 py-3 text-left font-medium text-muted-foreground">Type</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Amount</th>
                      <th className="px-4 py-3 text-right font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((t) => {
                      const cat = t.categories;
                      const account = t.accounts;
                      return (
                        <tr
                          key={t.id}
                          className="border-b border-border/50 transition-colors hover:bg-secondary/50"
                        >
                          <td className="px-4 py-3 text-muted-foreground">
                            {format(new Date(t.date), 'MMM dd, yyyy')}
                          </td>
                          <td className="px-4 py-3">
                            {cat ? (
                              <span className="inline-flex items-center gap-1.5">
                                <span>{cat.emoji}</span>
                                <span
                                  className="rounded-md px-2 py-0.5 text-xs font-medium"
                                  style={{ backgroundColor: cat.color + '20', color: cat.color }}
                                >
                                  {cat.name}
                                </span>
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {account ? (
                              <span className="inline-flex items-center gap-1 text-sm">
                                <span>{account.emoji}</span>
                                <span className="max-w-[80px] truncate sm:max-w-none">
                                  {truncate(account.name, 12)}
                                </span>
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </td>
                          <td className="px-4 py-3 max-w-[200px] truncate">{t.description}</td>
                          <td className="px-4 py-3">
                            <span
                              className={
                                t.type === 'income'
                                  ? 'rounded-full bg-income/15 px-2.5 py-0.5 text-xs font-medium text-income'
                                  : 'rounded-full bg-expense/15 px-2.5 py-0.5 text-xs font-medium text-expense'
                              }
                            >
                              {t.type}
                            </span>
                          </td>
                          <td
                            className={`px-4 py-3 text-right font-mono-num font-medium ${
                              t.type === 'income' ? 'text-income' : 'text-expense'
                            }`}
                          >
                            {t.type === 'income' ? '+' : '-'}
                            {formatMoney(Number(t.amount))}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => {
                                  setEditTransaction(t);
                                  setModalOpen(true);
                                }}
                                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                onClick={() => setConfirmDeleteId(t.id)}
                                className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-expense/10 hover:text-expense"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2">
              <p className="text-sm text-muted-foreground">
                {totalCount} transaction{totalCount !== 1 ? 's' : ''}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1}
                  className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                </button>
                <span className="text-sm text-muted-foreground">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page >= totalPages}
                  className="rounded-lg border border-border p-2 text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ConfirmDialog
        open={confirmDeleteId !== null}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Transaction"
        description="This will permanently remove this transaction. This action cannot be undone."
        loading={deleting}
      />

      <TransactionModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditTransaction(null);
        }}
        transaction={editTransaction}
        onSave={handleSave}
      />
    </div>
  );
}
