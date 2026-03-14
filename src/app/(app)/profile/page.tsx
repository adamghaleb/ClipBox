"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { ContextualTooltip } from "@/components/onboarding/contextual-tooltip";
import { useOnboardingTips } from "@/hooks/use-onboarding-tips";
import { useCelebrations } from "@/hooks/use-celebrations";
import { formatCurrency, formatNumber, getApprovalLabel } from "@/lib/utils";
import type { CreatorProfile, TopClip, SocialPlatform } from "@/types";

// Mock profile data
const mockProfile: CreatorProfile = {
  id: "current_user",
  username: "clipmaster_pro",
  image: undefined,
  bio: "Full-time content clipper. Specializing in gaming highlights and viral moments.",
  approvalRate: 92,
  totalSubmissions: 48,
  approvedSubmissions: 44,
  contentTypes: ["Short-form Clips", "Voiceover Edits", "Compilations"],
  gameNiches: ["Minecraft", "Roblox", "Social Party Games", "FPS"],
  verifiedPlatforms: ["TIKTOK", "YOUTUBE", "INSTAGRAM"],
  lifetimeEarnings: 3840,
  lifetimeViews: 4_200_000,
  memberSince: "2025-11-15T00:00:00Z",
  showEarnings: true,
  profilePublic: true,
  topClips: [
    {
      id: "pc_1",
      platform: "TIKTOK",
      videoUrl: "https://tiktok.com/@clipmaster_pro/video/101",
      viewCount: 1_420_000,
      estimatedEarnings: 2840,
      creatorUsername: "clipmaster_pro",
      postedAt: "2026-02-20T00:00:00Z",
    },
    {
      id: "pc_2",
      platform: "YOUTUBE",
      videoUrl: "https://youtube.com/shorts/202",
      viewCount: 890_000,
      estimatedEarnings: 1780,
      creatorUsername: "clipmaster_pro",
      postedAt: "2026-02-22T00:00:00Z",
    },
    {
      id: "pc_3",
      platform: "INSTAGRAM",
      videoUrl: "https://instagram.com/reel/303",
      viewCount: 620_000,
      estimatedEarnings: 1240,
      creatorUsername: "clipmaster_pro",
      postedAt: "2026-02-25T00:00:00Z",
    },
    {
      id: "pc_4",
      platform: "TIKTOK",
      videoUrl: "https://tiktok.com/@clipmaster_pro/video/404",
      viewCount: 340_000,
      estimatedEarnings: 680,
      creatorUsername: "clipmaster_pro",
      postedAt: "2026-03-01T00:00:00Z",
    },
    {
      id: "pc_5",
      platform: "YOUTUBE",
      videoUrl: "https://youtube.com/shorts/505",
      viewCount: 210_000,
      estimatedEarnings: 420,
      creatorUsername: "clipmaster_pro",
      postedAt: "2026-03-03T00:00:00Z",
    },
    {
      id: "pc_6",
      platform: "TIKTOK",
      videoUrl: "https://tiktok.com/@clipmaster_pro/video/606",
      viewCount: 180_000,
      estimatedEarnings: 360,
      creatorUsername: "clipmaster_pro",
      postedAt: "2026-03-05T00:00:00Z",
    },
  ],
};

// Mock campaign history
const mockCampaignHistory = [
  {
    id: "ch_1",
    name: "Beast Games Season 2",
    status: "Active",
    submissions: 12,
    approved: 11,
    totalEarned: 2480,
  },
  {
    id: "ch_2",
    name: "HypeLands SMP",
    status: "Active",
    submissions: 8,
    approved: 7,
    totalEarned: 640,
  },
  {
    id: "ch_3",
    name: "PEAK Launch Campaign",
    status: "Active",
    submissions: 6,
    approved: 5,
    totalEarned: 420,
  },
  {
    id: "ch_4",
    name: "Blox Fruits Update 25",
    status: "Ending Soon",
    submissions: 15,
    approved: 14,
    totalEarned: 300,
  },
];

