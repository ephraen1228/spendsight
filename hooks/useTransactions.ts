'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState, useCallback } from 'react';
import type { Database } from '@/lib/database.types';
import type { TransactionWithCategory } from '@/lib/transforms';
import {
  TRANSACTION_SELECT,
  useTransactionMutations,
} from '@/hooks/useTransactionMutations';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

type TransactionInsert = Database['public']['Tables']['transactions']['Insert'];
type TransactionUpdate = Database['public']['Tables']['transactions']['Update'];

interface TransactionFilters {
  type?: 'income' | 'expense' | 'all';
  categoryId?: string;
  search?: string;
  from?: string;
  to?: string;
  page: number;
  pageSize: number;
}

export function useTransactions(filters: TransactionFilters) {
  const { workspaceId } = useWorkspaceId();
  const [transactions, setTransactions] = useState<TransactionWithCategory[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { type, categoryId, search, from, to, page, pageSize } = filters;
  const { addTransaction, updateTransaction, deleteTransaction } = useTransactionMutations();

  const fetchTransactions = useCallback(async () => {
    if (!workspaceId) return;
    setLoading(true);
    setError(null);

    const supabase = createClient();
    let query = supabase
      .from('transactions')
      .select(TRANSACTION_SELECT, { count: 'exact' })
      .eq('user_id', workspaceId)
      .order('date', { ascending: false })
      .order('created_at', { ascending: false });

    if (type && type !== 'all') query = query.eq('type', type);
    if (categoryId) query = query.eq('category_id', categoryId);
    if (search) query = query.ilike('description', `%${search}%`);
    if (from) query = query.gte('date', from);
    if (to) query = query.lte('date', to);

    const rangeFrom = (page - 1) * pageSize;
    const rangeTo = rangeFrom + pageSize - 1;
    query = query.range(rangeFrom, rangeTo);

    const { data, count, error: queryError } = await query;
    if (queryError) {
      setError(queryError.message);
      setLoading(false);
      return;
    }

    setTransactions((data ?? []) as unknown as TransactionWithCategory[]);
    setTotalCount(count ?? 0);
    setLoading(false);
  }, [workspaceId, type, categoryId, search, from, to, page, pageSize]);

  useEffect(() => {
    fetchTransactions().catch((err) => {
      setError(err instanceof Error ? err.message : 'Failed to load transactions');
      setLoading(false);
    });
  }, [fetchTransactions]);

  const addAndRefetch = useCallback(
    async (input: Omit<TransactionInsert, 'user_id'>) => {
      const result = await addTransaction(input);
      await fetchTransactions();
      return result;
    },
    [addTransaction, fetchTransactions]
  );

  const updateAndRefetch = useCallback(
    async (id: string, updates: TransactionUpdate) => {
      const result = await updateTransaction(id, updates);
      await fetchTransactions();
      return result;
    },
    [updateTransaction, fetchTransactions]
  );

  const deleteAndRefetch = useCallback(
    async (id: string) => {
      await deleteTransaction(id);
      await fetchTransactions();
    },
    [deleteTransaction, fetchTransactions]
  );

  return {
    transactions,
    totalCount,
    loading,
    error,
    addTransaction: addAndRefetch,
    updateTransaction: updateAndRefetch,
    deleteTransaction: deleteAndRefetch,
    refetch: fetchTransactions,
  };
}
