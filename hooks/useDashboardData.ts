'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { subMonths } from 'date-fns';
import {
  buildCategoryPieData,
  buildDailyLineData,
  buildMonthlyBarData,
  buildDashboardStats,
  type TransactionWithCategory,
} from '@/lib/transforms';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

export function useDashboardData() {
  const { workspaceId } = useWorkspaceId();
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    const supabase = createClient();
    const sixMonthsAgo = subMonths(new Date(), 6);
    const { data, error } = await supabase
      .from('transactions')
      .select('*, categories(name, emoji, color), accounts(name, emoji, color, type)')
      .eq('user_id', workspaceId)
      .gte('date', sixMonthsAgo.toISOString().slice(0, 10))
      .order('date', { ascending: false });
    if (error) throw error;
    setTransactions((data ?? []) as unknown as TransactionWithCategory[]);
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    fetchData().catch(() => setLoading(false));
  }, [fetchData]);

  const stats = useMemo(() => buildDashboardStats(transactions), [transactions]);
  const pieData = useMemo(() => buildCategoryPieData(transactions), [transactions]);
  const lineData = useMemo(() => buildDailyLineData(transactions), [transactions]);
  const barData = useMemo(() => buildMonthlyBarData(transactions), [transactions]);
  const recentTransactions = useMemo(() => transactions.slice(0, 10), [transactions]);

  return { stats, pieData, lineData, barData, recentTransactions, loading, refetch: fetchData };
}
