"use client";

import { useState, useMemo, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { CreatorProfile } from "@/types";
import { ProfileSettingsForm } from "@/components/profile/profile-settings-form";
import { ConnectedPlatforms } from "@/components/profile/connected-platforms";
import { CampaignHistoryTable } from "@/components/profile/campaign-history-table";
import { NotificationToggles } from "@/components/profile/notification-toggles";
import { ClipCard } from "@/components/profile/clip-card";
import { ContextualTooltip } from "@/components/onboarding/contextual-tooltip";
import { useOnboardingTips } from "@/hooks/use-onboarding-tips";
import { useCelebrations } from "@/hooks/use-celebrations";
import { DirtyIndicator } from "@/components/ui/dirty-indicator";
import { UnsavedChangesDialog } from "@/components/ui/unsaved-changes-dialog";
import { DraftBanner } from "@/components/ui/draft-banner";
import { DraftSavedIndicator } from "@/components/ui/draft-saved-indicator";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useFormAutosave } from "@/hooks/use-form-autosave";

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

type ProfileFormData = {
  bio: string;
};

export default function ProfilePage() {
  const pathname = usePathname();
  const [profile, setProfile] = useState(mockProfile);
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState(profile.bio ?? "");
  const [showDraftBanner, setShowDraftBanner] = useState(false);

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

  // ─── Dirty state detection ─────────────────────────────────────────────────
  const isDirty = useMemo(() => {
    return isEditing && editBio !== (profile.bio ?? "");
  }, [isEditing, editBio, profile.bio]);

  const { showDialog, confirmationMessage, confirmLeave, cancelLeave } =
    useUnsavedChanges({ isDirty });

  // ─── Auto-save & resume ────────────────────────────────────────────────────
  const formData: ProfileFormData = useMemo(
    () => ({ bio: editBio }),
    [editBio],
  );

  const { hasDraft, resumeDraft, clearDraft, showSavedIndicator } =
    useFormAutosave({
      formId: "profile",
      formData,
      enabled: isDirty,
    });

  useEffect(() => {
    if (hasDraft()) {
      setShowDraftBanner(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleResumeDraft() {
    const draft = resumeDraft();
    if (draft) {
      setEditBio(draft.bio ?? "");
      setIsEditing(true);
    }
    setShowDraftBanner(false);
  }

  function handleDiscardDraft() {
    clearDraft();
    setShowDraftBanner(false);
  }

  function handleSaveBio(bio: string) {
    setProfile((prev) => ({ ...prev, bio }));
    setIsEditing(false);
    clearDraft();
  }

  function togglePrivacy(field: "profilePublic" | "showEarnings") {
    setProfile((prev) => ({ ...prev, [field]: !prev[field] }));
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Unsaved changes dialog */}
      <UnsavedChangesDialog
        open={showDialog}
        message={confirmationMessage}
        onConfirm={confirmLeave}
        onCancel={cancelLeave}
      />

      {/* Draft resume banner */}
      <DraftBanner
        visible={showDraftBanner}
        onResume={handleResumeDraft}
        onDiscard={handleDiscardDraft}
      />

      {/* Profile Header */}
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
      <ProfileSettingsForm
        username={profile.username}
        bio={profile.bio}
        memberSince={profile.memberSince}
        approvalRate={profile.approvalRate}
        totalSubmissions={profile.totalSubmissions}
        approvedSubmissions={profile.approvedSubmissions}
        lifetimeEarnings={profile.lifetimeEarnings}
        lifetimeViews={profile.lifetimeViews}
        isEditing={isEditing}
        onToggleEdit={() => setIsEditing(!isEditing)}
        onSaveBio={handleSaveBio}
        onBioChange={setEditBio}
        isDirty={isDirty}
        showSavedIndicator={showSavedIndicator}
      />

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
      <ConnectedPlatforms verifiedPlatforms={profile.verifiedPlatforms} />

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
      <CampaignHistoryTable history={mockCampaignHistory} />

      {/* Privacy Toggles */}
      <NotificationToggles
        profilePublic={profile.profilePublic}
        showEarnings={profile.showEarnings}
        onToggle={togglePrivacy}
      />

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
            <button
              onClick={resetAllTips}
              className="rounded-xl border border-border bg-bg-elevated px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card-hover"
            >
              Take a Tour
            </button>
          ) : (
            <button
              onClick={dismissAllTips}
              className="rounded-xl border border-border bg-bg-elevated px-4 py-2 text-sm font-medium text-text-secondary transition-colors hover:bg-bg-card-hover"
            >
              Dismiss All Tips
            </button>
          )}
        </div>
      </Card>
    </div>
  );
}
