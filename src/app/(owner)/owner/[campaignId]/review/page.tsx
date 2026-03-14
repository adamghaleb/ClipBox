"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import { useDB } from "@/lib/supabase/db";
import type { SocialPlatform, Submission } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber, formatTimeAgo } from "@/lib/utils";

const rejectionReasons = [
  "Does not match brand guidelines",
  "Content does not match brief",
  "Missing required hashtags",
  "Low production quality",
  "Negative brand sentiment",
  "Video posted outside window",
  "Custom reason",
];

type ActionState = {
  type: "revision" | "reject";
  submissionId: string;
} | null;

export default function OwnerReviewPage() {
  const params = useParams();
  const campaignId = params.campaignId as string;

  const fetchOwnerReviewQueue = useDB((s) => s.fetchOwnerReviewQueue);
  const ownerReviewQueue = useDB((s) => s.ownerReviewQueue);
  const ownerApproveSubmission = useDB((s) => s.ownerApproveSubmission);
  const ownerRequestRevision = useDB((s) => s.ownerRequestRevision);
  const ownerRejectSubmission = useDB((s) => s.ownerRejectSubmission);
  const getCampaign = useDB((s) => s.getCampaign);

  const campaign = getCampaign(campaignId);

  const [platformFilter, setPlatformFilter] = useState<SocialPlatform | "ALL">(
    "ALL",
  );
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [actionState, setActionState] = useState<ActionState>(null);
  const [reasonText, setReasonText] = useState("");
  const [selectedReason, setSelectedReason] = useState("");

  useEffect(() => {
    if (campaignId) {
      fetchOwnerReviewQueue(campaignId);
    }
  }, [campaignId, fetchOwnerReviewQueue]);

  const filteredQueue = useMemo(() => {
    let items: Submission[] = ownerReviewQueue;

    if (platformFilter !== "ALL") {
      items = items.filter((s) => s.platform === platformFilter);
    }
    if (dateFrom) {
      items = items.filter(
        (s) => new Date(s.submittedAt) >= new Date(dateFrom),
      );
    }
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      items = items.filter((s) => new Date(s.submittedAt) <= end);
    }

    return items;
  }, [ownerReviewQueue, platformFilter, dateFrom, dateTo]);

  function handleApprove(id: string) {
    ownerApproveSubmission(id);
  }

  function handleRevisionSubmit() {
    if (!actionState || actionState.type !== "revision") return;
    if (!reasonText.trim()) return;
    ownerRequestRevision(actionState.submissionId, reasonText.trim());
    setActionState(null);
    setReasonText("");
  }

  function handleRejectSubmit() {
    if (!actionState || actionState.type !== "reject") return;
    const reason =
      selectedReason === "Custom reason" ? reasonText : selectedReason;
    if (!reason) return;
    ownerRejectSubmission(actionState.submissionId, reason);
    setActionState(null);
    setSelectedReason("");
    setReasonText("");
  }

  function cancelAction() {
    setActionState(null);
    setSelectedReason("");
    setReasonText("");
  }

  const platforms: SocialPlatform[] = [
    "TIKTOK",
    "YOUTUBE",
    "INSTAGRAM",
    "FACEBOOK",
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Review Submissions
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          {campaign
            ? `Reviewing admin-approved submissions for ${campaign.name}`
            : "Brand review queue"}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label
            htmlFor="platform-filter"
            className="mb-1.5 block text-xs font-medium text-text-secondary"
          >
            Platform
          </label>
          <select
            id="platform-filter"
            value={platformFilter}
            onChange={(e) =>
              setPlatformFilter(e.target.value as SocialPlatform | "ALL")
            }
            className="bg-bg-elevated border border-border rounded-xl px-4 py-2 text-sm text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none"
          >
            <option value="ALL">All Platforms</option>
            {platforms.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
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
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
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
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="bg-bg-elevated border border-border rounded-xl px-4 py-2 text-sm text-text-primary focus:border-brand focus:outline-none transition-colors"
          />
        </div>
        {(platformFilter !== "ALL" || dateFrom || dateTo) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPlatformFilter("ALL");
              setDateFrom("");
              setDateTo("");
            }}
            className="text-text-muted"
          >
            Clear Filters
          </Button>
        )}
      </div>

      {/* Queue Count */}
      <div className="flex items-center gap-3">
        <Badge variant="blue">{filteredQueue.length} awaiting review</Badge>
      </div>

      {/* Submissions Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Video
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Creator
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-secondary">
                  Platform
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
              {filteredQueue.map((sub) => (
                <tr
                  key={sub.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-brand/[0.03]"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <a
                      href={sub.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand hover:text-brand-light transition-colors truncate max-w-[200px] inline-block"
                    >
                      {sub.videoUrl.replace("https://", "").substring(0, 35)}
                      ...
                    </a>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="font-medium text-text-primary">
                      {sub.username}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2">
                      <PlatformIcon platform={sub.platform} />
                      <span className="text-text-secondary">
                        {sub.platform}
                      </span>
                    </div>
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
                        onClick={() =>
                          setActionState({
                            type: "revision",
                            submissionId: sub.id,
                          })
                        }
                        className="text-status-amber hover:text-status-amber hover:bg-status-amber-bg"
                      >
                        Revision
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setActionState({
                            type: "reject",
                            submissionId: sub.id,
                          })
                        }
                        className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                      >
                        Reject
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredQueue.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-text-muted"
                  >
                    No submissions awaiting brand review.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Revision Notes Panel */}
        {actionState?.type === "revision" && (
          <div className="border-t border-border bg-bg-elevated p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="revision-notes"
                  className="mb-1.5 block text-sm font-medium text-text-secondary"
                >
                  Revision Notes
                </label>
                <textarea
                  id="revision-notes"
                  value={reasonText}
                  onChange={(e) => setReasonText(e.target.value)}
                  placeholder="Describe what needs to change..."
                  rows={3}
                  className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors resize-none"
                />
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={cancelAction}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  disabled={!reasonText.trim()}
                  onClick={handleRevisionSubmit}
                  className="bg-status-amber text-white hover:bg-status-amber/90"
                >
                  Request Revision
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Rejection Reason Panel */}
        {actionState?.type === "reject" && (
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
                    value={reasonText}
                    onChange={(e) => setReasonText(e.target.value)}
                    placeholder="Enter custom rejection reason..."
                    className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
                  />
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={cancelAction}>
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  disabled={
                    !selectedReason ||
                    (selectedReason === "Custom reason" && !reasonText)
                  }
                  onClick={handleRejectSubmit}
                >
                  Confirm Rejection
                </Button>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
