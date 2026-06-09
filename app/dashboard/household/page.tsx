'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Copy, PlusCircle } from 'lucide-react';
import { TopBar } from '@/components/layout/TopBar';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useHousehold } from '@/hooks/useHousehold';
import { useWorkspace } from '@/contexts/WorkspaceContext';
import { toast } from 'sonner';

export default function HouseholdPage() {
  const { activeWorkspace } = useWorkspace();
  const isOwnWorkspace = activeWorkspace?.is_own ?? true;
  const {
    members,
    pendingInvitations,
    joinedHouseholds,
    loading,
    inviteMember,
    cancelInvitation,
    removeMember,
    leaveHousehold,
  } = useHousehold();

  const [email, setEmail] = useState('');
  const [inviting, setInviting] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [removeMemberId, setRemoveMemberId] = useState<string | null>(null);
  const [cancelInviteId, setCancelInviteId] = useState<string | null>(null);
  const [leaveOwnerId, setLeaveOwnerId] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  const copyLink = async (token: string, id: string) => {
    const link = `${window.location.origin}/invite/${token}`;
    await navigator.clipboard.writeText(link);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setInviting(true);
    setInviteLink(null);
    try {
      const { link } = await inviteMember(email);
      setInviteLink(link);
      setInviteEmail(email.trim());
      setEmail('');
      toast.success('Invitation created');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to send invite';
      toast.error(msg);
    } finally {
      setInviting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <TopBar
        title="Household"
        description="Invite your partner or family members to co-manage finances together."
      />

      <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {isOwnWorkspace && (
          <>
            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold">Current Members</h2>
              {loading ? (
                <div className="mt-4 h-8 animate-pulse rounded bg-muted" />
              ) : members.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">No members yet</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {members.map((m) => (
                    <li
                      key={m.member_id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border/50 px-3 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/20 text-sm font-medium text-primary">
                          {m.display_name.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-sm font-medium">{m.display_name}</p>
                          <p className="text-xs text-muted-foreground">
                            Joined {format(new Date(m.joined_at), 'MMM d, yyyy')}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => setRemoveMemberId(m.member_id)}
                        className="text-sm text-expense transition-colors hover:opacity-80"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-base font-semibold">Pending Invitations</h2>
              {pendingInvitations.length === 0 ? (
                <p className="mt-3 text-sm text-muted-foreground">No pending invitations</p>
              ) : (
                <ul className="mt-4 space-y-3">
                  {pendingInvitations.map((inv) => (
                    <li
                      key={inv.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/50 px-3 py-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{inv.invitee_email}</p>
                        <p className="text-xs text-muted-foreground">
                          Expires {format(new Date(inv.expires_at), 'MMM d, yyyy')}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-400">
                          {inv.status}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyLink(inv.token, inv.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                          <Copy size={12} />
                          {copiedId === inv.id ? 'Link copied!' : 'Copy link'}
                        </button>
                        <button
                          onClick={() => setCancelInviteId(inv.id)}
                          className="rounded-lg px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
                        >
                          Cancel
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}

        {isOwnWorkspace && (
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-base font-semibold">Invite Someone</h2>
            <form onSubmit={handleInvite} className="mt-4 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                required
                className="flex-1 rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                disabled={inviting}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90 disabled:opacity-50"
              >
                <PlusCircle size={16} />
                Send Invite
              </button>
            </form>
            {inviteLink && (
              <div className="mt-4 rounded-lg border border-primary/30 bg-primary/10 p-4">
                <p className="text-sm text-foreground">
                  Share this link with {inviteEmail}. It expires in 7 days.
                </p>
                <div className="mt-2 flex gap-2">
                  <code className="flex-1 truncate rounded bg-secondary px-2 py-1 text-xs text-muted-foreground">
                    {inviteLink}
                  </code>
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(inviteLink)}
                    className="rounded-lg bg-primary px-3 py-1 text-xs text-primary-foreground"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {joinedHouseholds.length > 0 && (
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="text-base font-semibold">Households You&apos;re Part Of</h2>
            <ul className="mt-4 space-y-3">
              {joinedHouseholds.map((h) => (
                <li
                  key={h.owner_id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-border/50 px-3 py-3"
                >
                  <div>
                    <p className="text-sm font-medium">{h.display_name}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {format(new Date(h.joined_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <button
                    onClick={() => setLeaveOwnerId(h.owner_id)}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Leave Household
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <ConfirmDialog
        open={removeMemberId !== null}
        onClose={() => setRemoveMemberId(null)}
        onConfirm={async () => {
          if (!removeMemberId) return;
          setActing(true);
          try {
            await removeMember(removeMemberId);
            toast.success('Member removed');
            setRemoveMemberId(null);
          } catch {
            toast.error('Failed to remove member');
          } finally {
            setActing(false);
          }
        }}
        title="Remove Member"
        description="This person will lose access to your household data."
        loading={acting}
      />

      <ConfirmDialog
        open={cancelInviteId !== null}
        onClose={() => setCancelInviteId(null)}
        onConfirm={async () => {
          if (!cancelInviteId) return;
          setActing(true);
          try {
            await cancelInvitation(cancelInviteId);
            toast.success('Invitation cancelled');
            setCancelInviteId(null);
          } catch {
            toast.error('Failed to cancel invitation');
          } finally {
            setActing(false);
          }
        }}
        title="Cancel Invitation"
        description="This invitation link will no longer work."
        confirmLabel="Cancel Invite"
        confirmVariant="warning"
        loading={acting}
      />

      <ConfirmDialog
        open={leaveOwnerId !== null}
        onClose={() => setLeaveOwnerId(null)}
        onConfirm={async () => {
          if (!leaveOwnerId) return;
          setActing(true);
          try {
            await leaveHousehold(leaveOwnerId);
            toast.success('Left household');
            setLeaveOwnerId(null);
          } catch {
            toast.error('Failed to leave household');
          } finally {
            setActing(false);
          }
        }}
        title="Leave Household"
        description="You will lose access to this household's financial data."
        confirmLabel="Leave Household"
        confirmVariant="warning"
        loading={acting}
      />
    </div>
  );
}
