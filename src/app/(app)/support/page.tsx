"use client";

import { useState, useEffect, useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BadgeVariant, StatusType } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DirtyIndicator } from "@/components/ui/dirty-indicator";
import { UnsavedChangesDialog } from "@/components/ui/unsaved-changes-dialog";
import { DraftBanner } from "@/components/ui/draft-banner";
import { DraftSavedIndicator } from "@/components/ui/draft-saved-indicator";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import { useFormAutosave } from "@/hooks/use-form-autosave";
import { useProtectedRoute } from "@/hooks/use-protected-route";
import { useDB } from "@/lib/supabase/db";
import type { TicketStatus } from "@/lib/supabase/db";

const supportCategories = [
  { value: "Submission rejected", label: "Submission Rejected" },
  { value: "Views aren't updating", label: "Views Aren't Updating" },
  { value: "Payout issue", label: "Payout Issue" },
  { value: "Account verification", label: "Account Verification" },
  { value: "Viewbot flag", label: "Viewbot Flag Dispute" },
  { value: "Campaign question", label: "Campaign Question" },
  { value: "Technical bug", label: "Technical Bug" },
  { value: "Feature request", label: "Feature Request" },
  { value: "Other", label: "Other" },
];

const statusBadgeMap: Record<
  TicketStatus,
  { label: string; variant: BadgeVariant; status: StatusType }
> = {
  OPEN: { label: "Open", variant: "blue", status: "active" },
  IN_PROGRESS: { label: "In Progress", variant: "amber", status: "pending" },
  RESOLVED: { label: "Resolved", variant: "green", status: "approved" },
  CLOSED: { label: "Closed", variant: "gray", status: "ended" },
};

