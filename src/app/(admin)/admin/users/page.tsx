"use client";

import { useState } from "react";
import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Search, Shield, Ban, Eye } from "lucide-react";

export default function AdminUsersPage() {
  const users = useDB((s) => s.users);
  const updateUserStatus = useDB((s) => s.updateUserStatus);

  const [search, setSearch] = useState("");
  const [confirmTarget, setConfirmTarget] = useState<{
    userId: string;
    username: string;
    currentStatus: string;
  } | null>(null);

  // Only show creator users in the management table
  const creatorUsers = users.filter((u) => u.role === "creator");
  const filtered = creatorUsers.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  );

  function handleToggleStatus(
    userId: string,
    username: string,
    currentStatus: string,
  ) {
    setConfirmTarget({ userId, username, currentStatus });
  }

  function handleConfirmStatusChange() {
    if (!confirmTarget) return;
    updateUserStatus(
      confirmTarget.userId,
      confirmTarget.currentStatus === "active" ? "suspended" : "active",
    );
    setConfirmTarget(null);
  }

  const isSuspending = confirmTarget?.currentStatus === "active";

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-text-primary">
          User Management
        </h1>
        <div className="text-sm text-text-muted">
          {creatorUsers.length} total users
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          className="w-full bg-bg-elevated border border-border rounded-xl pl-10 pr-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
          placeholder="Search by username, email, or linked account..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-text-secondary font-medium">
                  User
                </th>
                <th className="text-left px-4 py-3 text-text-secondary font-medium">
                  Status
                </th>
                <th className="text-right px-4 py-3 text-text-secondary font-medium">
                  Approval
                </th>
                <th className="text-right px-4 py-3 text-text-secondary font-medium">
                  Submissions
                </th>
                <th className="text-right px-4 py-3 text-text-secondary font-medium">
                  Earnings
                </th>
                <th className="text-left px-4 py-3 text-text-secondary font-medium">
                  Platforms
                </th>
                <th className="text-right px-4 py-3 text-text-secondary font-medium">
                  Flags
                </th>
                <th className="text-right px-4 py-3 text-text-secondary font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-border hover:bg-brand/[0.03] transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium">{u.username}</div>
                    <div className="text-xs text-text-muted">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={u.status === "active" ? "green" : "red"}>
                      {u.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={
                        u.approvalRate >= 80
                          ? "text-status-green"
                          : u.approvalRate >= 40
                            ? "text-status-amber"
                            : "text-status-red"
                      }
                    >
                      {u.approvalRate}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">{u.totalSubmissions}</td>
                  <td className="px-4 py-3 text-right">
                    ${u.lifetimeEarnings.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      {u.verifiedPlatforms.map((p) => (
                        <Badge key={p} variant="blue" className="text-[10px]">
                          {p}
                        </Badge>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.flags > 0 ? (
                      <span className="text-status-red font-medium">
                        {u.flags}
                      </span>
                    ) : (
                      <span className="text-text-muted">0</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        className="p-1.5 hover:bg-bg-elevated rounded-lg transition-colors cursor-pointer"
                        title="View Profile"
                        aria-label="View Profile"
                      >
                        <Eye className="w-3.5 h-3.5 text-text-muted" />
                      </button>
                      <button
                        className="p-1.5 hover:bg-bg-elevated rounded-lg transition-colors cursor-pointer"
                        title="Adjust Trust Score"
                        aria-label="Adjust Trust Score"
                      >
                        <Shield className="w-3.5 h-3.5 text-text-muted" />
                      </button>
                      <button
                        className="p-1.5 hover:bg-bg-elevated rounded-lg transition-colors cursor-pointer"
                        title={
                          u.status === "active" ? "Suspend" : "Lift Suspension"
                        }
                        aria-label={
                          u.status === "active"
                            ? "Suspend User"
                            : "Lift Suspension"
                        }
                        onClick={() =>
                          handleToggleStatus(u.id, u.username, u.status)
                        }
                      >
                        <Ban
                          className={`w-3.5 h-3.5 ${
                            u.status === "suspended"
                              ? "text-status-red"
                              : "text-text-muted"
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Confirm Dialog for user status changes */}
      <ConfirmDialog
        isOpen={!!confirmTarget}
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setConfirmTarget(null)}
        title={
          isSuspending
            ? `Suspend ${confirmTarget?.username ?? "user"}?`
            : `Reactivate ${confirmTarget?.username ?? "user"}?`
        }
        description={
          isSuspending
            ? "This will immediately prevent the user from submitting clips, earning payouts, or accessing their account. You can reactivate them later."
            : "This will restore the user's access to their account, submissions, and payouts."
        }
        confirmLabel={isSuspending ? "Suspend User" : "Reactivate User"}
        variant={isSuspending ? "danger" : "default"}
      />
    </div>
  );
}
