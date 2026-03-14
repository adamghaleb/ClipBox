"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { BadgeVariant, StatusType } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SupportCategory } from "@/types";

const supportCategories: { value: SupportCategory; label: string }[] = [
  { value: "submission_rejected", label: "Submission Rejected" },
  { value: "views_not_updating", label: "Views Not Updating" },
  { value: "payout_issue", label: "Payout Issue" },
  { value: "account_verification", label: "Account Verification" },
  { value: "viewbot_flag", label: "Viewbot Flag Dispute" },
  { value: "campaign_question", label: "Campaign Question" },
  { value: "technical_bug", label: "Technical Bug" },
  { value: "feature_request", label: "Feature Request" },
  { value: "other", label: "Other" },
];

type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

type SupportTicket = {
  id: string;
  category: string;
  subject: string;
  message: string;
  status: TicketStatus;
  createdAt: string;
  lastUpdate: string;
};

const mockTickets: SupportTicket[] = [
  {
    id: "ticket_1",
    category: "Submission Rejected",
    subject: "My HypeLands clip was rejected incorrectly",
    message:
      "I included all the required hashtags and the server IP in my caption. The video is 45 seconds and shows actual HypeLands gameplay. I think it was rejected in error.",
    status: "in_progress",
    createdAt: "2026-03-06T10:00:00Z",
    lastUpdate: "2026-03-07T14:30:00Z",
  },
  {
    id: "ticket_2",
    category: "Views Not Updating",
    subject: "TikTok views stuck at 12K for 3 days",
    message:
      "My Beast Games clip has been at 12,400 views in the dashboard for 3 days but TikTok shows 89K. Can you update the view count?",
    status: "open",
    createdAt: "2026-03-07T16:00:00Z",
    lastUpdate: "2026-03-07T16:00:00Z",
  },
];

const statusBadgeMap: Record<
  TicketStatus,
  { label: string; variant: BadgeVariant; status: StatusType }
> = {
  open: { label: "Open", variant: "blue", status: "active" },
  in_progress: { label: "In Progress", variant: "amber", status: "pending" },
  resolved: { label: "Resolved", variant: "green", status: "approved" },
  closed: { label: "Closed", variant: "gray", status: "ended" },
};

export default function SupportPage() {
  const [category, setCategory] = useState<SupportCategory | "">("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [fileName, setFileName] = useState("");
  const [tickets, setTickets] = useState(mockTickets);
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!category || !subject || !message) return;

    const newTicket: SupportTicket = {
      id: `ticket_${Date.now()}`,
      category:
        supportCategories.find((c) => c.value === category)?.label ?? category,
      subject,
      message,
      status: "open",
      createdAt: new Date().toISOString(),
      lastUpdate: new Date().toISOString(),
    };

    setTickets((prev) => [newTicket, ...prev]);
    setCategory("");
    setSubject("");
    setMessage("");
    setFileName("");
    setSubmitted(true);

    // Reset success message after a few seconds
    setTimeout(() => setSubmitted(false), 4000);
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">Support</h1>
        <p className="mt-1 text-sm text-text-muted">
          Need help? Submit a ticket and we will get back to you within 24
          hours.
        </p>
      </div>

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
              onChange={(e) =>
                setCategory(e.target.value as SupportCategory | "")
              }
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

          {/* Submit */}
          <Button type="submit" size="lg">
            Submit Ticket
          </Button>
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
              return (
                <div
                  key={ticket.id}
                  className="px-5 py-4 transition-colors hover:bg-bg-elevated/50"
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
                          Updated{" "}
                          {new Date(ticket.lastUpdate).toLocaleDateString(
                            "en-US",
                            {
                              month: "short",
                              day: "numeric",
                            },
                          )}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary line-clamp-2">
                        {ticket.message}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
