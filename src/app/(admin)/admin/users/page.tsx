"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Shield, Ban, Eye } from "lucide-react";

const mockUsers = [
  {
    id: "u1",
    username: "clipmaster_pro",
    email: "clip@example.com",
    approvalRate: 92,
    totalSubmissions: 48,
    lifetimeEarnings: 3240,
    verifiedPlatforms: ["TIKTOK", "YOUTUBE"],
    joinDate: "2026-01-15",
    status: "active",
    flags: 0,
  },
  {
    id: "u2",
    username: "viral_edits",
    email: "viral@example.com",
    approvalRate: 78,
    totalSubmissions: 23,
    lifetimeEarnings: 1120,
    verifiedPlatforms: ["TIKTOK", "INSTAGRAM"],
    joinDate: "2026-02-01",
    status: "active",
    flags: 1,
  },
  {
    id: "u3",
    username: "shorts_king",
    email: "shorts@example.com",
    approvalRate: 85,
    totalSubmissions: 67,
    lifetimeEarnings: 5890,
    verifiedPlatforms: ["YOUTUBE"],
    joinDate: "2025-12-10",
    status: "active",
    flags: 0,
  },
  {
    id: "u4",
    username: "botty_mcbotface",
    email: "bot@example.com",
    approvalRate: 12,
    totalSubmissions: 8,
    lifetimeEarnings: 45,
    verifiedPlatforms: ["TIKTOK"],
    joinDate: "2026-03-01",
    status: "suspended",
    flags: 3,
  },
  {
    id: "u5",
    username: "mc_clipper",
    email: "mc@example.com",
    approvalRate: 65,
    totalSubmissions: 15,
    lifetimeEarnings: 420,
    verifiedPlatforms: ["TIKTOK", "YOUTUBE", "INSTAGRAM"],
    joinDate: "2026-02-20",
    status: "active",
    flags: 0,
  },
];

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const filtered = mockUsers.filter(
    (u) =>
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">User Management</h1>
        <div className="text-sm text-text-muted">
          {mockUsers.length} total users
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
                <th className="text-left px-4 py-3 text-text-muted font-medium">
                  User
                </th>
                <th className="text-left px-4 py-3 text-text-muted font-medium">
                  Status
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Approval
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Submissions
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Earnings
                </th>
                <th className="text-left px-4 py-3 text-text-muted font-medium">
                  Platforms
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Flags
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((u) => (
                <tr
                  key={u.id}
                  className="border-b border-border hover:bg-bg-elevated/50 transition-colors"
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
                      >
                        <Eye className="w-3.5 h-3.5 text-text-muted" />
                      </button>
                      <button
                        className="p-1.5 hover:bg-bg-elevated rounded-lg transition-colors cursor-pointer"
                        title="Adjust Trust Score"
                      >
                        <Shield className="w-3.5 h-3.5 text-text-muted" />
                      </button>
                      <button
                        className="p-1.5 hover:bg-bg-elevated rounded-lg transition-colors cursor-pointer"
                        title={
                          u.status === "active" ? "Suspend" : "Lift Suspension"
                        }
                      >
                        <Ban className="w-3.5 h-3.5 text-text-muted" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
