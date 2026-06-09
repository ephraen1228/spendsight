'use client';

import { useState } from 'react';
import { useAccounts } from '@/hooks/useAccounts';
import { useAccountBalances } from '@/hooks/useAccountBalances';
import { TopBar } from '@/components/layout/TopBar';
import { AccountCard } from '@/components/accounts/AccountCard';
import { AccountModal } from '@/components/accounts/AccountModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';
import { PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import type { Account } from '@/hooks/useAccounts';
import type { AccountBalance } from '@/hooks/useAccountBalances';

export default function AssetsPage() {
  const formatMoney = useFormatCurrency();
  const { accounts, addAccount, updateAccount, deleteAccount } = useAccounts();
  const { balances, totalAssets, loading, refetch } = useAccountBalances();

  const [modalOpen, setModalOpen] = useState(false);
  const [editAccount, setEditAccount] = useState<Account | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<AccountBalance | null>(null);
  const [deleting, setDeleting] = useState(false);

  const handleSave = async (data: Omit<Account, 'id'>) => {
    if (editAccount) {
      await updateAccount(editAccount.id, data);
    } else {
      await addAccount(data);
    }
    refetch();
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteAccount(deleteConfirm.id);
      toast.success('Account deleted.');
      refetch();
    } catch {
      toast.error('Failed to delete account');
    } finally {
      setDeleting(false);
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar title="Total Assets" description="Track your cash, bank accounts, and e-wallets" />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="rounded-xl border border-border bg-card p-6 flex-1">
            <p className="text-sm font-medium text-muted-foreground">Total Assets</p>
            {loading ? (
              <div className="mt-3 h-10 w-48 animate-pulse rounded bg-muted" />
            ) : (
              <p className="mt-2 text-4xl font-semibold tracking-tight text-primary">
                {formatMoney(totalAssets)}
              </p>
            )}
          </div>
          <button
            onClick={() => {
              setEditAccount(null);
              setModalOpen(true);
            }}
            className="flex shrink-0 items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            <PlusCircle size={16} />
            <span className="hidden sm:inline">Add Account</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="animate-pulse rounded-xl border border-border bg-card p-5">
                <div className="h-8 w-8 rounded bg-muted" />
                <div className="mt-4 h-5 w-32 rounded bg-muted" />
                <div className="mt-3 h-9 w-24 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : balances.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-card py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <PlusCircle size={32} />
            </div>
            <h2 className="text-lg font-semibold">No accounts yet</h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Add your cash, bank accounts, and e-wallets to track your total wealth.
            </p>
            <button
              onClick={() => {
                setEditAccount(null);
                setModalOpen(true);
              }}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
            >
              Add Account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {balances.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                onEdit={(a) => {
                  const match = accounts.find((x) => x.id === a.id);
                  if (match) {
                    setEditAccount(match);
                    setModalOpen(true);
                  }
                }}
                onDelete={setDeleteConfirm}
              />
            ))}
          </div>
        )}
      </div>

      <AccountModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditAccount(null);
        }}
        account={editAccount}
        onSave={handleSave}
      />

      <ConfirmDialog
        open={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Account"
        description="Delete this account? Transactions linked to it will remain but lose their account tag."
        loading={deleting}
      />
    </div>
  );
}
