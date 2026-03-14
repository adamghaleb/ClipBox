"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getApprovalLabel } from "@/lib/status-config";
import { DirtyIndicator } from "@/components/ui/dirty-indicator";
import { DraftSavedIndicator } from "@/components/ui/draft-saved-indicator";

export interface ProfileSettingsFormProps {
  username: string;
  bio?: string;
  memberSince: string;
  approvalRate: number;
  totalSubmissions: number;
  approvedSubmissions: number;
  lifetimeEarnings: number;
  lifetimeViews: number;
  isEditing: boolean;
  onToggleEdit: () => void;
  onSaveBio: (bio: string) => void;
  /** Callback fired when bio text changes during editing (for autosave) */
  onBioChange?: (bio: string) => void;
  /** Whether the form has unsaved changes (shows pulsing amber dot) */
  isDirty?: boolean;
  /** Whether the "Draft saved" indicator should be visible */
  showSavedIndicator?: boolean;
}

export function ProfileSettingsForm({
  username,
  bio,
  memberSince,
  approvalRate,
  totalSubmissions,
  approvedSubmissions,
  lifetimeEarnings,
  lifetimeViews,
  isEditing,
  onToggleEdit,
  onSaveBio,
  onBioChange,
  isDirty = false,
  showSavedIndicator = false,
}: ProfileSettingsFormProps) {
  const [editBio, setEditBio] = useState(bio ?? "");

  function handleBioChange(value: string) {
    setEditBio(value);
    onBioChange?.(value);
  }

  const approval = getApprovalLabel(approvalRate, totalSubmissions);

  function handleSave() {
    onSaveBio(editBio);
  }

  return (
    <Card className="p-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
        {/* Avatar */}
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-brand/10 text-3xl font-bold text-brand">
          {username.charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-text-primary">
                  {username}
                </h1>
                <DirtyIndicator isDirty={isDirty} />
              </div>
              <p className="text-sm text-text-muted">
                Member since{" "}
                {new Date(memberSince).toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={onToggleEdit}>
              {isEditing ? "Cancel" : "Edit Profile"}
            </Button>
          </div>

          {/* Approval Rate */}
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold text-status-green">
              {approvalRate}%
            </span>
            <div>
              <Badge
                variant={approval.color as "green" | "blue" | "amber" | "gray"}
              >
                {approval.label}
              </Badge>
              <p className="mt-0.5 text-xs text-text-muted">
                {approvedSubmissions} / {totalSubmissions} approved
              </p>
            </div>
          </div>

          {/* Bio */}
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editBio}
                onChange={(e) => handleBioChange(e.target.value)}
                rows={3}
                className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors resize-none"
                placeholder="Tell people about yourself..."
              />
              <div className="flex items-center gap-3">
                <Button size="sm" onClick={handleSave}>
                  Save
                </Button>
                <DraftSavedIndicator visible={showSavedIndicator} />
              </div>
            </div>
          ) : (
            <p className="text-sm text-text-secondary">{bio}</p>
          )}

          {/* Lifetime stats */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <div>
              <span className="text-text-muted">Lifetime Earnings: </span>
              <span className="font-semibold text-status-green">
                {formatCurrency(lifetimeEarnings)}
              </span>
            </div>
            <div>
              <span className="text-text-muted">Lifetime Views: </span>
              <span className="font-semibold text-text-primary">
                {formatNumber(lifetimeViews)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
