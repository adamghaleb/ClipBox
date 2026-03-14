"use client";

import { useState, useMemo, useCallback, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Link2,
  Image as ImageIcon,
  X,
  ExternalLink,
  FileVideo,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DisabledTooltip } from "@/components/ui/disabled-tooltip";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { cn, formatCurrency } from "@/lib/utils";
import { getCampaignTypeBadge } from "@/lib/status-config";
import { mockCampaigns } from "@/lib/mock-data";
import { DirtyIndicator } from "@/components/ui/dirty-indicator";
import { UnsavedChangesDialog } from "@/components/ui/unsaved-changes-dialog";
import { DraftBanner } from "@/components/ui/draft-banner";
import { DraftSavedIndicator } from "@/components/ui/draft-saved-indicator";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useFormAutosave } from "@/hooks/use-form-autosave";
import { useSubmissionDraftStore, useRecentlyViewedStore } from "@/lib/store";
import type { Campaign, SocialPlatform } from "@/types";

// ─── URL Platform detection ──────────────────────────────────────────────────

type DetectedPlatform = {
  platform: SocialPlatform;
  label: string;
} | null;

function detectPlatform(url: string): DetectedPlatform {
  if (!url) return null;
  const lower = url.toLowerCase();
  if (lower.includes("tiktok.com"))
    return { platform: "TIKTOK", label: "TikTok" };
  if (lower.includes("youtube.com") || lower.includes("youtu.be"))
    return { platform: "YOUTUBE", label: "YouTube" };
  if (lower.includes("instagram.com"))
    return { platform: "INSTAGRAM", label: "Instagram" };
  if (lower.includes("facebook.com") || lower.includes("fb.watch"))
    return { platform: "FACEBOOK", label: "Facebook" };
  return null;
}

