"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus, ExternalLink } from "lucide-react";

type CrmEntry = {
  id: string;
  brandName: string;
  contactName: string;
  contactEmail: string;
  brief: string;
  status: "new" | "in_progress" | "launched" | "closed";
  campaignId?: string;
  createdAt: string;
};

const mockCrm: CrmEntry[] = [
  {
    id: "crm_1",
    brandName: "Epic Games",
    contactName: "Sarah Chen",
    contactEmail: "sarah@epic.com",
    brief:
      "Fortnite Chapter 6 launch campaign — need 500+ clippers, $100K budget, 2-week window",
    status: "in_progress",
    createdAt: "2026-03-05",
  },
  {
    id: "crm_2",
    brandName: "Hypixel Studios",
    contactName: "Mike Torres",
    contactEmail: "mike@hypixel.net",
    brief:
      "Hytale closed beta campaign — scripted voiceover creators, $25K budget",
    status: "new",
    createdAt: "2026-03-07",
  },
  {
    id: "crm_3",
    brandName: "MrBeast",
    contactName: "Reed Duchscher",
    contactEmail: "reed@nightmedia.co",
    brief:
      "Beast Games Season 2 clip campaign — $50K deposited, launched Feb 15",
    status: "launched",
    campaignId: "camp_1",
    createdAt: "2026-02-10",
  },
  {
    id: "crm_4",
    brandName: "G Fuel",
    contactName: "Alex Johnson",
    contactEmail: "alex@gfuel.com",
    brief:
      "Light integration campaign for gaming creators — product placement, $15K budget",
    status: "closed",
    createdAt: "2026-01-20",
  },
];

const statusConfig: Record<
  CrmEntry["status"],
  { label: string; variant: "blue" | "amber" | "green" | "gray" }
> = {
  new: { label: "New", variant: "blue" },
  in_progress: { label: "In Progress", variant: "amber" },
  launched: { label: "Launched", variant: "green" },
  closed: { label: "Closed", variant: "gray" },
};

export default function AdminCrmPage() {
  const [showForm, setShowForm] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Campaign Intake CRM</h1>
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
            />
            <input
              className="bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
              placeholder="Contact Name"
            />
          </div>
          <input
            className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
            placeholder="Contact Email"
            type="email"
          />
          <textarea
            className="w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none min-h-[80px] resize-y"
            placeholder="Brief summary of the campaign request..."
          />
          <div className="flex gap-2">
            <Button size="sm">Save Request</Button>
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
        {mockCrm.map((entry) => {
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
                {entry.campaignId && (
                  <Button variant="ghost" size="sm">
                    <ExternalLink className="w-3.5 h-3.5" /> View Campaign
                  </Button>
                )}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
