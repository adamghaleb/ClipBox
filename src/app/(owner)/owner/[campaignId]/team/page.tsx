"use client";

import { use, useMemo, useState } from "react";
import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Manager";
  lastActive: string;
  approvalsThisWeek: number;
  rejectionsThisWeek: number;
};

type PendingInvite = {
  id: string;
  email: string;
  sentAt: string;
};

export default function TeamManagementPage({
  params,
}: {
  params: Promise<{ campaignId: string }>;
}) {
  const { campaignId } = use(params);
  const campaigns = useDB((s) => s.campaigns);
  const currentUser = useDB((s) => s.currentUser);
  const users = useDB((s) => s.users);

  const campaign = campaigns.find((c) => c.id === campaignId);

  // Build initial team: campaign owner as Admin + 2 mock managers
  const initialTeam = useMemo<TeamMember[]>(() => {
    const ownerUser =
      currentUser || users.find((u) => u.role === "campaign_owner");
    const ownerMember: TeamMember = {
      id: ownerUser?.id || "owner_1",
      name: ownerUser?.username || campaign?.ownerName || "Campaign Owner",
      email: ownerUser?.email || "owner@clipbox.gg",
      role: "Admin",
      lastActive: "2 hours ago",
      approvalsThisWeek: 34,
      rejectionsThisWeek: 8,
    };

    const managers: TeamMember[] = [
      {
        id: "tm_mgr_1",
        name: "Marcus Rodriguez",
        email: "marcus@brand.com",
        role: "Manager",
        lastActive: "5 hours ago",
        approvalsThisWeek: 22,
        rejectionsThisWeek: 5,
      },
      {
        id: "tm_mgr_2",
        name: "Alex Kim",
        email: "alex@brand.com",
        role: "Manager",
        lastActive: "1 day ago",
        approvalsThisWeek: 15,
        rejectionsThisWeek: 3,
      },
    ];

    return [ownerMember, ...managers];
  }, [currentUser, users, campaign?.ownerName]);

  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [members, setMembers] = useState<TeamMember[] | null>(null);
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([
    {
      id: "inv_1",
      email: "jamie@brand.com",
      sentAt: "2 days ago",
    },
  ]);

  // Use local state if modified, otherwise use initial team from store
  const displayMembers = members ?? initialTeam;

  function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!inviteEmail) return;
    setPendingInvites((prev) => [
      ...prev,
      { id: `inv_${Date.now()}`, email: inviteEmail, sentAt: "Just now" },
    ]);
    setInviteEmail("");
    setShowInvite(false);
  }

  function handleRemove(memberId: string) {
    setMembers((prev) =>
      (prev ?? initialTeam).filter((m) => m.id !== memberId),
    );
  }

  function handleCancelInvite(inviteId: string) {
    setPendingInvites((prev) => prev.filter((inv) => inv.id !== inviteId));
  }

  function handleResend(inviteId: string) {
    setPendingInvites((prev) =>
      prev.map((inv) =>
        inv.id === inviteId ? { ...inv, sentAt: "Just now" } : inv,
      ),
    );
  }

  if (!campaign) {
    return (
      <div className="flex h-96 items-center justify-center">
        <p className="text-text-muted">Campaign not found</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Team Management
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Manage team members who can review and moderate submissions for{" "}
            <span className="text-text-secondary font-medium">
              {campaign.name}
            </span>
          </p>
        </div>
        <Button onClick={() => setShowInvite(!showInvite)}>
          {showInvite ? "Cancel" : "Invite Team Member"}
        </Button>
      </div>

      {/* Invite Form */}
      {showInvite && (
        <Card className="p-5">
          <form
            onSubmit={handleInvite}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1">
              <label
                htmlFor="invite-email"
                className="mb-1.5 block text-sm font-medium text-text-secondary"
              >
                Email Address
              </label>
              <input
                id="invite-email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="teammate@brand.com"
                className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
              />
            </div>
            <Button type="submit" className="shrink-0">
              Send Invite
            </Button>
          </form>
        </Card>
      )}

      {/* Team Members */}
      <Card>
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-text-primary">
            Team Members
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Member
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Role
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Last Active
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Approvals
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Rejections
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {displayMembers.map((member) => (
                <tr
                  key={member.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-brand/[0.03]"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")
                          .toUpperCase()
                          .slice(0, 2)}
                      </div>
                      <div>
                        <div className="font-medium text-text-primary">
                          {member.name}
                        </div>
                        <div className="text-xs text-text-muted">
                          {member.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <Badge
                      variant={member.role === "Admin" ? "purple" : "blue"}
                    >
                      {member.role}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-text-muted">
                    {member.lastActive}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right text-status-green">
                    {member.approvalsThisWeek}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right text-status-red">
                    {member.rejectionsThisWeek}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-right">
                    {member.role !== "Admin" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemove(member.id)}
                        className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                      >
                        Remove
                      </Button>
                    ) : (
                      <span className="text-xs text-text-muted">Owner</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pending Invites */}
      {pendingInvites.length > 0 && (
        <Card>
          <div className="px-5 pt-5 pb-3">
            <h2 className="text-lg font-semibold text-text-primary">
              Pending Invites
            </h2>
          </div>
          <div className="divide-y divide-border">
            {pendingInvites.map((invite) => (
              <div
                key={invite.id}
                className="flex items-center justify-between px-5 py-4"
              >
                <div>
                  <div className="text-sm font-medium text-text-primary">
                    {invite.email}
                  </div>
                  <div className="text-xs text-text-muted">
                    Sent {invite.sentAt}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleResend(invite.id)}
                  >
                    Resend
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCancelInvite(invite.id)}
                    className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
