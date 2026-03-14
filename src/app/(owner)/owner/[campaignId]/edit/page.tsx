"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ArrowLeft, Pause, Play, Archive, Save, Plus, X } from "lucide-react";
import type { Campaign } from "@/lib/supabase/db";

// ─── Inline field components ─────────────────────────────

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-1.5 block text-sm font-medium text-text-secondary">
      {children}
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={rows}
        className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors resize-none"
      />
    </div>
  );
}

// ─── Array editor (string list) ──────────────────────────

function StringListEditor({
  label,
  items,
  onChange,
  placeholder,
}: {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  function addItem() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...items, trimmed]);
    setDraft("");
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="flex items-center gap-2 rounded-xl border border-border bg-bg-elevated px-4 py-2"
          >
            <span className="flex-1 text-sm text-text-primary">{item}</span>
            <button
              type="button"
              onClick={() => removeItem(i)}
              className="shrink-0 rounded-lg p-1 text-text-muted hover:text-status-red hover:bg-status-red/10 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
        <div className="flex gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addItem();
              }
            }}
            placeholder={placeholder}
            className="flex-1 bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addItem}
            disabled={!draft.trim()}
          >
            <Plus className="h-4 w-4" />
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── FAQ editor ──────────────────────────────────────────

function FAQEditor({
  items,
  onChange,
}: {
  items: { question: string; answer: string }[];
  onChange: (items: { question: string; answer: string }[]) => void;
}) {
  function updateItem(
    index: number,
    field: "question" | "answer",
    value: string,
  ) {
    const updated = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    );
    onChange(updated);
  }

  function addItem() {
    onChange([...items, { question: "", answer: "" }]);
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div>
      <FieldLabel>FAQ</FieldLabel>
      <div className="space-y-4">
        {items.map((item, i) => (
          <div
            key={i}
            className="rounded-xl border border-border bg-bg-elevated p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
                Q&A #{i + 1}
              </span>
              <button
                type="button"
                onClick={() => removeItem(i)}
                className="shrink-0 rounded-lg p-1 text-text-muted hover:text-status-red hover:bg-status-red/10 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <input
              type="text"
              value={item.question}
              onChange={(e) => updateItem(i, "question", e.target.value)}
              placeholder="Question"
              className="w-full bg-bg-base border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
            />
            <textarea
              value={item.answer}
              onChange={(e) => updateItem(i, "answer", e.target.value)}
              placeholder="Answer"
              rows={2}
              className="w-full bg-bg-base border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors resize-none"
            />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          <Plus className="h-4 w-4" />
          Add FAQ
        </Button>
      </div>
    </div>
  );
}

// ─── Content Links editor ────────────────────────────────

function ContentLinksEditor({
  items,
  onChange,
}: {
  items: { type: string; label: string; url: string }[];
  onChange: (items: { type: string; label: string; url: string }[]) => void;
}) {
  function updateItem(
    index: number,
    field: "type" | "label" | "url",
    value: string,
  ) {
    const updated = items.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    );
    onChange(updated);
  }

  function addItem() {
    onChange([...items, { type: "link", label: "", url: "" }]);
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  return (
    <div>
      <FieldLabel>Content Links</FieldLabel>
      <div className="space-y-4">
        {items.map((item, i) => (
          <div
            key={i}
            className="rounded-xl border border-border bg-bg-elevated p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-text-muted uppercase tracking-wider">
                Link #{i + 1}
              </span>
              <button
                type="button"
                onClick={() => removeItem(i)}
                className="shrink-0 rounded-lg p-1 text-text-muted hover:text-status-red hover:bg-status-red/10 transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={item.type}
                onChange={(e) => updateItem(i, "type", e.target.value)}
                placeholder="Type (e.g. video, doc)"
                className="bg-bg-base border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
              />
              <input
                type="text"
                value={item.label}
                onChange={(e) => updateItem(i, "label", e.target.value)}
                placeholder="Label"
                className="bg-bg-base border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
              />
              <input
                type="url"
                value={item.url}
                onChange={(e) => updateItem(i, "url", e.target.value)}
                placeholder="https://..."
                className="bg-bg-base border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
              />
            </div>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={addItem}>
          <Plus className="h-4 w-4" />
          Add Link
        </Button>
      </div>
    </div>
  );
}

// ─── Status badge helper ─────────────────────────────────

function statusBadgeVariant(
  status: Campaign["status"],
): "green" | "amber" | "red" | "gray" | "blue" {
  switch (status) {
    case "ACTIVE":
      return "green";
    case "ENDING_SOON":
      return "amber";
    case "PAUSED":
      return "amber";
    case "ENDED":
      return "gray";
    case "DRAFT":
      return "blue";
    default:
      return "gray";
  }
}

// ─── Page ────────────────────────────────────────────────

export default function CampaignEditPage() {
  const params = useParams();
  const router = useRouter();
  const campaignId = params.campaignId as string;

  const getCampaign = useDB((s) => s.getCampaign);
  const updateCampaign = useDB((s) => s.updateCampaign);
  const pauseCampaign = useDB((s) => s.pauseCampaign);
  const resumeCampaign = useDB((s) => s.resumeCampaign);
  const archiveCampaign = useDB((s) => s.archiveCampaign);

  const campaign = getCampaign(campaignId);

  // Form state
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState<string[]>([]);
  const [faq, setFaq] = useState<{ question: string; answer: string }[]>([]);
  const [contentLinks, setContentLinks] = useState<
    { type: string; label: string; url: string }[]
  >([]);

  const [saving, setSaving] = useState(false);
  const [showPauseDialog, setShowPauseDialog] = useState(false);
  const [showResumeDialog, setShowResumeDialog] = useState(false);
  const [showArchiveDialog, setShowArchiveDialog] = useState(false);

  // Sync form state from campaign
  const syncFromCampaign = useCallback((c: Campaign) => {
    setDescription(c.description);
    setRequirements([...c.requirements]);
    setFaq(c.faq.map((f) => ({ ...f })));
    setContentLinks(c.contentLinks.map((l) => ({ ...l })));
  }, []);

  useEffect(() => {
    if (campaign) {
      syncFromCampaign(campaign);
    }
  }, [campaign, syncFromCampaign]);

  if (!campaign) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <p className="text-text-muted text-sm">Campaign not found.</p>
      </div>
    );
  }

  async function handleSave() {
    setSaving(true);
    await updateCampaign(campaignId, {
      description,
      requirements,
      faq,
      contentLinks,
    });
    setSaving(false);
  }

  async function handlePause() {
    setShowPauseDialog(false);
    await pauseCampaign(campaignId);
  }

  async function handleResume() {
    setShowResumeDialog(false);
    await resumeCampaign(campaignId);
  }

  async function handleArchive() {
    setShowArchiveDialog(false);
    await archiveCampaign(campaignId);
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="rounded-xl p-2 text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold text-text-primary">
                Edit: {campaign.name}
              </h1>
              <Badge variant={statusBadgeVariant(campaign.status)}>
                {campaign.status}
              </Badge>
            </div>
            <p className="mt-1 text-sm text-text-muted">
              Update campaign details, requirements, and content
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="md" onClick={() => router.back()}>
            Cancel
          </Button>
          <Button size="md" onClick={handleSave} disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>

      {/* Description */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">
          Campaign Description
        </h2>
        <TextAreaField
          label="Description"
          value={description}
          onChange={setDescription}
          placeholder="Describe what creators need to know about this campaign..."
          rows={6}
        />
      </Card>

      {/* Requirements */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">
          Requirements
        </h2>
        <StringListEditor
          label="Creator Requirements"
          items={requirements}
          onChange={setRequirements}
          placeholder="Add a requirement..."
        />
      </Card>

      {/* FAQ */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">
          Frequently Asked Questions
        </h2>
        <FAQEditor items={faq} onChange={setFaq} />
      </Card>

      {/* Content Links */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">
          Content Links
        </h2>
        <ContentLinksEditor items={contentLinks} onChange={setContentLinks} />
      </Card>

      {/* Campaign Status Actions */}
      <Card className="border-status-amber/20 p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-2">
          Campaign Status
        </h2>
        <p className="text-sm text-text-muted mb-4">
          Manage your campaign lifecycle. These actions affect visibility and
          creator access.
        </p>
        <div className="flex flex-wrap gap-3">
          {campaign.status === "ACTIVE" || campaign.status === "ENDING_SOON" ? (
            <Button
              variant="outline"
              size="md"
              onClick={() => setShowPauseDialog(true)}
            >
              <Pause className="h-4 w-4" />
              Pause Campaign
            </Button>
          ) : null}

          {campaign.status === "PAUSED" ? (
            <Button
              variant="outline"
              size="md"
              onClick={() => setShowResumeDialog(true)}
            >
              <Play className="h-4 w-4" />
              Resume Campaign
            </Button>
          ) : null}

          {campaign.status !== "ENDED" ? (
            <Button
              variant="danger"
              size="md"
              onClick={() => setShowArchiveDialog(true)}
            >
              <Archive className="h-4 w-4" />
              Archive Campaign
            </Button>
          ) : null}

          {campaign.status === "ENDED" && (
            <p className="text-sm text-text-muted italic">
              This campaign has been archived and cannot be modified.
            </p>
          )}
        </div>
      </Card>

      {/* Confirmation Dialogs */}
      <ConfirmDialog
        isOpen={showPauseDialog}
        onConfirm={handlePause}
        onCancel={() => setShowPauseDialog(false)}
        title="Pause campaign?"
        description="Pausing this campaign will temporarily hide it from creators. No new submissions will be accepted until you resume it."
        confirmLabel="Pause Campaign"
        cancelLabel="Keep Active"
      />

      <ConfirmDialog
        isOpen={showResumeDialog}
        onConfirm={handleResume}
        onCancel={() => setShowResumeDialog(false)}
        title="Resume campaign?"
        description="This will make the campaign active again and allow creators to submit new clips."
        confirmLabel="Resume Campaign"
        cancelLabel="Keep Paused"
      />

      <ConfirmDialog
        isOpen={showArchiveDialog}
        onConfirm={handleArchive}
        onCancel={() => setShowArchiveDialog(false)}
        title="Archive campaign?"
        description="Archiving ends the campaign permanently. Existing submissions will be preserved, but no new submissions will be accepted. This cannot be undone."
        confirmLabel="Archive Campaign"
        cancelLabel="Keep Campaign"
        variant="danger"
        confirmText="ARCHIVE"
      />
    </div>
  );
}
