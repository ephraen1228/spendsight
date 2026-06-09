'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState, useCallback } from 'react';
import type { PeriodStatus } from '@/types';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

export type Period = {
  id: string;
  year: number;
  month: number;
  status: PeriodStatus;
  closed_at: string | null;
  reopened_at: string | null;
};

export function usePeriods() {
  const { workspaceId } = useWorkspaceId();
  const [periods, setPeriods] = useState<Period[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPeriods = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('periods')
      .select('id, year, month, status, closed_at, reopened_at')
      .eq('user_id', workspaceId)
      .order('year', { ascending: false })
      .order('month', { ascending: false });

    if (error) throw error;
    setPeriods(data ?? []);
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    fetchPeriods().catch(() => setLoading(false));
  }, [fetchPeriods]);

  const getPeriodStatus = useCallback(
    (year: number, month: number): PeriodStatus => {
      const found = periods.find((p) => p.year === year && p.month === month);
      return found?.status ?? 'open';
    },
    [periods]
  );

  const closePeriod = useCallback(
    async (year: number, month: number) => {
      if (!workspaceId) return;
      const supabase = createClient();
      const closedAt = new Date().toISOString();
      const { data, error } = await supabase
        .from('periods')
        .upsert(
          { user_id: workspaceId, year, month, status: 'closed' as const, closed_at: closedAt },
          { onConflict: 'user_id,year,month' }
        )
        .select('id, year, month, status, closed_at, reopened_at')
        .single();

      if (error) throw error;
      setPeriods((prev) => {
        const filtered = prev.filter((p) => !(p.year === year && p.month === month));
        return [data, ...filtered].sort((a, b) =>
          b.year !== a.year ? b.year - a.year : b.month - a.month
        );
      });
    },
    [workspaceId]
  );

  const reopenPeriod = useCallback(
    async (year: number, month: number) => {
      if (!workspaceId) return;
      const supabase = createClient();
      const reopenedAt = new Date().toISOString();
      const { data, error } = await supabase
        .from('periods')
        .update({ status: 'open', reopened_at: reopenedAt })
        .eq('user_id', workspaceId)
        .eq('year', year)
        .eq('month', month)
        .select('id, year, month, status, closed_at, reopened_at')
        .single();

      if (error) throw error;
      setPeriods((prev) =>
        prev.map((p) => (p.year === year && p.month === month ? data : p))
      );
    },
    [workspaceId]
  );

  return {
    periods,
    loading,
    getPeriodStatus,
    closePeriod,
    reopenPeriod,
    refetch: fetchPeriods,
  };
}
