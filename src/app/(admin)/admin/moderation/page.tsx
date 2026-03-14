"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { StatusType } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DisabledTooltip } from "@/components/ui/disabled-tooltip";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber } from "@/lib/utils";
import type { SocialPlatform } from "@/types";

// Rejection reasons from the PRD
const rejectionReasons = [
  "Does not meet minimum video length",
  "Missing required hashtags or caption elements",
  "Contains competitor branding or products",
  "Video quality is too low (resolution, audio, etc.)",
  "Content does not match campaign theme",
  "Duplicate or previously submitted content",
  "Contains inappropriate or offensive content",
  "Misleading title or thumbnail",
  "Video older than allowed window",
  "Gameplay footage is not from the required game",
  "Missing required call-to-action",
  "Did not follow scripted voiceover guidelines",
];

type QueueSubmission = {
  id: string;
  videoUrl: string;
  platform: SocialPlatform;
  username: string;
  approvalRate: number;
  campaignName: string;
  timestamp: string;
  viewCount: number;
};

type ViewbotFlag = {
  id: string;
  videoUrl: string;
  platform: SocialPlatform;
  username: string;
  viewCount: number;
  viewVelocity: string;
  flagReason: string;
  flaggedAt: string;
};

const mockReviewQueue: QueueSubmission[] = [
  {
    id: "mq_1",
    videoUrl: "https://tiktok.com/@gamer_clips/video/1001",
    platform: "TIKTOK",
    username: "gamer_clips",
    approvalRate: 88,
    campaignName: "Beast Games Season 2",
    timestamp: "12 min ago",
    viewCount: 34200,
  },
  {
    id: "mq_2",
    videoUrl: "https://youtube.com/shorts/2002",
    platform: "YOUTUBE",
    username: "shorts_wizard",
    approvalRate: 72,
    campaignName: "PEAK Launch Campaign",
    timestamp: "28 min ago",
    viewCount: 8900,
  },
  {
    id: "mq_3",
    videoUrl: "https://tiktok.com/@viralmaker/video/3003",
    platform: "TIKTOK",
    username: "viralmaker",
    approvalRate: 95,
    campaignName: "Beast Games Season 2",
    timestamp: "45 min ago",
    viewCount: 127000,
  },
  {
    id: "mq_4",
    videoUrl: "https://instagram.com/reel/4004",
    platform: "INSTAGRAM",
    username: "clip_master_ig",
    approvalRate: 61,
    campaignName: "Razer x Gaming Creators",
    timestamp: "1 hr ago",
    viewCount: 5200,
  },
  {
    id: "mq_5",
    videoUrl: "https://tiktok.com/@edit_pro/video/5005",
    platform: "TIKTOK",
    username: "edit_pro",
    approvalRate: 83,
    campaignName: "HypeLands SMP",
    timestamp: "1.5 hrs ago",
    viewCount: 19600,
  },
  {
    id: "mq_6",
    videoUrl: "https://youtube.com/shorts/6006",
    platform: "YOUTUBE",
    username: "new_creator_22",
    approvalRate: 50,
    campaignName: "Blox Fruits Update 25",
    timestamp: "2 hrs ago",
    viewCount: 2100,
  },
];

const mockViewbotFlags: ViewbotFlag[] = [
  {
    id: "vf_1",
    videoUrl: "https://tiktok.com/@sus_account/video/7001",
    platform: "TIKTOK",
    username: "sus_account",
    viewCount: 420000,
    viewVelocity: "180K views in 2 hours",
    flagReason: "Abnormal view velocity exceeds 3x campaign average",
    flaggedAt: "3 hours ago",
  },
  {
    id: "vf_2",
    videoUrl: "https://tiktok.com/@quick_growth/video/7002",
    platform: "TIKTOK",
    username: "quick_growth",
    viewCount: 290000,
    viewVelocity: "250K views in 1 hour",
    flagReason: "View-to-engagement ratio anomaly (0.01% engagement)",
    flaggedAt: "5 hours ago",
  },
  {
    id: "vf_3",
    videoUrl: "https://youtube.com/shorts/7003",
    platform: "YOUTUBE",
    username: "bot_maybe",
    viewCount: 95000,
    viewVelocity: "90K views in 30 min",
    flagReason: "Geographic distribution anomaly (98% from single region)",
    flaggedAt: "8 hours ago",
  },
];

export default function ModerationPage() {
  const [activeTab, setActiveTab] = useState<"review" | "viewbot">("review");
  const [reviewQueue, setReviewQueue] = useState(mockReviewQueue);
  const [viewbotQueue, setViewbotQueue] = useState(mockViewbotFlags);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [selectedReason, setSelectedReason] = useState("");

  function handleApprove(id: string) {
    setReviewQueue((prev) => prev.filter((s) => s.id !== id));
  }

  function handleReject(id: string) {
    if (rejectingId === id && selectedReason) {
      setReviewQueue((prev) => prev.filter((s) => s.id !== id));
      setRejectingId(null);
      setSelectedReason("");
    } else {
      setRejectingId(id);
    }
  }

  function handleViewbotAction(
    id: string,
    _action: "approve" | "uphold" | "escalate",
  ) {
    setViewbotQueue((prev) => prev.filter((f) => f.id !== id));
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
          <div className="px-5 pt-5 pb-3">
            <h2 className="text-lg font-semibold text-text-primary">
              Pending Submissions
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left">
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                    Video
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                    Creator
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                    Campaign
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                    Submitted
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                    Views
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {reviewQueue.map((sub) => (
                  <tr
                    key={sub.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
                  >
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
                            sub.approvalRate >= 85
                              ? "green"
                              : sub.approvalRate >= 65
                                ? "blue"
                                : "amber"
                          }
                        >
                          {sub.approvalRate}%
                        </Badge>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {sub.campaignName}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-text-muted">
                      {sub.timestamp}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-secondary">
                      {formatNumber(sub.viewCount)}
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
                ))}
                {reviewQueue.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-12 text-center text-text-muted"
                    >
                      No pending submissions. Queue is clear.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Rejection Reason Modal */}
          {rejectingId && (
            <div className="border-t border-border bg-bg-elevated p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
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
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setRejectingId(null);
                      setSelectedReason("");
                    }}
                  >
                    Cancel
                  </Button>
                  <DisabledTooltip
                    disabled={!selectedReason}
                    reason="Select a rejection reason before confirming."
                  >
                    <Button
                      variant="danger"
                      size="sm"
                      disabled={!selectedReason}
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
                        {formatNumber(flag.viewCount)}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted">Velocity: </span>
                      <span className="font-medium text-status-amber">
                        {flag.viewVelocity}
                      </span>
                    </div>
                    <div>
                      <span className="text-text-muted">Flagged: </span>
                      <span className="text-text-secondary">
                        {flag.flaggedAt}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-lg border border-status-amber/20 bg-status-amber-bg px-3 py-2 text-sm text-status-amber">
                    {flag.flagReason}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex shrink-0 gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewbotAction(flag.id, "approve")}
                    className="text-status-green hover:text-status-green hover:bg-status-green-bg"
                  >
                    Approve
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleViewbotAction(flag.id, "uphold")}
                    className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                  >
                    Uphold Flag
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleViewbotAction(flag.id, "escalate")}
                  >
                    Escalate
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
