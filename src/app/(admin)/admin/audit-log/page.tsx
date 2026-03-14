"use client";

import { useState, useEffect, useMemo } from "react";
import { useDB } from "@/lib/supabase/db";
import type { AuditLog } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaginationControls } from "@/components/ui/pagination-controls";
import { usePagination } from "@/hooks/use-pagination";
import { formatTimeAgo } from "@/lib/utils";
import { ChevronDown, ChevronRight, Search } from "lucide-react";

const TARGET_TYPES = ["submission", "campaign", "user", "payout", "ticket"];

const ACTION_LABELS: Record<string, string> = {
  "submission.admin_approved": "Submission Admin Approved",
  "submission.approved": "Submission Approved",
  "submission.rejected": "Submission Rejected",
  "submission.flagged": "Submission Flagged",
  "campaign.paused": "Campaign Paused",
  "campaign.resumed": "Campaign Resumed",
  "campaign.archived": "Campaign Archived",
  "user.suspended": "User Suspended",
  "user.unsuspended": "User Unsuspended",
  "payout.approved": "Payout Approved",
  "ticket.status_changed": "Ticket Status Changed",
};

function getActionBadgeVariant(
  action: string,
): "green" | "red" | "amber" | "blue" | "gray" {
  if (action.includes("approved") || action.includes("resumed")) return "green";
  if (action.includes("rejected") || action.includes("suspended")) return "red";
  if (action.includes("flagged") || action.includes("paused")) return "amber";
  if (action.includes("status_changed")) return "blue";
  return "gray";
}

export default function AuditLogPage() {
  const fetchAuditLogs = useDB((s) => s.fetchAuditLogs);
  const auditLogs = useDB((s) => s.auditLogs);

  const [actionFilter, setActionFilter] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchAuditLogs({
      action: actionFilter || undefined,
      targetType: targetTypeFilter || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    });
  }, [fetchAuditLogs, actionFilter, targetTypeFilter, startDate, endDate]);

  const filteredLogs = useMemo(() => {
    if (!userSearch) return auditLogs;
    const search = userSearch.toLowerCase();
    return auditLogs.filter(
      (log) =>
        log.username.toLowerCase().includes(search) ||
        log.userId.toLowerCase().includes(search),
    );
  }, [auditLogs, userSearch]);

  const {
    items: paginatedLogs,
    currentPage,
    totalPages,
    goToPage,
    total,
  } = usePagination<AuditLog>(filteredLogs, 25);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function clearFilters() {
    setActionFilter("");
    setTargetTypeFilter("");
    setUserSearch("");
    setStartDate("");
    setEndDate("");
  }

  const hasFilters =
    actionFilter || targetTypeFilter || userSearch || startDate || endDate;

  const uniqueActions = useMemo(() => {
    const actions = new Set(auditLogs.map((l) => l.action));
    return Array.from(actions).sort();
  }, [auditLogs]);

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Audit Log</h1>
        <p className="mt-1 text-sm text-text-muted">
          Complete history of admin actions across the platform
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label
            htmlFor="action-filter"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Action
          </label>
          <select
            id="action-filter"
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="bg-bg-elevated border border-border rounded-xl px-4 py-2 text-sm text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none"
          >
            <option value="">All Actions</option>
            {uniqueActions.map((action) => (
              <option key={action} value={action}>
                {ACTION_LABELS[action] ?? action}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="target-type-filter"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Target Type
          </label>
          <select
            id="target-type-filter"
            value={targetTypeFilter}
            onChange={(e) => setTargetTypeFilter(e.target.value)}
            className="bg-bg-elevated border border-border rounded-xl px-4 py-2 text-sm text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none"
          >
            <option value="">All Types</option>
            {TARGET_TYPES.map((type) => (
              <option key={type} value={type}>
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="user-search"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            User
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
            <input
              id="user-search"
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search username..."
              className="bg-bg-elevated border border-border rounded-xl pl-9 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors w-48"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="date-from"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            From
          </label>
          <input
            id="date-from"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-bg-elevated border border-border rounded-xl px-4 py-2 text-sm text-text-primary focus:border-brand focus:outline-none transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="date-to"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            To
          </label>
          <input
            id="date-to"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-bg-elevated border border-border rounded-xl px-4 py-2 text-sm text-text-primary focus:border-brand focus:outline-none transition-colors"
          />
        </div>

        {hasFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="text-text-muted"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Results count */}
      <div className="text-sm text-text-muted">
        {total} event{total !== 1 ? "s" : ""}
      </div>

      {/* Audit Log Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="w-8 px-3 py-3" />
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Timestamp
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  User
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Action
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Target
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Target ID
                </th>
              </tr>
            </thead>
            <tbody>
              {paginatedLogs.map((log) => {
                const isExpanded = expandedIds.has(log.id);
                const hasMetadata =
                  log.metadata && Object.keys(log.metadata).length > 0;
                return (
                  <>
                    <tr
                      key={log.id}
                      className="border-b border-border last:border-0 transition-colors hover:bg-brand/[0.03] cursor-pointer"
                      onClick={() => hasMetadata && toggleExpand(log.id)}
                    >
                      <td className="px-3 py-4">
                        {hasMetadata &&
                          (isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-text-muted" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-text-muted" />
                          ))}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-text-muted text-xs font-mono">
                        {formatTimeAgo(new Date(log.createdAt))}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-medium text-text-primary">
                          {log.username}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <Badge variant={getActionBadgeVariant(log.action)}>
                          {ACTION_LABELS[log.action] ?? log.action}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <Badge variant="gray">
                          {log.targetType.charAt(0).toUpperCase() +
                            log.targetType.slice(1)}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-text-muted font-mono text-xs">
                        {log.targetId.length > 12
                          ? log.targetId.slice(0, 12) + "..."
                          : log.targetId}
                      </td>
                    </tr>
                    {isExpanded && hasMetadata && (
                      <tr
                        key={`${log.id}-meta`}
                        className="border-b border-border bg-bg-elevated/50"
                      >
                        <td />
                        <td colSpan={5} className="px-5 py-3">
                          <div className="rounded-lg border border-border bg-bg-elevated p-3">
                            <p className="text-xs font-medium text-text-secondary mb-2">
                              Metadata
                            </p>
                            <pre className="text-xs text-text-muted whitespace-pre-wrap font-mono">
                              {JSON.stringify(log.metadata, null, 2)}
                            </pre>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-text-muted"
                  >
                    No audit log entries found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Pagination */}
      <PaginationControls
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={goToPage}
      />
    </div>
  );
}
