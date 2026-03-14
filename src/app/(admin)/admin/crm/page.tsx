"use client";

import { useState } from "react";
import { useDB } from "@/lib/supabase/db";
import type { CrmEntry } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, ExternalLink } from "lucide-react";

const statusConfig: Record<
  CrmEntry["status"],
  { label: string; variant: "blue" | "amber" | "green" | "gray" }
> = {
  new: { label: "New", variant: "blue" },
  in_progress: { label: "In Progress", variant: "amber" },
  launched: { label: "Launched", variant: "green" },
  closed: { label: "Closed", variant: "gray" },
};

const statusOptions: CrmEntry["status"][] = [
  "new",
  "in_progress",
  "launched",
  "closed",
];

export default function AdminCrmPage() {
  const crmEntries = useDB((s) => s.crmEntries);
  const createCrmEntry = useDB((s) => s.createCrmEntry);
  const updateCrmStatus = useDB((s) => s.updateCrmStatus);

  const [showForm, setShowForm] = useState(false);
  const [brandName, setBrandName] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [brief, setBrief] = useState("");

  function handleSave() {
    if (!brandName || !contactName || !contactEmail || !brief) return;
    createCrmEntry({
      brandName,
      contactName,
      contactEmail,
      brief,
      status: "new",
    });
    setBrandName("");
    setContactName("");
    setContactEmail("");
    setBrief("");
    setShowForm(false);
  }

  function handleStatusChange(id: string, newStatus: CrmEntry["status"]) {
    updateCrmStatus(id, newStatus);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Campaign Intake CRM
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Track inbound campaign requests from brand partners
          </p>
        </div>
        <Button onClick={() => setShowForm(!showForm)}>
          <Plus className="w-4 h-4" /> New Request
        </Button>
      </div>

      {showForm && (
        <Card className="p-5 mb-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <input
              className="bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
              placeholder="Brand Name"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
            />
            <input
              className="bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
              placeholder="Contact Name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
            />
          </div>
          <input
            className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
            placeholder="Contact Email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
          />
          <textarea
            className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none min-h-[80px] resize-y"
            placeholder="Brief summary of the campaign request..."
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={handleSave}
              disabled={!brandName || !contactName || !contactEmail || !brief}
            >
              Save Request
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-3">
        {crmEntries.map((entry) => {
          const status = statusConfig[entry.status];
          return (
            <Card key={entry.id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-semibold">{entry.brandName}</h3>
                    <Badge variant={status.variant}>{status.label}</Badge>
                  </div>
                  <p className="text-sm text-text-secondary mb-2">
                    {entry.brief}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-text-muted">
                    <span>{entry.contactName}</span>
                    <span>{entry.contactEmail}</span>
                    <span>Added {entry.createdAt}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-4">
                  <select
                    value={entry.status}
                    onChange={(e) =>
                      handleStatusChange(
                        entry.id,
                        e.target.value as CrmEntry["status"],
                      )
                    }
                    className="bg-bg-elevated border border-border rounded-lg px-3 py-1.5 text-xs text-text-primary focus:border-brand focus:outline-none transition-colors appearance-none cursor-pointer"
                  >
                    {statusOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {statusConfig[opt].label}
                      </option>
                    ))}
                  </select>
                  {entry.campaignId && (
                    <Button variant="ghost" size="sm">
                      <ExternalLink className="w-3.5 h-3.5" /> View Campaign
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
