'use client';

import { useState, useEffect } from 'react';
import { useCategories } from '@/hooks/useCategories';
import { useWorkspaceId } from '@/contexts/WorkspaceContext';
import { TopBar } from '@/components/layout/TopBar';
import { CategoryCard } from '@/components/categories/CategoryCard';
import { CategoryModal } from '@/components/categories/CategoryModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PlusCircle } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase';
import type { Database } from '@/lib/database.types';

type Category = Database['public']['Tables']['categories']['Row'];

export default function CategoriesPage() {
  const { workspaceId } = useWorkspaceId();
  const { categories, loading, deleteCategory, refetch } = useCategories();

  const [modalOpen, setModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Category | null>(null);
  const [deleteCount, setDeleteCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [transactionCounts, setTransactionCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    async function fetchCounts() {
      if (!workspaceId) return;
      const supabase = createClient();
      const { data } = await supabase
        .from('transactions')
        .select('category_id')
        .eq('user_id', workspaceId);
      if (data) {
        const counts: Record<string, number> = {};
        for (const t of data) {
          if (t.category_id) {
            counts[t.category_id] = (counts[t.category_id] ?? 0) + 1;
          }
        }
        setTransactionCounts(counts);
      }
    }
    fetchCounts();
  }, [workspaceId, categories]);

  const handleEdit = (c: Category) => {
    setEditCategory(c);
    setModalOpen(true);
  };

  const handleDeleteClick = async (c: Category) => {
    const supabase = createClient();
    const { count } = await supabase
      .from('transactions')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', c.id);
    setDeleteCount(count ?? 0);
    setDeleteConfirm(c);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteConfirm.id);
      toast.success('Category deleted');
      refetch();
    } catch {
      toast.error('Failed to delete category');
    } finally {
      setDeleting(false);
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar title="Categories" description="Organize your spending categories" />

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {categories.length} categor{categories.length !== 1 ? 'ies' : 'y'}
          </p>
          <button
            onClick={() => {
              setEditCategory(null);
              setModalOpen(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            <PlusCircle size={16} />
            Add Category
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse rounded-xl border border-border bg-card p-5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded bg-muted" />
                  <div>
                    <div className="h-4 w-24 rounded bg-muted" />
                    <div className="mt-2 h-3 w-16 rounded bg-muted" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <PlusCircle size={32} />
            </div>
            <h2 className="text-lg font-semibold">No categories yet</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Create categories to organize your transactions
            </p>
            <button
              onClick={() => {
                setEditCategory(null);
                setModalOpen(true);
              }}
              className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              Add your first category
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((c) => (
              <CategoryCard
                key={c.id}
                category={c}
                transactionCount={transactionCounts[c.id] ?? 0}
                onEdit={handleEdit}
                onDelete={handleDeleteClick}
              />
            ))}
          </div>
        )}
      </div>

      <CategoryModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditCategory(null);
        }}
        category={editCategory}
        onSave={refetch}
      />

      <ConfirmDialog
        open={deleteConfirm !== null}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Category"
        description={
          deleteConfirm
            ? `Are you sure you want to delete "${deleteConfirm.name}"?${
                deleteCount > 0
                  ? ` This will unlink ${deleteCount} transaction${deleteCount !== 1 ? 's' : ''}.`
                  : ''
              } This action cannot be undone.`
            : ''
        }
        loading={deleting}
      />
    </div>
  );
}
