"use client";

import { useState } from "react";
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

const mockTeamMembers: TeamMember[] = [
  {
    id: "tm_1",
    name: "Sarah Chen",
    email: "sarah@brand.com",
    role: "Admin",
    lastActive: "2 hours ago",
    approvalsThisWeek: 34,
    rejectionsThisWeek: 8,
  },
  {
    id: "tm_2",
    name: "Marcus Rodriguez",
    email: "marcus@brand.com",
    role: "Manager",
    lastActive: "5 hours ago",
    approvalsThisWeek: 22,
    rejectionsThisWeek: 5,
  },
  {
    id: "tm_3",
    name: "Alex Kim",
    email: "alex@brand.com",
    role: "Manager",
    lastActive: "1 day ago",
    approvalsThisWeek: 15,
    rejectionsThisWeek: 3,
  },
];

const mockPendingInvites: PendingInvite[] = [
  {
    id: "inv_1",
    email: "jamie@brand.com",
    sentAt: "2 days ago",
  },
];

export default function TeamManagementPage() {
  const [showInvite, setShowInvite] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [members, setMembers] = useState(mockTeamMembers);
  const [pendingInvites, setPendingInvites] = useState(mockPendingInvites);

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
    setMembers((prev) => prev.filter((m) => m.id !== memberId));
  }

  function handleResend(inviteId: string) {
    setPendingInvites((prev) =>
      prev.map((inv) =>
        inv.id === inviteId ? { ...inv, sentAt: "Just now" } : inv,
      ),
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
            Manage team members who can review and moderate submissions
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
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Member
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Role
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Last Active
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Approvals
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Rejections
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr
                  key={member.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand">
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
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
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemove(member.id)}
                      className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                    >
                      Remove
                    </Button>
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
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleResend(invite.id)}
                >
                  Resend
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
