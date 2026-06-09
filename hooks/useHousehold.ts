'use client';

import { createClient } from '@/lib/supabase';
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useWorkspace } from '@/contexts/WorkspaceContext';

export type HouseholdMemberRow = {
  member_id: string;
  display_name: string;
  email: string;
  joined_at: string;
};

export type PendingInvitation = {
  id: string;
  invitee_email: string;
  token: string;
  expires_at: string;
  status: string;
};

export type JoinedHousehold = {
  owner_id: string;
  display_name: string;
  joined_at: string;
};

export function useHousehold() {
  const { user } = useAuth();
  const { switchWorkspace, refreshWorkspaces } = useWorkspace();
  const [members, setMembers] = useState<HouseholdMemberRow[]>([]);
  const [pendingInvitations, setPendingInvitations] = useState<PendingInvitation[]>([]);
  const [joinedHouseholds, setJoinedHouseholds] = useState<JoinedHousehold[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHousehold = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const supabase = createClient();

    const { data: memberRows } = await supabase
      .from('household_members')
      .select('member_id, joined_at')
      .eq('owner_id', user.id);

    const memberIds = (memberRows ?? []).map((m) => m.member_id);
    let memberList: HouseholdMemberRow[] = [];

    if (memberIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, display_name')
        .in('id', memberIds);

      const profileMap = new Map((profiles ?? []).map((p) => [p.id, p.display_name]));

      memberList = (memberRows ?? []).map((m) => ({
        member_id: m.member_id,
        display_name: profileMap.get(m.member_id) || 'Member',
        email: '',
        joined_at: m.joined_at,
      }));
    }

    const { data: invites } = await supabase
      .from('invitations')
      .select('id, invitee_email, token, expires_at, status')
      .eq('inviter_id', user.id)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    const { data: myMemberships } = await supabase
      .from('household_members')
      .select('owner_id, joined_at')
      .eq('member_id', user.id);

    const ownerIds = (myMemberships ?? []).map((m) => m.owner_id);
    let households: JoinedHousehold[] = [];

    if (ownerIds.length > 0) {
      const { data: ownerProfiles } = await supabase
        .from('profiles')
        .select('id, display_name')
        .in('id', ownerIds);

      const nameMap = new Map((ownerProfiles ?? []).map((p) => [p.id, p.display_name]));
      households = (myMemberships ?? []).map((m) => ({
        owner_id: m.owner_id,
        display_name: nameMap.get(m.owner_id) || 'Household',
        joined_at: m.joined_at,
      }));
    }

    setMembers(memberList);
    setPendingInvitations((invites ?? []) as PendingInvitation[]);
    setJoinedHouseholds(households);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchHousehold();
  }, [fetchHousehold]);

  const inviteMember = useCallback(
    async (email: string) => {
      if (!user) throw new Error('Not authenticated');
      const supabase = createClient();
      const normalized = email.trim().toLowerCase();

      const { data: existingInvite } = await supabase
        .from('invitations')
        .select('id')
        .eq('inviter_id', user.id)
        .eq('invitee_email', normalized)
        .eq('status', 'pending')
        .maybeSingle();

      if (existingInvite) throw new Error('Already invited');

      const { data: acceptedInvite } = await supabase
        .from('invitations')
        .select('id')
        .eq('inviter_id', user.id)
        .eq('invitee_email', normalized)
        .eq('status', 'accepted')
        .maybeSingle();

      if (acceptedInvite) throw new Error('Already a member');

      const { data, error } = await supabase
        .from('invitations')
        .insert({ inviter_id: user.id, invitee_email: normalized })
        .select('token')
        .single();

      if (error) throw error;

      const link = `${window.location.origin}/invite/${data.token}`;
      await fetchHousehold();
      return { token: data.token, link };
    },
    [user, fetchHousehold]
  );

  const cancelInvitation = useCallback(
    async (id: string) => {
      const supabase = createClient();
      const { error } = await supabase
        .from('invitations')
        .update({ status: 'cancelled' })
        .eq('id', id);
      if (error) throw error;
      await fetchHousehold();
    },
    [fetchHousehold]
  );

  const removeMember = useCallback(
    async (member_id: string) => {
      if (!user) return;
      const supabase = createClient();
      const { error } = await supabase
        .from('household_members')
        .delete()
        .eq('owner_id', user.id)
        .eq('member_id', member_id);
      if (error) throw error;
      await fetchHousehold();
    },
    [user, fetchHousehold]
  );

  const leaveHousehold = useCallback(
    async (owner_id: string) => {
      if (!user) return;
      const supabase = createClient();
      const { error } = await supabase
        .from('household_members')
        .delete()
        .eq('owner_id', owner_id)
        .eq('member_id', user.id);
      if (error) throw error;
      switchWorkspace(user.id);
      await refreshWorkspaces();
      await fetchHousehold();
    },
    [user, switchWorkspace, refreshWorkspaces, fetchHousehold]
  );

  return {
    members,
    pendingInvitations,
    joinedHouseholds,
    loading,
    inviteMember,
    cancelInvitation,
    removeMember,
    leaveHousehold,
    refetch: fetchHousehold,
  };
}
