'use client';

import { useState, useMemo } from 'react';
import { Check, Search } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { useProfile } from '@/hooks/useProfile';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { CURRENCIES } from '@/lib/currencies';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { profile, loading, updateCurrency } = useProfile();
  const { refreshWorkspaces } = useWorkspace();
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CURRENCIES;
    return CURRENCIES.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.symbol.toLowerCase().includes(q)
    );
  }, [search]);

  const selectedCode = profile?.currency_code ?? 'USD';

  const handleSelect = async (code: string, symbol: string, name: string) => {
    if (code === selectedCode) return;
    setSaving(true);
    try {
      await updateCurrency({ code, symbol, name });
      await refreshWorkspaces();
      toast.success(`Currency updated to ${name}`);
    } catch {
      toast.error('Failed to update currency');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar title="Settings" description="Manage your preferences" />

      <div className="mx-auto max-w-lg space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-base font-semibold">Preferences</h2>
          <p className="mt-1 text-sm text-muted-foreground">Display Currency</p>

          <div className="relative mt-4">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search currencies..."
              className="w-full rounded-lg border border-border bg-secondary py-2 pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <ul className="mt-3 max-h-80 overflow-y-auto rounded-lg border border-border">
            {loading ? (
              <li className="p-4 text-sm text-muted-foreground">Loading...</li>
            ) : (
              filtered.map((c) => {
                const selected = c.code === selectedCode;
                return (
                  <li key={c.code}>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSelect(c.code, c.symbol, c.name)}
                      className={`flex w-full items-center justify-between gap-3 px-4 py-3 text-left text-sm transition-colors duration-150 hover:bg-secondary/80 disabled:opacity-50 ${
                        selected ? 'bg-primary/10' : ''
                      }`}
                    >
                      <span>
                        <span className="font-mono-num">{c.symbol}</span> {c.name} ({c.code})
                      </span>
                      {selected && <Check size={16} className="shrink-0 text-primary" />}
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          <p className="mt-3 text-xs text-muted-foreground">
            Currency changes apply to your workspace. If you&apos;re co-managing, your co-managers
            see your currency when in your household.
          </p>
        </section>
      </div>
    </div>
  );
}
