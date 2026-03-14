"use client";

import { useState } from "react";
import { useDB } from "@/lib/supabase/db";
import type { TicketStatus } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatTimeAgo } from "@/lib/utils";

type FilterTab = "ALL" | TicketStatus;

const filterTabs: { value: FilterTab; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "OPEN", label: "Open" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "RESOLVED", label: "Resolved" },
  { value: "CLOSED", label: "Closed" },
];

const statusBadgeMap: Record<
  TicketStatus,
  { label: string; variant: "green" | "amber" | "blue" | "gray" }
> = {
  OPEN: { label: "Open", variant: "blue" },
  IN_PROGRESS: { label: "In Progress", variant: "amber" },
  RESOLVED: { label: "Resolved", variant: "green" },
  CLOSED: { label: "Closed", variant: "gray" },
};

function truncateId(id: string): string {
  return id.length > 12 ? id.slice(0, 12) + "..." : id;
}

export default function AdminSupportPage() {
  const tickets = useDB((s) => s.tickets);
  const users = useDB((s) => s.users);
  const replyToTicket = useDB((s) => s.replyToTicket);

  const [activeTab, setActiveTab] = useState<FilterTab>("ALL");

  const openCount = tickets.filter(
    (t) => t.status === "OPEN" || t.status === "IN_PROGRESS",
  ).length;

  const filteredTickets =
    activeTab === "ALL"
      ? tickets
      : tickets.filter((t) => t.status === activeTab);

  function getUserDisplay(userId: string): string {
    const user = users.find((u) => u.id === userId);
    return user?.username ?? userId;
  }

  function handleStatusChange(ticketId: string, newStatus: TicketStatus) {
    // The mock DB doesn't expose a direct updateTicketStatus method.
    // As a workaround for the demo, we reply with a status-change message
    // to indicate the status transition. In a real app this would call
    // a dedicated API endpoint.
    const statusMessages: Record<TicketStatus, string> = {
      OPEN: "[Status changed to Open]",
      IN_PROGRESS: "[Status changed to In Progress]",
      RESOLVED: "[Status changed to Resolved]",
      CLOSED: "[Status changed to Closed]",
    };
    replyToTicket(ticketId, statusMessages[newStatus]);
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Support Queue
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Manage and respond to user support tickets
          </p>
        </div>
        <Badge variant="blue">
          {openCount} open ticket{openCount !== 1 ? "s" : ""}
        </Badge>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 w-fit">
        {filterTabs.map((tab) => {
          const count =
            tab.value === "ALL"
              ? tickets.length
              : tickets.filter((t) => t.status === tab.value).length;
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                activeTab === tab.value
                  ? "bg-brand text-white shadow-lg shadow-brand/20"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {tab.label}
              <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs">
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tickets Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  ID
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Category
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  User
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Subject
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Status
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Created
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map((ticket) => {
                const badge = statusBadgeMap[ticket.status];
                return (
                  <tr
                    key={ticket.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-brand/[0.03]"
                  >
                    <td className="whitespace-nowrap px-5 py-4 text-text-muted font-mono text-xs">
                      {truncateId(ticket.id)}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {ticket.category}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="font-medium text-text-primary">
                        {getUserDisplay(ticket.userId)}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-text-secondary max-w-[200px] truncate">
                      {ticket.subject}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <Badge variant={badge.variant}>{badge.label}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-text-muted text-xs">
                      {formatTimeAgo(new Date(ticket.createdAt))}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {ticket.status === "OPEN" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(ticket.id, "IN_PROGRESS")
                            }
                            className="text-status-amber hover:text-status-amber hover:bg-status-amber-bg"
                          >
                            Start
                          </Button>
                        )}
                        {(ticket.status === "OPEN" ||
                          ticket.status === "IN_PROGRESS") && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(ticket.id, "RESOLVED")
                            }
                            className="text-status-green hover:text-status-green hover:bg-status-green-bg"
                          >
                            Resolve
                          </Button>
                        )}
                        {ticket.status !== "CLOSED" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              handleStatusChange(ticket.id, "CLOSED")
                            }
                            className="text-text-muted hover:text-text-secondary"
                          >
                            Close
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredTickets.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-text-muted"
                  >
                    {activeTab === "ALL"
                      ? "No support tickets yet."
                      : `No ${activeTab.toLowerCase().replace("_", " ")} tickets.`}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