export default function SupportPage() {
  const { currentUser, ready } = useProtectedRoute();
  const { createTicket, getUserTickets, replyToTicket } = useDB();

  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [expandedTicket, setExpandedTicket] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [showDraftBanner, setShowDraftBanner] = useState(false);

  // ── Dirty state detection ──────────────────────────────────────────────────
  const isDirty = useMemo(() => {
    return category !== "" || subject !== "" || message !== "";
  }, [category, subject, message]);

  const { showDialog, confirmationMessage, confirmLeave, cancelLeave } =
    useUnsavedChanges({ isDirty });

  // ── Auto-save & resume ─────────────────────────────────────────────────────
  type SupportFormData = {
    category: string;
    subject: string;
    message: string;
  };

  const formData: SupportFormData = useMemo(
    () => ({ category, subject, message }),
    [category, subject, message],
  );

  const { hasDraft, resumeDraft, clearDraft, showSavedIndicator } =
    useFormAutosave({
      formId: "support-ticket",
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
      setCategory(draft.category ?? "");
      setSubject(draft.subject ?? "");
      setMessage(draft.message ?? "");
    }
    setShowDraftBanner(false);
  }

  function handleDiscardDraft() {
    clearDraft();
    setShowDraftBanner(false);
  }

  // Auto-dismiss success message
  useEffect(() => {
    if (!submitted) return;
    const timer = setTimeout(() => setSubmitted(false), 4000);
    return () => clearTimeout(timer);
  }, [submitted]);

  if (!ready || !currentUser) {
    return null;
  }

  const tickets = getUserTickets();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category || !subject || !message) return;

    createTicket({ category, subject, message });
    setCategory("");
    setSubject("");
    setMessage("");
    setFileName("");
    clearDraft();
    setSubmitted(true);
  }

  function handleReply(ticketId: string) {
    if (!replyText.trim()) return;
    replyToTicket(ticketId, replyText.trim());
    setReplyText("");
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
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

      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-text-primary">Support</h1>
          <DirtyIndicator isDirty={isDirty} />
        </div>
        <p className="mt-1 text-sm text-text-muted">
          Need help? Submit a ticket and we will get back to you within 24
          hours.
        </p>
      </div>

      {/* Draft resume banner */}
      <DraftBanner
        visible={showDraftBanner}
        onResume={handleResumeDraft}
        onDiscard={handleDiscardDraft}
      />

      {/* Submit a Ticket */}
      <Card className="p-6">
        <h2 className="mb-4 text-lg font-semibold text-text-primary">
          Submit a Ticket
        </h2>

        {submitted && (
          <div className="mb-4 rounded-xl border border-status-green/20 bg-status-green-bg px-4 py-3 text-sm text-status-green">
            Your ticket has been submitted successfully. We will respond within
            24 hours.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Category */}
          <div>
            <label
              htmlFor="category"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Category
            </label>
            <select
              id="category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none"
            >
              <option value="" disabled>
                Select a category...
              </option>
              {supportCategories.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* Subject */}
          <div>
            <label
              htmlFor="subject"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Subject
            </label>
            <input
              id="subject"
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary of your issue"
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
            />
          </div>

          {/* Message */}
          <div>
            <label
              htmlFor="message"
              className="mb-1.5 block text-sm font-medium text-text-secondary"
            >
              Message
            </label>
            <textarea
              id="message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your issue in detail. Include relevant video URLs, campaign names, or error messages."
              className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* File Attachment */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text-secondary">
              Attachment (optional)
            </label>
            <div className="relative">
              <label
                htmlFor="file-upload"
                className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border bg-bg-elevated px-4 py-6 transition-colors hover:border-brand/30 hover:bg-bg-card-hover"
              >
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-text-muted"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
                <span className="text-sm text-text-muted">
                  {fileName ? fileName : "Click to upload a screenshot or file"}
                </span>
              </label>
              <input
                id="file-upload"
                type="file"
                className="sr-only"
                onChange={handleFileChange}
                accept="image/*,.pdf,.mp4,.mov"
              />
            </div>
          </div>

          {/* Submit + draft indicator */}
          <div className="flex items-center gap-3">
            <Button type="submit" size="lg">
              Submit Ticket
            </Button>
            <DraftSavedIndicator visible={showSavedIndicator} />
          </div>
        </form>
      </Card>

      {/* Your Tickets */}
      <Card>
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-text-primary">
            Your Tickets
          </h2>
        </div>

        {tickets.length === 0 ? (
          <div className="px-5 pb-5">
            <p className="text-sm text-text-muted">
              You have no support tickets yet.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {tickets.map((ticket) => {
              const badge = statusBadgeMap[ticket.status];
              const isExpanded = expandedTicket === ticket.id;
              return (
                <div key={ticket.id}>
                  <div
                    className="px-5 py-4 transition-colors hover:bg-brand/[0.03] cursor-pointer"
                    onClick={() =>
                      setExpandedTicket(isExpanded ? null : ticket.id)
                    }
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setExpandedTicket(isExpanded ? null : ticket.id);
                      }
                    }}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-medium text-text-primary">
                            {ticket.subject}
                          </h3>
                          <Badge variant={badge.variant} status={badge.status}>
                            {badge.label}
                          </Badge>
                          <svg
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className={`text-text-muted transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                          >
                            <polyline points="6 9 12 15 18 9" />
                          </svg>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-text-muted">
                          <span>{ticket.category}</span>
                          <span>
                            Submitted{" "}
                            {new Date(ticket.createdAt).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </span>
                          <span>
                            {ticket.messages.length} message
                            {ticket.messages.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                        {!isExpanded && (
                          <p className="text-sm text-text-secondary line-clamp-2">
                            {ticket.message}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Expanded: Message Thread + Reply */}
                  {isExpanded && (
                    <div className="px-5 pb-5 space-y-3">
                      {/* Message thread */}
                      <div className="space-y-3 max-h-80 overflow-y-auto">
                        {ticket.messages.map((msg, idx) => (
                          <div
                            key={idx}
                            className={`rounded-xl px-4 py-3 text-sm ${
                              msg.sender === "user"
                                ? "bg-bg-elevated border border-border ml-8"
                                : "bg-brand/10 border border-brand/20 mr-8"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-text-muted">
                                {msg.sender === "user" ? "You" : "Support"}
                              </span>
                              <span className="text-xs text-text-muted">
                                {new Date(msg.timestamp).toLocaleDateString(
                                  "en-US",
                                  {
                                    month: "short",
                                    day: "numeric",
                                    hour: "numeric",
                                    minute: "2-digit",
                                  },
                                )}
                              </span>
                            </div>
                            <p className="text-text-secondary">{msg.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Reply form */}
                      {ticket.status !== "CLOSED" && (
                        <div className="flex gap-3 pt-2">
                          <input
                            type="text"
                            value={
                              expandedTicket === ticket.id ? replyText : ""
                            }
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type your reply..."
                            className="flex-1 bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none transition-colors"
                            onKeyDown={(e) => {
                              if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleReply(ticket.id);
                              }
                            }}
                          />
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleReply(ticket.id)}
                          >
                            Reply
                          </Button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
