'use client';

import { useState, useEffect, useMemo } from 'react';
import { format, subMonths } from 'date-fns';
import { Lock, Unlock } from 'lucide-react';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { usePeriods } from '@/hooks/usePeriods';
import { useFormatCurrency } from '@/hooks/useFormatCurrency';
import { TopBar } from '@/components/layout/TopBar';
import { createClient } from '@/lib/supabase';
import { toast } from 'sonner';

type MonthSummary = {
  year: number;
  month: number;
  label: string;
  transactionCount: number;
  totalAmount: number;
};

export default function PeriodsPage() {
  const formatMoney = useFormatCurrency();
  const { workspaceId } = useWorkspaceId();
  const { periods, loading: periodsLoading, getPeriodStatus, closePeriod, reopenPeriod, refetch } =
    usePeriods();

  const [summaries, setSummaries] = useState<MonthSummary[]>([]);
  const [loadingTx, setLoadingTx] = useState(true);
  const [confirmAction, setConfirmAction] = useState<{
    type: 'close' | 'reopen';
    summary: MonthSummary;
  } | null>(null);
  const [acting, setActing] = useState(false);

  useEffect(() => {
    async function fetchSummaries() {
      if (!workspaceId) return;
      setLoadingTx(true);
      const supabase = createClient();
      const { data, error } = await supabase
        .from('transactions')
        .select('date, amount')
        .eq('user_id', workspaceId);

      if (error) {
        toast.error('Failed to load transaction data');
        setLoadingTx(false);
        return;
      }

      const byMonth = new Map<string, { count: number; total: number }>();
      for (const t of data ?? []) {
        const d = new Date(t.date);
        const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
        const entry = byMonth.get(key) ?? { count: 0, total: 0 };
        entry.count += 1;
        entry.total += Number(t.amount);
        byMonth.set(key, entry);
      }

      const now = new Date();
      const monthKeys = new Set<string>();

      for (let i = 0; i < 12; i++) {
        const d = subMonths(now, i);
        monthKeys.add(`${d.getFullYear()}-${d.getMonth() + 1}`);
      }
      Array.from(byMonth.keys()).forEach((key) => monthKeys.add(key));

      const result: MonthSummary[] = Array.from(monthKeys).map((key) => {
        const [yearStr, monthStr] = key.split('-');
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10);
        const stats = byMonth.get(key) ?? { count: 0, total: 0 };
        const date = new Date(year, month - 1, 1);
        return {
          year,
          month,
          label: format(date, 'MMMM yyyy'),
          transactionCount: stats.count,
          totalAmount: stats.total,
        };
      });

      result.sort((a, b) => (b.year !== a.year ? b.year - a.year : b.month - a.month));
      setSummaries(result);
      setLoadingTx(false);
    }

    fetchSummaries();
  }, [workspaceId]);

  const periodMap = useMemo(() => {
    const map = new Map<string, (typeof periods)[0]>();
    for (const p of periods) {
      map.set(`${p.year}-${p.month}`, p);
    }
    return map;
  }, [periods]);

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setActing(true);
    try {
      if (confirmAction.type === 'close') {
        await closePeriod(confirmAction.summary.year, confirmAction.summary.month);
        toast.success(`${confirmAction.summary.label} closed.`);
      } else {
        await reopenPeriod(confirmAction.summary.year, confirmAction.summary.month);
        toast.success(`${confirmAction.summary.label} reopened.`);
      }
      refetch();
      setConfirmAction(null);
    } catch {
      toast.error('Failed to update period');
    } finally {
      setActing(false);
    }
  };

  const loading = periodsLoading || loadingTx;

  return (
    <div className="min-h-screen bg-background">
      <TopBar
        title="Periods"
        description="Close a period to lock all transactions in that month. Reopen it any time to make corrections."
      />

      <div className="mx-auto max-w-3xl space-y-3 px-4 py-6 sm:px-6 lg:px-8">
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-xl border border-border bg-card p-5">
                <div className="h-5 w-40 rounded bg-muted" />
                <div className="mt-2 h-4 w-24 rounded bg-muted" />
              </div>
            ))}
          </div>
        ) : (
          summaries.map((summary) => {
            const status = getPeriodStatus(summary.year, summary.month);
            const period = periodMap.get(`${summary.year}-${summary.month}`);
            const isClosed = status === 'closed';

            return (
              <div
                key={`${summary.year}-${summary.month}`}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold text-card-foreground">{summary.label}</h3>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        isClosed
                          ? 'bg-amber-500/15 text-amber-400'
                          : 'bg-income/15 text-income'
                      }`}
                    >
                      {isClosed ? <Lock size={12} /> : null}
                      {isClosed ? 'Closed' : 'Open'}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {summary.transactionCount} transaction
                    {summary.transactionCount !== 1 ? 's' : ''} ·{' '}
                    {formatMoney(summary.totalAmount)} total
                  </p>
                  {isClosed && period?.closed_at && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Closed {format(new Date(period.closed_at), 'MMM d yyyy')}
                    </p>
                  )}
                </div>

                <div className="shrink-0">
                  {isClosed ? (
                    <button
                      onClick={() => setConfirmAction({ type: 'reopen', summary })}
                      className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <Unlock size={14} />
                      Reopen
                    </button>
                  ) : (
                    <button
                      onClick={() => setConfirmAction({ type: 'close', summary })}
                      className="inline-flex items-center gap-2 rounded-lg bg-amber-500/15 px-4 py-2 text-sm font-medium text-amber-400 transition-colors hover:bg-amber-500/25"
                    >
                      <Lock size={14} />
                      Close Period
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {confirmAction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setConfirmAction(null)} />
          <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
            <h3 className="text-lg font-semibold">
              {confirmAction.type === 'close' ? 'Close' : 'Reopen'}{' '}
              {confirmAction.summary.label}?
            </h3>
            {confirmAction.type === 'close' ? (
              <p className="mt-3 text-sm text-muted-foreground">
                No transactions can be added or edited for this month until you reopen it. This
                month has {confirmAction.summary.transactionCount} transaction
                {confirmAction.summary.transactionCount !== 1 ? 's' : ''} totalling{' '}
                {formatMoney(confirmAction.summary.totalAmount)}.
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                You&apos;ll be able to add and edit transactions for this month again.
              </p>
            )}
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setConfirmAction(null)}
                className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                disabled={acting}
                className={`flex-1 rounded-lg py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-50 ${
                  confirmAction.type === 'close'
                    ? 'bg-expense hover:opacity-90'
                    : 'bg-primary hover:opacity-90'
                }`}
              >
                {acting
                  ? 'Processing...'
                  : confirmAction.type === 'close'
                    ? 'Yes, Close Period'
                    : 'Reopen'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
