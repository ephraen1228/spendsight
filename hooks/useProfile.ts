'use client';

import { createClient } from '@/lib/supabase';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import type { Profile } from '@/types';

export function useProfile() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (!error && data) {
      setProfile(data as Profile);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = useCallback(
    async (updates: Partial<Profile>) => {
      if (!user) return;
      const supabase = createClient();
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;
      setProfile(data as Profile);
    },
    [user]
  );

  const updateCurrency = useCallback(
    async (currency: { code: string; symbol: string; name: string }) => {
      await updateProfile({
        currency_code: currency.code,
        currency_symbol: currency.symbol,
        currency_name: currency.name,
      });
    },
    [updateProfile]
  );

  return { profile, loading, updateProfile, updateCurrency, refetch: fetchProfile };
}
