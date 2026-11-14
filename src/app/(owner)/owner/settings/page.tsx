"use client";

import { useState } from "react";
import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/hooks/use-toast";

function ToggleSwitch({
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
    <div className="flex items-center justify-between gap-4 py-3">
      <div>
        <p className="text-sm font-medium text-text-primary">{label}</p>
        <p className="text-xs text-text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={onToggle}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${
          enabled ? "bg-brand" : "bg-white/10"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white dark:bg-gray-200 shadow-sm transition-transform duration-200 ${
            enabled ? "translate-x-[22px]" : "translate-x-[2px]"
          } mt-[2px]`}
        />
      </button>
    </div>
  );
}

export default function OwnerSettingsPage() {
  const currentUser = useDB((s) => s.currentUser);
  const toast = useToast();

  const [emailOnSubmission, setEmailOnSubmission] = useState(true);
  const [emailOnMilestone, setEmailOnMilestone] = useState(true);
  const [weeklyReport, setWeeklyReport] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-text-muted text-sm">Please log in to continue.</p>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Settings</h1>
        <p className="mt-1 text-sm text-text-muted">
          Manage your account and notification preferences
        </p>
      </div>

      {/* Company Info */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-4">
          Company Info
        </h2>
        <div className="space-y-4 max-w-lg">
          <div>
            <label
              htmlFor="company-name"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Company Name
            </label>
            <input
              id="company-name"
              type="text"
              value={currentUser.username}
              disabled
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary opacity-60 cursor-not-allowed"
            />
          </div>
          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Email
            </label>
            <input
              id="email"
              type="email"
              value={currentUser.email}
              disabled
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary opacity-60 cursor-not-allowed"
            />
          </div>
          <p className="text-xs text-text-muted">
            Account details cannot be edited in demo mode. Contact support for
            changes.
          </p>
        </div>
      </Card>

      {/* Notifications */}
      <Card className="p-6">
        <h2 className="text-lg font-semibold text-text-primary mb-2">
          Notifications
        </h2>
        <p className="text-xs text-text-muted mb-4">
          Choose which email notifications you receive.
        </p>
        <div className="max-w-lg divide-y divide-border">
          <ToggleSwitch
            label="New submission received"
            description="Get notified when a creator submits a clip to your campaign"
            enabled={emailOnSubmission}
            onToggle={() => setEmailOnSubmission((v) => !v)}
          />
          <ToggleSwitch
            label="Campaign milestone"
            description="Alerts when your campaign hits view or creator milestones"
            enabled={emailOnMilestone}
            onToggle={() => setEmailOnMilestone((v) => !v)}
          />
          <ToggleSwitch
            label="Weekly report"
            description="Receive a weekly summary of campaign performance"
            enabled={weeklyReport}
            onToggle={() => setWeeklyReport((v) => !v)}
          />
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="border-status-red/20 p-6">
        <h2 className="text-lg font-semibold text-status-red mb-2">
          Danger Zone
        </h2>
        <p className="text-sm text-text-muted mb-4">
          Permanently delete your account and all associated campaign data. This
          action cannot be undone.
        </p>
        <Button
          variant="danger"
          size="md"
          onClick={() => setShowDeleteDialog(true)}
        >
          Delete Account
        </Button>
      </Card>

      {/* Delete Account Confirmation — type-to-confirm */}
      <ConfirmDialog
        isOpen={showDeleteDialog}
        onConfirm={() => {
          setShowDeleteDialog(false);
          toast.info(
            "Account deletion is not available in demo mode. Contact support.",
          );
        }}
        onCancel={() => setShowDeleteDialog(false)}
        title="Delete your account?"
        description="This will permanently delete your account, all campaigns, submission data, and payout history. This action cannot be undone."
        confirmLabel="Delete My Account"
        cancelLabel="Keep Account"
        variant="danger"
        confirmText="DELETE"
      />
    </div>
  );
}
