'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { createClient } from '@/lib/supabase';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

type InviteDetails = {
  valid: boolean;
  inviter_name?: string;
  inviter_email?: string;
  invitee_email?: string;
  expires_at?: string;
  error_message?: string;
};

export default function InvitePage() {
  const params = useParams();
  const token = params.token as string;
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [details, setDetails] = useState<InviteDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data, error } = await supabase.rpc('get_invitation_details', {
        p_token: token,
      });
      if (error) {
        setDetails({ valid: false, error_message: error.message });
      } else {
        setDetails(data as InviteDetails);
      }
      setLoading(false);
    }
    load();
  }, [token]);

  const handleAccept = async () => {
    if (!user) {
      localStorage.setItem('spendsight_pending_invite', token);
      router.push(`/login?redirect=/invite/${token}`);
      return;
    }

    setAccepting(true);
    const supabase = createClient();
    const { data, error } = await supabase.rpc('accept_invitation', { p_token: token });

    if (error) {
      toast.error(error.message);
      setAccepting(false);
      return;
    }

    const result = data as { success?: boolean; inviter_id?: string; inviter_name?: string; error?: string };
    if (result.error || !result.success) {
      toast.error(result.error ?? 'Failed to accept invitation');
      setAccepting(false);
      return;
    }

    toast.success(`You've joined ${result.inviter_name ?? 'the'} household!`);
    if (result.inviter_id && user) {
      localStorage.setItem(`spendsight_active_workspace_${user.id}`, result.inviter_id);
    }
    router.push('/dashboard');
  };

  const handleDecline = async () => {
    if (user) {
      const supabase = createClient();
      await supabase.from('invitations').update({ status: 'declined' }).eq('token', token);
    }
    router.push('/');
  };

  if (loading || authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!details?.valid) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm rounded-xl border border-border bg-card p-8 text-center">
          <h1 className="text-lg font-semibold">Invitation unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This invitation link is invalid or has expired.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-6 rounded-xl border border-border bg-card p-8">
        <div className="text-center">
          <h1 className="text-2xl font-semibold tracking-tight">You&apos;ve been invited!</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            <span className="text-foreground">{details.inviter_name}</span> (
            {details.inviter_email}) has invited you to co-manage their SpendSight household.
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            This invite is for <span className="text-foreground">{details.invitee_email}</span>
          </p>
          {details.expires_at && (
            <p className="mt-1 text-xs text-muted-foreground">
              Expires {format(new Date(details.expires_at), 'MMM d, yyyy')}
            </p>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleDecline}
            className="flex-1 rounded-lg border border-border py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Decline
          </button>
          <button
            onClick={handleAccept}
            disabled={accepting}
            className="flex-1 rounded-lg bg-primary py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 disabled:opacity-50"
          >
            {accepting ? 'Accepting...' : 'Accept Invitation'}
          </button>
        </div>
      </div>
    </div>
  );
}
