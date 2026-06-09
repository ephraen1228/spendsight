'use client';

import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import type { Account } from '@/hooks/useAccounts';
import type { AccountType } from '@/types';

const EMOJI_OPTIONS = [
  '💵', '💴', '💶', '💷', '🏦', '🏧', '💳', '📱', '💰', '🪙',
  '💹', '📊', '🏠', '🚗', '✈️', '🎓', '🛡️', '💎', '🌐', '⚡',
];

const COLOR_PRESETS = [
  '#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981',
  '#22c55e', '#eab308', '#f97316', '#ef4444', '#ec4899',
];

const TYPE_OPTIONS: { value: AccountType; label: string; emoji: string }[] = [
  { value: 'cash', label: 'Cash', emoji: '💵' },
  { value: 'bank', label: 'Bank', emoji: '🏦' },
  { value: 'ewallet', label: 'E-Wallet', emoji: '📱' },
];

interface AccountModalProps {
  open: boolean;
  onClose: () => void;
  account?: Account | null;
  onSave: (data: Omit<Account, 'id'>) => Promise<void>;
}

export function AccountModal({ open, onClose, account, onSave }: AccountModalProps) {
  const [name, setName] = useState('');
  const [type, setType] = useState<AccountType>('cash');
  const [initialBalance, setInitialBalance] = useState('0');
  const [emoji, setEmoji] = useState('💵');
  const [color, setColor] = useState('#8b5cf6');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (account) {
        setName(account.name);
        setType(account.type);
        setInitialBalance(String(account.initial_balance));
        setEmoji(account.emoji);
        setColor(account.color);
      } else {
        setName('');
        setType('cash');
        setInitialBalance('0');
        setEmoji('💵');
        setColor('#8b5cf6');
      }
    }
  }, [open, account]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Account name is required');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        type,
        initial_balance: parseFloat(initialBalance) || 0,
        emoji,
        color,
        is_active: account?.is_active ?? true,
      });
      toast.success('Account saved.');
      onClose();
    } catch {
      toast.error('Failed to save account');
    } finally {
      setSaving(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">
            {account ? 'Edit Account' : 'Add Account'}
          </h2>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-muted-foreground transition-colors hover:text-foreground"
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
              className="w-full rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              placeholder="Account name"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Type</label>
            <div className="flex gap-2">
              {TYPE_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setType(opt.value)}
                  className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors ${
                    type === opt.value
                      ? 'border border-primary bg-primary/10 text-primary'
                      : 'border border-border bg-secondary text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <span>{opt.emoji}</span>
                  <span className="hidden sm:inline">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium">Initial Balance</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                $
              </span>
              <input
                type="number"
                step="0.01"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="w-full rounded-lg border border-border bg-secondary py-2 pl-7 pr-3 text-sm font-mono-num text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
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
                      : 'bg-secondary hover:bg-secondary/80'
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
                    color === c
                      ? 'scale-110 ring-2 ring-white/30 ring-offset-2 ring-offset-card'
                      : ''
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
                  className="h-7 w-7 rounded-full border border-dashed border-border"
                  style={{ backgroundColor: color }}
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 disabled:opacity-50"
            >
              {saving ? 'Saving...' : account ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
