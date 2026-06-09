'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState, useCallback } from 'react';
import type { Database } from '@/lib/database.types';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

type AccountRow = Database['public']['Tables']['accounts']['Row'];
type AccountInsert = Database['public']['Tables']['accounts']['Insert'];
type AccountUpdate = Database['public']['Tables']['accounts']['Update'];

export type Account = {
  id: string;
  name: string;
  type: 'cash' | 'bank' | 'ewallet';
  initial_balance: number;
  color: string;
  emoji: string;
  is_active: boolean;
};

function toAccount(row: AccountRow): Account {
  return {
    id: row.id,
    name: row.name,
    type: row.type,
    initial_balance: Number(row.initial_balance),
    color: row.color,
    emoji: row.emoji,
    is_active: row.is_active,
  };
}

export function useAccounts() {
  const { workspaceId } = useWorkspaceId();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { data, error: fetchError } = await supabase
      .from('accounts')
      .select('*')
      .eq('user_id', workspaceId)
      .order('name');

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    setAccounts((data ?? []).map(toAccount));
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const addAccount = useCallback(
    async (input: Omit<Account, 'id'>) => {
      if (!workspaceId) return;
      const supabase = createClient();
      const optimistic: Account = { id: `temp-${Date.now()}`, ...input };
      setAccounts((prev) => [...prev, optimistic].sort((a, b) => a.name.localeCompare(b.name)));

      try {
        const { data, error: insertError } = await supabase
          .from('accounts')
          .insert({ ...input, user_id: workspaceId } as AccountInsert)
          .select()
          .single();
        if (insertError) throw insertError;
        setAccounts((prev) =>
          prev
            .map((a) => (a.id === optimistic.id ? toAccount(data) : a))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
      } catch (e) {
        setAccounts((prev) => prev.filter((a) => a.id !== optimistic.id));
        throw e;
      }
    },
    [workspaceId]
  );

  const updateAccount = useCallback(
    async (id: string, updates: Partial<Account>) => {
      const previous = accounts;
      setAccounts((prev) =>
        prev
          .map((a) => (a.id === id ? { ...a, ...updates } : a))
          .sort((a, b) => a.name.localeCompare(b.name))
      );

      try {
        const supabase = createClient();
        const { data, error: updateError } = await supabase
          .from('accounts')
          .update(updates as AccountUpdate)
          .eq('id', id)
          .select()
          .single();
        if (updateError) throw updateError;
        setAccounts((prev) =>
          prev
            .map((a) => (a.id === id ? toAccount(data) : a))
            .sort((a, b) => a.name.localeCompare(b.name))
        );
      } catch (e) {
        setAccounts(previous);
        throw e;
      }
    },
    [accounts]
  );

  const deleteAccount = useCallback(
    async (id: string) => {
      const previous = accounts;
      setAccounts((prev) => prev.filter((a) => a.id !== id));

      try {
        const supabase = createClient();
        const { error: deleteError } = await supabase.from('accounts').delete().eq('id', id);
        if (deleteError) throw deleteError;
      } catch (e) {
        setAccounts(previous);
        throw e;
      }
    },
    [accounts]
  );

  return {
    accounts,
    loading,
    error,
    addAccount,
    updateAccount,
    deleteAccount,
    refetch: fetchAccounts,
  };
}
