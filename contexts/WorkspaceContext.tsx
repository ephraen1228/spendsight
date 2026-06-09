'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { createClient } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { DEFAULT_CURRENCY } from '@/lib/currencies';
import type { Workspace } from '@/types';

type WorkspaceContextValue = {
  activeWorkspace: Workspace | null;
  availableWorkspaces: Workspace[];
  switchWorkspace: (owner_id: string) => void;
  loading: boolean;
  refreshWorkspaces: () => Promise<void>;
};

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

function profileToWorkspace(
  profile: {
    id: string;
    display_name: string | null;
    currency_code: string | null;
    currency_symbol: string | null;
    currency_name: string | null;
  },
  is_own: boolean
): Workspace {
  return {
    owner_id: profile.id,
    display_name: profile.display_name || 'My Household',
    currency_code: profile.currency_code || DEFAULT_CURRENCY.code,
    currency_symbol: profile.currency_symbol || DEFAULT_CURRENCY.symbol,
    currency_name: profile.currency_name || DEFAULT_CURRENCY.name,
    is_own,
  };
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [availableWorkspaces, setAvailableWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [loading, setLoading] = useState(true);

  const storageKey = user ? `spendsight_active_workspace_${user.id}` : null;

  const loadWorkspaces = useCallback(async () => {
    if (!user) {
      setAvailableWorkspaces([]);
      setActiveWorkspace(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const supabase = createClient();

    const { data: ownProfile } = await supabase
      .from('profiles')
      .select('id, display_name, currency_code, currency_symbol, currency_name')
      .eq('id', user.id)
      .maybeSingle();

    const ownWorkspace = profileToWorkspace(
      ownProfile ?? {
        id: user.id,
        display_name: user.email?.split('@')[0] ?? 'My Household',
        currency_code: DEFAULT_CURRENCY.code,
        currency_symbol: DEFAULT_CURRENCY.symbol,
        currency_name: DEFAULT_CURRENCY.name,
      },
      true
    );

    const { data: memberships } = await supabase
      .from('household_members')
      .select('owner_id')
      .eq('member_id', user.id);

    const ownerIds = Array.from(new Set((memberships ?? []).map((m) => m.owner_id)));
    let memberWorkspaces: Workspace[] = [];

    if (ownerIds.length > 0) {
      const { data: ownerProfiles } = await supabase
        .from('profiles')
        .select('id, display_name, currency_code, currency_symbol, currency_name')
        .in('id', ownerIds);

      memberWorkspaces = (ownerProfiles ?? []).map((p) => profileToWorkspace(p, false));
    }

    const workspaces = [ownWorkspace, ...memberWorkspaces];
    setAvailableWorkspaces(workspaces);

    const savedId = storageKey ? localStorage.getItem(storageKey) : null;
    const saved = workspaces.find((w) => w.owner_id === savedId);
    setActiveWorkspace(saved ?? ownWorkspace);
    setLoading(false);
  }, [user, storageKey]);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  const switchWorkspace = useCallback(
    (owner_id: string) => {
      const next = availableWorkspaces.find((w) => w.owner_id === owner_id);
      if (!next) return;
      setActiveWorkspace(next);
      if (storageKey) {
        localStorage.setItem(storageKey, owner_id);
      }
    },
    [availableWorkspaces, storageKey]
  );

  const value = useMemo(
    () => ({
      activeWorkspace,
      availableWorkspaces,
      switchWorkspace,
      loading,
      refreshWorkspaces: loadWorkspaces,
    }),
    [activeWorkspace, availableWorkspaces, switchWorkspace, loading, loadWorkspaces]
  );

  return (
    <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return ctx;
}

export function useWorkspaceId() {
  const { activeWorkspace, loading } = useWorkspace();
  return { workspaceId: activeWorkspace?.owner_id, loading };
}
