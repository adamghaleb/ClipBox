"use client";

import { useState, useEffect, useCallback } from "react";
import { useDB } from "@/lib/supabase/db";
import { useRealtimeSubmissions } from "@/hooks/use-realtime";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { StatusType } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DisabledTooltip } from "@/components/ui/disabled-tooltip";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber, formatTimeAgo } from "@/lib/utils";

// Rejection reasons from the PRD (Section 18)
const rejectionReasons = [
  "Does not meet minimum video length",
  "Missing required hashtags",
  "Competitor branding visible",
  "Content does not match brief",
  "Submitted from unverified account",
  "FTC disclosure missing",
  "Video posted outside window",
  "Low quality",
  "Negative content",
  "Suspected viewbotting",
  "Custom reason",
];

export default function ModerationPage() {
  // Subscribe to realtime submission changes (no campaign filter = all submissions)
  useRealtimeSubmissions();

  const getAllPendingSubmissions = useDB((s) => s.getAllPendingSubmissions);
  const getAllFlaggedSubmissions = useDB((s) => s.getAllFlaggedSubmissions);
  const approveSubmission = useDB((s) => s.approveSubmission);
  const rejectSubmission = useDB((s) => s.rejectSubmission);
  const bulkApproveSubmissions = useDB((s) => s.bulkApproveSubmissions);
  const bulkRejectSubmissions = useDB((s) => s.bulkRejectSubmissions);
  const users = useDB((s) => s.users);

  const reviewQueue = getAllPendingSubmissions();
  const viewbotQueue = getAllFlaggedSubmissions();

  const [activeTab, setActiveTab] = useState<"review" | "viewbot">("review");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState("");
  const [customReason, setCustomReason] = useState("");

  // Bulk selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkRejectMode, setBulkRejectMode] = useState(false);
  const [bulkReason, setBulkReason] = useState("");
  const [bulkCustomReason, setBulkCustomReason] = useState("");
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Clear selection when queue changes (items get approved/rejected)
  useEffect(() => {
    setSelectedIds((prev) => {
      const queueIds = new Set(reviewQueue.map((s) => s.id));
      const next = new Set<string>();
      for (const id of prev) {
        if (queueIds.has(id)) next.add(id);
      }
      if (next.size === prev.size) return prev;
      return next;
    });
  }, [reviewQueue]);

  // Clear bulk selection when switching tabs
  useEffect(() => {
    setSelectedIds(new Set());
    setBulkRejectMode(false);
  }, [activeTab]);

  const selectedCount = selectedIds.size;
  const allSelected =
    reviewQueue.length > 0 && selectedCount === reviewQueue.length;

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  function toggleSelectAll() {
    if (allSelected) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(reviewQueue.map((s) => s.id)));
    }
  }

  const handleBulkApprove = useCallback(async () => {
    if (selectedCount === 0 || bulkProcessing) return;
    setBulkProcessing(true);
    const ids = Array.from(selectedIds);
    await bulkApproveSubmissions(ids);
    setSelectedIds(new Set());
    setBulkProcessing(false);
  }, [selectedIds, selectedCount, bulkProcessing, bulkApproveSubmissions]);

  const handleBulkRejectConfirm = useCallback(async () => {
    if (selectedCount === 0 || bulkProcessing) return;
    const reason =
      bulkReason === "Custom reason" ? bulkCustomReason : bulkReason;
    if (!reason) return;

    setBulkProcessing(true);
    const ids = Array.from(selectedIds);
    await bulkRejectSubmissions(ids, reason);
    setSelectedIds(new Set());
    setBulkRejectMode(false);
    setBulkReason("");
    setBulkCustomReason("");
    setBulkProcessing(false);
  }, [
    selectedIds,
    selectedCount,
    bulkProcessing,
    bulkReason,
    bulkCustomReason,
    bulkRejectSubmissions,
  ]);

  // Keyboard shortcuts: 'a' to approve selected, 'r' to reject selected
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      // Don't fire when typing in inputs or selects
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (activeTab !== "review" || selectedCount === 0) return;

      if (e.key === "a" && !bulkRejectMode) {
        e.preventDefault();
        handleBulkApprove();
      } else if (e.key === "r" && !bulkRejectMode) {
        e.preventDefault();
        setBulkRejectMode(true);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, selectedCount, bulkRejectMode, handleBulkApprove]);

  function getApprovalRate(username: string) {
    const user = users.find((u) => u.username === username);
    return user?.approvalRate ?? 0;
  }

  function handleApprove(id: string) {
    approveSubmission(id);
  }

  function handleReject(id: string) {
    if (rejectingId === id && (selectedReason || customReason)) {
      const reason =
        selectedReason === "Custom reason" ? customReason : selectedReason;
      rejectSubmission(id, reason);
      setRejectingId(null);
      setSelectedReason("");
      setCustomReason("");
    } else {
      setRejectingId(id);
    }
  }

  function handleDismissFlag(id: string) {
    // Dismiss = approve the submission (it was a false positive)
    approveSubmission(id);
  }

  function handleUpholdFlag(id: string) {
    // Uphold = reject the submission for viewbotting
    rejectSubmission(id, "Suspected viewbotting");
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Moderation</h1>
        <p className="mt-1 text-sm text-text-muted">
          Review submissions and investigate flagged content
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 w-fit">
        <button
          onClick={() => setActiveTab("review")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all min-h-11 ${
            activeTab === "review"
              ? "bg-brand text-white shadow-lg shadow-brand/20"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Video Review Queue
          <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/20 px-1.5 text-xs">
            {reviewQueue.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab("viewbot")}
          className={`rounded-lg px-4 py-2 text-sm font-medium transition-all min-h-11 ${
            activeTab === "viewbot"
              ? "bg-brand text-white shadow-lg shadow-brand/20"
              : "text-text-secondary hover:text-text-primary"
          }`}
        >
          Viewbot Flags
          <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-status-amber/20 text-status-amber px-1.5 text-xs">
            {viewbotQueue.length}
          </span>
        </button>
      </div>

      {/* Video Review Queue */}
      {activeTab === "review" && (
        <Card>
          <div className="px-5 pt-5 pb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-text-primary">
              Pending Submissions
            </h2>
            {selectedCount > 0 && (
              <span className="text-xs text-text-muted">
                Press{" "}
                <kbd className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-[10px] font-mono">
                  a
                </kbd>{" "}
                to approve
                {" / "}
                <kbd className="rounded border border-border bg-bg-elevated px-1.5 py-0.5 text-[10px] font-mono">
                  r
                </kbd>{" "}
                to reject
              </span>
            )}
          </div>

          {/* Bulk Actions Bar */}
          {selectedCount > 0 && (
            <div className="mx-5 mb-3 flex items-center gap-3 rounded-xl border border-brand/20 bg-brand/5 px-4 py-3">
              <span className="text-sm font-medium text-text-primary">
                {selectedCount} selected
              </span>
              <div className="ml-auto flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={bulkProcessing}
                  onClick={handleBulkApprove}
                  className="text-status-green hover:text-status-green hover:bg-status-green-bg"
                >
                  Approve Selected ({selectedCount})
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={bulkProcessing}
                  onClick={() => setBulkRejectMode(true)}
                  className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                >
                  Reject Selected ({selectedCount})
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedIds(new Set())}
                  className="text-text-muted"
                >
                  Clear
                </Button>
              </div>
            </div>
          )}

          {/* Bulk Rejection Reason Panel */}
          {bulkRejectMode && selectedCount > 0 && (
            <div className="mx-5 mb-3 rounded-xl border border-status-red/20 bg-status-red-bg/30 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-3">
                  <div>
                    <label
                      htmlFor="bulk-rejection-reason"
                      className="mb-1.5 block text-sm font-medium text-text-secondary"
                    >
                      Rejection Reason for {selectedCount} submission
                      {selectedCount === 1 ? "" : "s"}
                    </label>
                    <select
                      id="bulk-rejection-reason"
                      value={bulkReason}
                      onChange={(e) => setBulkReason(e.target.value)}
                      className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none"
                    >
                      <option value="" disabled>
                        Select a reason...
                      </option>
                      {rejectionReasons.map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </div>
                  {bulkReason === "Custom reason" && (
                    <input
                      type="text"
                      value={bulkCustomReason}
                      onChange={(e) => setBulkCustomReason(e.target.value)}
                      placeholder="Enter custom rejection reason..."
                      className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBulkRejectMode(false);
                      setBulkReason("");
                      setBulkCustomReason("");
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={
                      bulkProcessing ||
                      !bulkReason ||
                      (bulkReason === "Custom reason" && !bulkCustomReason)
                    }
                    onClick={handleBulkRejectConfirm}
                  >
                    Reject {selectedCount} Submission
                    {selectedCount === 1 ? "" : "s"}
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="whitespace-nowrap px-5 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={allSelected}
                      onChange={toggleSelectAll}
                      disabled={reviewQueue.length === 0}
                      className="h-4 w-4 rounded border-border text-brand accent-brand cursor-pointer"
                      aria-label="Select all submissions"
                    />
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                    Video
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                    Creator
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                    Campaign
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                    Submitted
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                    Views
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviewQueue.map((sub) => {
                  const approvalRate = getApprovalRate(sub.username);
                  const isSelected = selectedIds.has(sub.id);
                  return (
                    <tr
                      key={sub.id}
                      className={`border-b border-border last:border-0 transition-colors ${
                        isSelected ? "bg-brand/[0.06]" : "hover:bg-brand/[0.03]"
                      }`}
                    >
                      <td className="whitespace-nowrap px-5 py-4 w-10">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelect(sub.id)}
                          className="h-4 w-4 rounded border-border text-brand accent-brand cursor-pointer"
                          aria-label={`Select submission by ${sub.username}`}
                        />
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2">
                          <PlatformIcon platform={sub.platform} />
                          <a
                            href={sub.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand hover:text-brand-light transition-colors truncate max-w-[200px]"
                          >
                            {sub.videoUrl
                              .replace("https://", "")
                              .substring(0, 35)}
                            ...
                          </a>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-text-primary">
                            {sub.username}
                          </span>
                          <Badge
                            variant={
                              approvalRate >= 85
                                ? "green"
                                : approvalRate >= 65
                                  ? "blue"
                                  : "amber"
                            }
                          >
                            {approvalRate}%
                          </Badge>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                        {sub.campaignName}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-text-muted">
                        {formatTimeAgo(new Date(sub.submittedAt))}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                        {formatNumber(sub.views)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleApprove(sub.id)}
                            className="text-status-green hover:text-status-green hover:bg-status-green-bg"
                          >
                            Approve
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleReject(sub.id)}
                            className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                          >
                            Reject
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {reviewQueue.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-5 py-12 text-center text-text-muted"
                    >
                      No pending submissions. Queue is clear.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Rejection Reason Modal (single item) */}
          {rejectingId && (
            <div className="border-t border-border bg-bg-elevated p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1 space-y-3">
                  <div>
                    <label
                      htmlFor="rejection-reason"
                      className="mb-1.5 block text-sm font-medium text-text-secondary"
                    >
                      Rejection Reason
                    </label>
                    <select
                      id="rejection-reason"
                      value={selectedReason}
                      onChange={(e) => setSelectedReason(e.target.value)}
                      className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none"
                    >
                      <option value="" disabled>
                        Select a reason...
                      </option>
                      {rejectionReasons.map((reason) => (
                        <option key={reason} value={reason}>
                          {reason}
                        </option>
                      ))}
                    </select>
                  </div>
                  {selectedReason === "Custom reason" && (
                    <input
                      type="text"
                      value={customReason}
                      onChange={(e) => setCustomReason(e.target.value)}
                      placeholder="Enter custom rejection reason..."
                      className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
                    />
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRejectingId(null);
                      setSelectedReason("");
                      setCustomReason("");
                    }}
                  >
                    Cancel
                  </Button>
                  <DisabledTooltip
                    disabled={
                      !selectedReason ||
                      (selectedReason === "Custom reason" && !customReason)
                    }
                    reason="Select a rejection reason before confirming."
                  >
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={
                        !selectedReason ||
                        (selectedReason === "Custom reason" && !customReason)
                      }
                      onClick={() => handleReject(rejectingId)}
                    >
                      Confirm Rejection
                    </Button>
                  </DisabledTooltip>
                </div>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Viewbot Flag Queue */}
      {activeTab === "viewbot" && (
        <div className="space-y-4">
          {viewbotQueue.map((flag) => (
            <Card key={flag.id} className="p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                {/* Flag details */}
                <div className="space-y-3 flex-1">
                  <div className="flex items-center gap-3">
                    <PlatformIcon platform={flag.platform} />
                    <a
                      href={flag.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-brand hover:text-brand-light transition-colors"
                    >
                      {flag.videoUrl.replace("https://", "")}
                    </a>
                    <Badge variant="red" status="flagged">
                      Flagged
                    </Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                    <div>
                      <span className="text-text-muted">Creator: </span>
                      <span className="font-medium text-text-primary">
                        {flag.username}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted">Views: </span>
                      <span className="font-medium text-text-primary">
                        {formatNumber(flag.views)}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted">Campaign: </span>
                      <span className="font-medium text-text-primary">
                        {flag.campaignName}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted">Flagged: </span>
                      <span className="text-text-secondary">
                        {formatTimeAgo(new Date(flag.submittedAt))}
                      </span>
                    </div>
                  </div>

                  {flag.flagReason && (
                    <div className="rounded-lg border border-status-amber/20 bg-status-amber-bg px-3 py-2 text-sm text-status-amber">
                      {flag.flagReason}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDismissFlag(flag.id)}
                    className="text-status-green hover:text-status-green hover:bg-status-green-bg"
                  >
                    Dismiss
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleUpholdFlag(flag.id)}
                    className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                  >
                    Uphold Flag
                  </Button>
                </div>
              </div>
            </Card>
          ))}

          {viewbotQueue.length === 0 && (
            <Card className="flex items-center justify-center p-12">
              <p className="text-text-muted">
                No active viewbot flags. All clear.
              </p>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
