'use client';

import { createClient } from '@/lib/supabase';
import { useEffect, useState, useCallback } from 'react';
import type { Database } from '@/lib/database.types';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';

type Category = Database['public']['Tables']['categories']['Row'];
type CategoryInsert = Database['public']['Tables']['categories']['Insert'];
type CategoryUpdate = Database['public']['Tables']['categories']['Update'];

export function useCategories() {
  const { workspaceId } = useWorkspaceId();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = useCallback(async () => {
    if (!workspaceId) return;
    const supabase = createClient();
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .eq('user_id', workspaceId)
      .order('name');
    if (error) throw error;
    setCategories(data ?? []);
    setLoading(false);
  }, [workspaceId]);

  useEffect(() => {
    fetchCategories().catch(() => setLoading(false));
  }, [fetchCategories]);

  const addCategory = useCallback(
    async (input: Omit<CategoryInsert, 'user_id'>) => {
      if (!workspaceId) return;
      const supabase = createClient();
      const { data, error } = await supabase
        .from('categories')
        .insert({ ...input, user_id: workspaceId })
        .select()
        .single();
      if (error) throw error;
      setCategories((prev) => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
    },
    [workspaceId]
  );

  const updateCategory = useCallback(async (id: string, updates: CategoryUpdate) => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('categories')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? data : c)).sort((a, b) => a.name.localeCompare(b.name))
    );
  }, []);

  const deleteCategory = useCallback(async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('categories').delete().eq('id', id);
    if (error) throw error;
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }, []);

  return { categories, loading, addCategory, updateCategory, deleteCategory, refetch: fetchCategories };
}
