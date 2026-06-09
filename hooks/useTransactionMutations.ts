'use client';

import { useCallback } from 'react';
import { createClient } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';
import { parsePeriodClosedError } from '@/lib/transaction-errors';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

type TransactionInsert = Database['public']['Tables']['transactions']['Insert'];
type TransactionUpdate = Database['public']['Tables']['transactions']['Update'];

export const TRANSACTION_SELECT =
  '*, categories(name, emoji, color), accounts(name, emoji, color, type)';

function wrapMutationError(error: unknown): never {
  const periodMessage = parsePeriodClosedError(error);
  if (periodMessage) {
    throw new Error(`PERIOD_CLOSED:${periodMessage}`);
  }
  throw error;
}

export function useTransactionMutations() {
  const { workspaceId } = useWorkspaceId();

  const addTransaction = useCallback(
    async (input: Omit<TransactionInsert, 'user_id'>) => {
      if (!workspaceId) return;
      const supabase = createClient();
      try {
        const { data, error } = await supabase
          .from('transactions')
          .insert({ ...input, user_id: workspaceId })
          .select(TRANSACTION_SELECT)
          .single();
        if (error) throw error;
        return data;
      } catch (e) {
        wrapMutationError(e);
      }
    },
    [workspaceId]
  );

  const updateTransaction = useCallback(
    async (id: string, updates: TransactionUpdate) => {
      const supabase = createClient();
      try {
        const { data, error } = await supabase
          .from('transactions')
          .update(updates)
          .eq('id', id)
          .select(TRANSACTION_SELECT)
          .single();
        if (error) throw error;
        return data;
      } catch (e) {
        wrapMutationError(e);
      }
    },
    []
  );

  const deleteTransaction = useCallback(async (id: string) => {
    const supabase = createClient();
    try {
      const { error } = await supabase.from('transactions').delete().eq('id', id);
      if (error) throw error;
    } catch (e) {
      wrapMutationError(e);
    }
  }, []);

  return { addTransaction, updateTransaction, deleteTransaction };
}
