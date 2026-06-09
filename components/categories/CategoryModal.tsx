'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { Database } from '@/lib/database.types';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase';

type Category = Database['public']['Tables']['categories']['Row'];

const EMOJI_OPTIONS = [
  '🏠', '🚗', '🍕', '🛒', '💊', '🎬', '✈️', '📱', '💡', '👔',
  '🎓', '💪', '🎮', '🐕', '🎵', '📷', '☕', '🎁', '📊', '🏦',
  '🔧', '🚌', '🧹', '🪥', '🧒', '💻', '🛡️', '🌿', '📚', '🎲',
];

const COLOR_PRESETS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#06b6d4', '#3b82f6',
  '#64748b', '#a855f7',
];

interface CategoryModalProps {
  open: boolean;
  onClose: () => void;
  category?: Category | null;
  onSave: () => void;
}

export function CategoryModal({ open, onClose, category, onSave }: CategoryModalProps) {
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('📁');
  const [color, setColor] = useState('#6366f1');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (category) {
        setName(category.name);
        setEmoji(category.emoji);
        setColor(category.color);
      } else {
        setName('');
        setEmoji('📁');
        setColor('#6366f1');
      }
    }
  }, [open, category]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Category name is required');
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();

      if (category) {
        const { error } = await supabase
          .from('categories')
          .update({ name: name.trim(), emoji, color })
          .eq('id', category.id);
        if (error) throw error;
        toast.success('Category updated');
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        const { error } = await supabase
          .from('categories')
          .insert({ name: name.trim(), emoji, color, user_id: user!.id });
        if (error) throw error;
        toast.success('Category created');
      }
      onSave();
      onClose();
    } catch {
      toast.error('Failed to save category');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl bg-[hsl(225_25%_15%)] border border-[hsl(0_0%_100%/0.06)] p-6 shadow-xl">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-semibold">
            {category ? 'Edit Category' : 'Add Category'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-[hsl(0_0%_100%/0.1)] bg-[hsl(225_25%_12%)] px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors"
              placeholder="Category name"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Emoji</label>
            <div className="grid grid-cols-10 gap-1.5">
              {EMOJI_OPTIONS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setEmoji(e)}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-base transition-colors ${
                    emoji === e
                      ? 'bg-primary/20 ring-1 ring-primary'
                      : 'bg-[hsl(225_25%_12%)] hover:bg-[hsl(0_0%_100%/0.04)]'
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Color</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-7 w-7 rounded-full transition-transform ${
                    color === c ? 'scale-110 ring-2 ring-white/30 ring-offset-2 ring-offset-[hsl(225_25%_15%)]' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <div className="relative">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="absolute inset-0 h-7 w-7 cursor-pointer opacity-0"
                />
                <div
                  className="h-7 w-7 rounded-full border border-dashed border-[hsl(0_0%_100%/0.2)]"
                  style={{ backgroundColor: color }}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-[hsl(0_0%_100%/0.1)] py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-50"
            >
              {saving ? 'Saving...' : category ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