function isValidUrl(url: string): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function SubmitPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.campaignId as string;
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Find campaign from mock data
  const campaign = mockCampaigns.find(
    (c) => c.id === campaignId || c.slug === campaignId,
  );

  // Zustand draft store (persisted to localStorage)
  const saveDraftToStore = useSubmissionDraftStore((s) => s.saveDraft);
  const removeDraftFromStore = useSubmissionDraftStore((s) => s.removeDraft);
  const addRecentCampaign = useRecentlyViewedStore((s) => s.addRecentCampaign);

  // Form state
  const [videoUrl, setVideoUrl] = useState("");
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(
    null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [requirementChecks, setRequirementChecks] = useState<
    Record<string, boolean>
  >({});
  const [ftcAgreed, setFtcAgreed] = useState(false);
  const [rulesAgreed, setRulesAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showDraftBanner, setShowDraftBanner] = useState(false);

  // Screen reader announcement for upload states
  const [uploadAnnouncement, setUploadAnnouncement] = useState("");

  // ── Dirty state detection ──────────────────────────────────────────────────
  const isDirty = useMemo(() => {
    return (
      videoUrl !== "" ||
      Object.values(requirementChecks).some(Boolean) ||
      ftcAgreed ||
      rulesAgreed ||
      screenshotFile !== null
    );
  }, [videoUrl, requirementChecks, ftcAgreed, rulesAgreed, screenshotFile]);

  const { showDialog, confirmationMessage, confirmLeave, cancelLeave } =
    useUnsavedChanges({ isDirty: isDirty && !submitted });

  // ── Auto-save & resume ─────────────────────────────────────────────────────
  type SubmitFormData = {
    videoUrl: string;
    requirementChecks: Record<string, boolean>;
    ftcAgreed: boolean;
    rulesAgreed: boolean;
  };

  const formData: SubmitFormData = useMemo(
    () => ({
      videoUrl,
      requirementChecks,
      ftcAgreed,
      rulesAgreed,
    }),
    [videoUrl, requirementChecks, ftcAgreed, rulesAgreed],
  );

  const { hasDraft, resumeDraft, clearDraft, showSavedIndicator } =
    useFormAutosave({
      formId: `submit-${campaignId}`,
      formData,
      enabled: isDirty && !submitted,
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
      setVideoUrl(draft.videoUrl ?? "");
      setRequirementChecks(draft.requirementChecks ?? {});
      setFtcAgreed(draft.ftcAgreed ?? false);
      setRulesAgreed(draft.rulesAgreed ?? false);
    }
    setShowDraftBanner(false);
  }

  function handleDiscardDraft() {
    clearDraft();
    setShowDraftBanner(false);
  }

  // Track recently viewed campaign
  useEffect(() => {
    if (campaign) {
      addRecentCampaign({
        id: campaign.id,
        name: campaign.name,
        ownerName: campaign.ownerName,
        thumbnail: campaign.thumbnail,
      });
    }
  }, [campaign, addRecentCampaign]);

  // Also save draft to Zustand persisted store (for dashboard banner)
  useEffect(() => {
    if (submitted || !campaign) return;

    const hasInput =
      videoUrl.trim() !== "" ||
      Object.values(requirementChecks).some(Boolean) ||
      ftcAgreed ||
      rulesAgreed;

    if (hasInput) {
      const timer = setTimeout(() => {
        saveDraftToStore({
          campaignId,
          videoUrl,
          requirementChecks,
          ftcAgreed,
          rulesAgreed,
          savedAt: new Date().toISOString(),
        });
      }, 1000); // Debounce 1s
      return () => clearTimeout(timer);
    }
  }, [
    videoUrl,
    requirementChecks,
    ftcAgreed,
    rulesAgreed,
    campaignId,
    submitted,
    campaign,
    saveDraftToStore,
  ]);

  // Detected platform from URL
  const detectedPlatform = useMemo(() => detectPlatform(videoUrl), [videoUrl]);
  const urlValid = useMemo(() => isValidUrl(videoUrl), [videoUrl]);

  // Platform validation: detected platform must be in campaign's allowed platforms
  const platformAllowed = useMemo(() => {
    if (!detectedPlatform || !campaign) return false;
    return campaign.platforms.includes(detectedPlatform.platform);
  }, [detectedPlatform, campaign]);

  // Check all requirements ticked
  const allRequirementsMet = useMemo(() => {
    if (!campaign) return false;
    return campaign.requirements.every((r) => requirementChecks[r]);
  }, [campaign, requirementChecks]);

  // Demographics required
  const needsDemographics = campaign?.requireDemographics ?? false;
  const demographicsOk = !needsDemographics || screenshotFile !== null;

  // Can submit?
  const canSubmit =
    urlValid &&
    platformAllowed &&
    allRequirementsMet &&
    ftcAgreed &&
    rulesAgreed &&
    demographicsOk;

  // Toggle requirement checkbox
  const toggleRequirement = useCallback((req: string) => {
    setRequirementChecks((prev) => ({ ...prev, [req]: !prev[req] }));
  }, []);

  // File handling
  function handleFileSelect(file: File) {
    if (!file.type.startsWith("image/")) {
      setUploadAnnouncement(
        "Invalid file type. Please upload a PNG or JPG image.",
      );
      return;
    }
    setScreenshotFile(file);
    setUploadAnnouncement(`Screenshot uploaded: ${file.name}`);
    const reader = new FileReader();
    reader.onload = (e) => setScreenshotPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  }

  function removeScreenshot() {
    setScreenshotFile(null);
    setScreenshotPreview(null);
    setUploadAnnouncement("Screenshot removed.");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function handleDropZoneKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  }

  function handleSubmit() {
    if (!canSubmit) return;
    // Clear both draft stores on successful submission
    clearDraft();
    removeDraftFromStore(campaignId);
    setSubmitted(true);
  }

  // ─── Campaign not found ────────────────────────────────────────────────────

  if (!campaign) {
    return (
      <div className="flex min-h-full flex-col items-center justify-center px-4 py-20">
        <h1 className="mb-2 text-xl font-bold text-text-primary">
          Campaign not found
        </h1>
        <p className="mb-6 text-sm text-text-secondary">
          The campaign you&apos;re looking for doesn&apos;t exist or has been
          removed.
        </p>
        <Button variant="outline" onClick={() => router.push("/campaigns")}>
          Browse Campaigns
        </Button>
      </div>
    );
  }

  const typeBadge = getCampaignTypeBadge(campaign.type);

  // ─── Post-submission success ───────────────────────────────────────────────

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        >
          <Card className="overflow-hidden">
            {/* Success banner */}
            <div className="bg-brand/10 px-6 py-8 text-center">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-brand/20">
                <Clock className="h-8 w-8 text-brand" />
              </div>
              <h1 className="mb-1 text-2xl font-bold text-text-primary">
                Submission Received
              </h1>
              <Badge variant="blue" className="mt-2">
                Pending Review
              </Badge>
            </div>

            <CardContent className="space-y-4 pt-6">
              <div className="rounded-xl border border-border bg-bg-elevated p-4">
                <h3 className="mb-2 text-sm font-semibold text-text-primary">
                  What happens next?
                </h3>
                <ul className="space-y-2 text-sm text-text-secondary">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>
                      Your video is now in the review queue. Most reviews
                      complete within 24-48 hours.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>
                      View tracking begins immediately. Views are recorded from
                      the moment of submission.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>
                      Once approved, earnings accumulate automatically based on
                      the campaign&apos;s CPM rate (
                      {formatCurrency(campaign.cpmRate)} per 1,000 views).
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <span>
                      You&apos;ll receive a notification when your submission is
                      reviewed.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Button
                  onClick={() => router.push("/submit/overview")}
                  className="flex-1"
                >
                  View My Submissions
                </Button>
                <Button
                  variant="outline"
                  onClick={() => router.push("/campaigns")}
                  className="flex-1"
                >
                  Browse More Campaigns
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  // ─── Main submission form ──────────────────────────────────────────────────

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {/* Unsaved changes dialog */}
      <UnsavedChangesDialog
        open={showDialog}
        message={confirmationMessage}
        onConfirm={confirmLeave}
        onCancel={cancelLeave}
      />

      {/* Screen reader live region for upload announcements */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {uploadAnnouncement}
      </div>

      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="mb-6 flex items-center gap-1.5 text-sm text-text-muted transition-colors hover:text-text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to campaign
      </button>

      {/* Draft resume banner */}
      <DraftBanner
        visible={showDraftBanner}
        onResume={handleResumeDraft}
        onDiscard={handleDiscardDraft}
      />

      {/* Campaign header */}
      <Card className="mb-6 overflow-hidden">
        <div className="flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-bg-elevated">
            {campaign.ownerLogo ? (
              <img
                src={campaign.ownerLogo}
                alt={campaign.ownerName}
                className="h-8 w-8 rounded-lg object-contain"
              />
            ) : (
              <span className="text-lg font-bold text-brand">
                {campaign.ownerName[0]}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-text-primary truncate">
                {campaign.name}
              </h1>
              <DirtyIndicator isDirty={isDirty} />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Badge
                variant={
                  typeBadge.color as "green" | "blue" | "purple" | "amber"
                }
              >
                {typeBadge.label}
              </Badge>
              <span className="text-sm font-medium text-status-green">
                {formatCurrency(campaign.cpmRate)} CPM
              </span>
              <div className="flex items-center gap-1.5">
                {campaign.platforms.map((p) => (
                  <PlatformIcon key={p} platform={p} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Submission checklist */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-start gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-status-amber-bg">
              <AlertTriangle className="h-4 w-4 text-status-amber" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-text-primary">
                Submission Checklist
              </h2>
              <p className="mt-0.5 text-xs text-text-muted">
                Please ensure you adhere to all rules before submitting to
                maximize your chance of approval.
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {campaign.requirements.map((req) => (
              <label
                key={req}
                className={cn(
                  "flex items-start gap-3 rounded-xl border px-4 py-3 transition-all duration-200 cursor-pointer",
                  requirementChecks[req]
                    ? "border-brand/30 bg-brand/5"
                    : "border-border hover:border-border-strong hover:bg-bg-elevated",
                )}
              >
                <input
                  type="checkbox"
                  checked={!!requirementChecks[req]}
                  onChange={() => toggleRequirement(req)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
                />
                <span
                  className={cn(
                    "text-sm transition-colors",
                    requirementChecks[req]
                      ? "text-text-primary"
                      : "text-text-secondary",
                  )}
                >
                  {req}
                </span>
              </label>
            ))}

            {/* Required hashtags */}
            {campaign.requiredHashtags.length > 0 && (
              <div className="mt-3 rounded-xl border border-border bg-bg-elevated p-3">
                <p className="mb-1.5 text-xs font-medium text-text-muted uppercase tracking-wider">
                  Required hashtags
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {campaign.requiredHashtags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-brand/10 px-2.5 py-1 text-xs font-medium text-brand"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Video age warning */}
      <div className="mb-6 flex items-start gap-3 rounded-xl border border-status-amber/20 bg-status-amber-bg px-4 py-3">
        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-status-amber" />
        <p className="text-sm text-status-amber">
          Videos must be posted within{" "}
          <span className="font-semibold">
            {campaign.videoAgeWindowDays} days
          </span>{" "}
          of uploading to be eligible.
        </p>
      </div>

      {/* Submission form */}
      <Card className="mb-6">
        <CardHeader>
          <h2 className="text-sm font-semibold text-text-primary">
            Submit Your Video
          </h2>
        </CardHeader>
        <CardContent className="space-y-5">
          {/* Video URL input */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">
              Video URL
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                {detectedPlatform ? (
                  <PlatformIcon platform={detectedPlatform.platform} />
                ) : (
                  <Link2 className="h-4 w-4 text-text-muted" />
                )}
              </div>
              <input
                type="url"
                placeholder="https://tiktok.com/@you/video/..."
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                className={cn(
                  "w-full rounded-xl border bg-bg-elevated py-3 pl-10 pr-4 text-sm text-text-primary placeholder:text-text-muted outline-none transition-colors focus:ring-1",
                  videoUrl && !urlValid
                    ? "border-status-red focus:border-status-red focus:ring-status-red/20"
                    : videoUrl && urlValid && !platformAllowed
                      ? "border-status-amber focus:border-status-amber focus:ring-status-amber/20"
                      : videoUrl && urlValid && platformAllowed
                        ? "border-status-green focus:border-status-green focus:ring-status-green/20"
                        : "border-border focus:border-brand/50 focus:ring-brand/20",
                )}
              />
              {/* Validation badge */}
              {videoUrl && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  {urlValid && platformAllowed && (
                    <CheckCircle2 className="h-4 w-4 text-status-green" />
                  )}
                  {urlValid && detectedPlatform && !platformAllowed && (
                    <AlertTriangle className="h-4 w-4 text-status-amber" />
                  )}
                </div>
              )}
            </div>
            {/* Validation messages */}
            {videoUrl && urlValid && detectedPlatform && !platformAllowed && (
              <p className="mt-1.5 text-xs text-status-amber">
                {detectedPlatform.label} is not an accepted platform for this
                campaign. Accepted:{" "}
                {campaign.platforms
                  .map((p) =>
                    p === "TIKTOK"
                      ? "TikTok"
                      : p === "YOUTUBE"
                        ? "YouTube"
                        : p === "INSTAGRAM"
                          ? "Instagram"
                          : "Facebook",
                  )
                  .join(", ")}
              </p>
            )}
            {videoUrl && !urlValid && (
              <p className="mt-1.5 text-xs text-status-red">
                Please enter a valid URL
              </p>
            )}
            {videoUrl && urlValid && !detectedPlatform && (
              <p className="mt-1.5 text-xs text-status-amber">
                Could not detect platform. Please use a URL from TikTok,
                YouTube, Instagram, or Facebook.
              </p>
            )}
          </div>

          {/* Demographics screenshot upload */}
          {needsDemographics && (
            <div>
              <label className="mb-1.5 block text-sm font-medium text-text-secondary">
                Demographics Screenshot
              </label>
              <p className="mb-2 text-xs text-text-muted">
                Upload a screenshot of your video analytics showing audience
                demographics.
              </p>

              {screenshotPreview ? (
                <div className="relative rounded-xl border border-border bg-bg-elevated p-2">
                  <img
                    src={screenshotPreview}
                    alt="Demographics screenshot"
                    className="max-h-48 w-full rounded-lg object-contain"
                  />
                  <button
                    onClick={removeScreenshot}
                    aria-label="Remove screenshot"
                    className="absolute right-3 top-3 flex min-h-11 min-w-11 items-center justify-center rounded-full bg-bg-base/80 text-text-muted transition-colors hover:bg-bg-base hover:text-text-primary"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={
                    isDragging
                      ? "Drop your screenshot here to upload"
                      : "Click or press Enter to upload a demographics screenshot. PNG or JPG up to 10MB."
                  }
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={handleDropZoneKeyDown}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-8 transition-all duration-200",
                    "focus:outline-none focus:ring-2 focus:ring-brand/50 focus:ring-offset-2 focus:ring-offset-bg-card",
                    isDragging
                      ? "border-brand bg-brand/5"
                      : "border-border hover:border-border-strong hover:bg-bg-elevated",
                  )}
                >
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-bg-elevated">
                    <ImageIcon className="h-5 w-5 text-text-muted" />
                  </div>
                  <p className="text-sm font-medium text-text-secondary">
                    {isDragging
                      ? "Drop your screenshot here"
                      : "Drag & drop or click to upload"}
                  </p>
                  <p className="mt-1 text-xs text-text-muted">
                    PNG, JPG up to 10MB
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    aria-hidden="true"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileSelect(file);
                    }}
                  />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Agreement checkboxes */}
      <Card className="mb-6">
        <CardContent className="space-y-3 pt-5">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={ftcAgreed}
              onChange={() => setFtcAgreed(!ftcAgreed)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
            />
            <span className="text-sm text-text-secondary">
              I confirm this content complies with FTC guidelines and properly
              discloses any material connection.
            </span>
          </label>

          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={rulesAgreed}
              onChange={() => setRulesAgreed(!rulesAgreed)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-brand cursor-pointer"
            />
            <span className="text-sm text-text-secondary">
              I have read the submission requirements and acknowledge my
              submission may be auto-rejected if it does not adhere to them.
            </span>
          </label>
        </CardContent>
      </Card>

      {/* Submit button + draft saved indicator */}
      <div className="space-y-2">
        <DisabledTooltip
          disabled={!canSubmit}
          reason={
            !urlValid
              ? "Enter a valid video URL to submit."
              : !platformAllowed
                ? "The detected platform is not accepted for this campaign."
                : !allRequirementsMet
                  ? "Complete all checklist items before submitting."
                  : !ftcAgreed || !rulesAgreed
                    ? "Agree to the FTC compliance and submission rules to continue."
                    : !demographicsOk
                      ? "Upload a demographics screenshot to submit."
                      : "Complete all requirements to submit."
          }
          className="w-full"
        >
          <Button
            size="lg"
            disabled={!canSubmit}
            onClick={handleSubmit}
            className="w-full"
          >
            <Upload className="h-4 w-4" />
            Submit Video
          </Button>
        </DisabledTooltip>

        <div className="flex items-center justify-center">
          <DraftSavedIndicator visible={showSavedIndicator} />
        </div>
      </div>

      {/* Helper text */}
      {!canSubmit && !showSavedIndicator && (
        <p className="mt-3 text-center text-xs text-text-muted">
          Complete all checklist items, add a valid video URL, and agree to the
          terms above to submit.
        </p>
      )}
    </div>
  );
}