export default function ProfilePage() {
  const pathname = usePathname();
  const [profile, setProfile] = useState(mockProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState(profile.bio ?? "");

  const {
    getActiveTip,
    dismissTip,
    dismissAllTips,
    resetAllTips,
    allDismissed,
    recordVisit,
  } = useOnboardingTips();
  const { triggerMilestone } = useCelebrations();

  // Record page visit for progressive tip schedule
  useEffect(() => {
    recordVisit(pathname);
  }, [pathname, recordVisit]);

  // Check if profile is 100% complete for celebration
  useEffect(() => {
    const hasAllFields =
      profile.bio &&
      profile.bio.length > 0 &&
      profile.verifiedPlatforms.length > 0 &&
      profile.contentTypes.length > 0 &&
      profile.gameNiches.length > 0;
    if (hasAllFields) {
      triggerMilestone("profile-100-complete");
    }
  }, [profile, triggerMilestone]);

  const activeTip = getActiveTip(pathname);

  const approval = getApprovalLabel(
    profile.approvalRate,
    profile.totalSubmissions,
  );

  function handleSaveProfile() {
    setProfile((prev) => ({ ...prev, bio: editBio }));
    setIsEditing(false);
  }

  function togglePrivacy(field: "profilePublic" | "showEarnings") {
    setProfile((prev) => ({ ...prev, [field]: !prev[field] }));
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Profile Header */}
      <Card className="relative p-6">
        {/* Contextual tooltip for profile */}
        {activeTip?.id === "profile-complete" && (
          <ContextualTooltip
            tip={activeTip}
            onDismiss={dismissTip}
            onDismissAll={dismissAllTips}
            position="bottom"
            className="right-6"
          />
        )}
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {/* Avatar */}
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-3xl font-bold text-brand">
            {profile.username.charAt(0).toUpperCase()}
          </div>

          <div className="flex-1 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-text-primary">
                  {profile.username}
                </h1>
                <p className="text-sm text-text-muted">
                  Member since{" "}
                  {new Date(profile.memberSince).toLocaleDateString("en-US", {
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(!isEditing)}
              >
                {isEditing ? "Cancel" : "Edit Profile"}
              </Button>
            </div>

            {/* Approval Rate */}
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold text-status-green">
                {profile.approvalRate}%
              </span>
              <div>
                <Badge
                  variant={
                    approval.color as "green" | "blue" | "amber" | "gray"
                  }
                >
                  {approval.label}
                </Badge>
                <p className="mt-0.5 text-xs text-text-muted">
                  {profile.approvedSubmissions} / {profile.totalSubmissions}{" "}
                  approved
                </p>
              </div>
            </div>

            {/* Bio */}
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={3}
                  className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors resize-none"
                  placeholder="Tell people about yourself..."
                />
                <Button size="sm" onClick={handleSaveProfile}>
                  Save
                </Button>
              </div>
            ) : (
              <p className="text-sm text-text-secondary">{profile.bio}</p>
            )}

            {/* Lifetime stats */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-text-muted">Lifetime Earnings: </span>
                <span className="font-semibold text-status-green">
                  {formatCurrency(profile.lifetimeEarnings)}
                </span>
              </div>
              <div>
                <span className="text-text-muted">Lifetime Views: </span>
                <span className="font-semibold text-text-primary">
                  {formatNumber(profile.lifetimeViews)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Content Types & Game Niches */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-text-muted">
            Content Types
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.contentTypes.map((type) => (
              <Badge key={type} variant="blue">
                {type}
              </Badge>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-text-muted">
            Game Niches
          </h2>
          <div className="flex flex-wrap gap-2">
            {profile.gameNiches.map((niche) => (
              <Badge key={niche} variant="purple">
                {niche}
              </Badge>
            ))}
          </div>
        </Card>
      </div>

      {/* Verified Platforms */}
      <Card className="p-5">
        <h2 className="mb-3 text-sm font-medium uppercase tracking-wider text-text-muted">
          Verified Platforms
        </h2>
        <div className="flex items-center gap-4">
          {profile.verifiedPlatforms.map((platform) => (
            <div
              key={platform}
              className="flex items-center gap-2 rounded-xl border border-border bg-bg-elevated px-4 py-2.5"
            >
              <PlatformIcon platform={platform} showLabel />
              <Badge variant="green">Verified</Badge>
            </div>
          ))}
        </div>
      </Card>

      {/* Top Clips */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-text-primary">
          Top Clips
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.topClips.slice(0, 6).map((clip) => (
            <ClipCard key={clip.id} clip={clip} />
          ))}
        </div>
      </div>

      {/* Campaign History */}
      <Card>
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-text-primary">
            Campaign History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Campaign
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Status
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Submissions
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Approved
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Earned
                </th>
              </tr>
            </thead>
            <tbody>
              {mockCampaignHistory.map((ch) => (
                <tr
                  key={ch.id}
                  className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
                >
                  <td className="px-5 py-3 font-medium text-text-primary">
                    {ch.name}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <Badge
                      variant={
                        ch.status === "Active"
                          ? "green"
                          : ch.status === "Ending Soon"
                            ? "amber"
                            : "gray"
                      }
                    >
                      {ch.status}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-text-secondary">
                    {ch.submissions}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-status-green">
                    {ch.approved}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-right text-status-green">
                    {formatCurrency(ch.totalEarned)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Privacy Toggles */}
      <Card className="p-5">
        <h2 className="mb-4 text-lg font-semibold text-text-primary">
          Privacy Settings
        </h2>
        <div className="space-y-4">
          <ToggleRow
            label="Profile Visibility"
            description="Allow other creators to see your profile"
            enabled={profile.profilePublic}
            onToggle={() => togglePrivacy("profilePublic")}
          />
          <ToggleRow
            label="Earnings Visibility"
            description="Show your earnings on your public profile"
            enabled={profile.showEarnings}
            onToggle={() => togglePrivacy("showEarnings")}
          />
        </div>
      </Card>

      {/* Onboarding Tips Settings */}
      <Card className="p-5">
        <h2 className="mb-4 text-lg font-semibold text-text-primary">
          Onboarding Tips
        </h2>
        <p className="mb-4 text-sm text-text-muted">
          Contextual tips that help you discover features as you use ClipBox.
        </p>
        <div className="flex flex-wrap gap-3">
          {allDismissed ? (
            <Button variant="outline" size="sm" onClick={resetAllTips}>
              Take a Tour
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={dismissAllTips}>
              Dismiss All Tips
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

function ClipCard({ clip }: { clip: TopClip }) {
  return (
    <Card hover className="overflow-hidden">
      {/* Thumbnail placeholder */}
      <div className="relative h-40 w-full bg-gradient-to-br from-brand/20 to-status-purple/10">
        <div className="absolute bottom-3 left-3">
          <PlatformIcon platform={clip.platform} />
        </div>
        <div className="absolute bottom-3 right-3">
          <Badge variant="gray">{formatNumber(clip.viewCount)} views</Badge>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-status-green">
            {formatCurrency(clip.estimatedEarnings)}
          </span>
          <a
            href={clip.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-brand hover:text-brand-light transition-colors"
          >
            Watch
          </a>
        </div>
        <p className="mt-1 text-xs text-text-muted">
          {new Date(clip.postedAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>
    </Card>
  );
}

function ToggleRow({
  label,
  description,
  enabled,
  onToggle,
}: {
  label: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-medium text-text-primary">{label}</div>
        <div className="text-xs text-text-muted">{description}</div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-200 ${
          enabled ? "bg-brand" : "bg-bg-elevated border border-border-strong"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
            enabled ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}
