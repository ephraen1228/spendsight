'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState, useCallback, useMemo } from 'react';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

export type AccountBalance = {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'ewallet';
  color: string;
  emoji: string;
  initial_balance: number;
  total_income: number;
  total_expenses: number;
  current_balance: number;
};

export function useAccountBalances() {
  const { workspaceId } = useWorkspaceId();
  const [balances, setBalances] = useState<AccountBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBalances = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    setError(null);
    const supabase = createClient();

    const { data, error: fetchError } = await supabase
      .from('account_balances')
      .select('*')
      .eq('user_id', workspaceId)
      .order('name');

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setBalances(
      (data ?? []).map((row) => ({
        id: row.id,
        name: row.name,
        type: row.type,
        color: row.color,
        emoji: row.emoji,
        initial_balance: Number(row.initial_balance),
        total_income: Number(row.total_income),
        total_expenses: Number(row.total_expenses),
        current_balance: Number(row.current_balance),
      }))
    );
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    fetchBalances();
  }, [fetchBalances]);

  const totalAssets = useMemo(
    () => balances.reduce((sum, b) => sum + b.current_balance, 0),
    [balances]
  );

  return { balances, totalAssets, loading, error, refetch: fetchBalances };
}
