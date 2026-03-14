"use client";

import { mockCampaigns } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatCurrency, formatNumber } from "@/lib/utils";
import { getStatusBadge } from "@/lib/status-config";
import { Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function AdminCampaignsPage() {
  const [search, setSearch] = useState("");
  const filtered = mockCampaigns.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.ownerName.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">All Campaigns</h1>
        <Link href="/admin/campaigns/create">
          <Button>
            <Plus className="w-4 h-4" /> Create Campaign
          </Button>
        </Link>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
        <input
          className="w-full bg-bg-elevated border border-border rounded-xl pl-10 pr-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none"
          placeholder="Search campaigns or owners..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-text-muted font-medium">
                  Campaign
                </th>
                <th className="text-left px-4 py-3 text-text-muted font-medium">
                  Owner
                </th>
                <th className="text-left px-4 py-3 text-text-muted font-medium">
                  Status
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Deposited
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Paid Out
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Views
                </th>
                <th className="text-right px-4 py-3 text-text-muted font-medium">
                  Creators
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const status = getStatusBadge(c.status);
                return (
                  <tr
                    key={c.id}
                    className="border-b border-border hover:bg-bg-elevated/50 transition-colors"
                  >
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3 text-text-secondary">
                      {c.ownerName}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={status.color as "green" | "amber" | "gray"}
                      >
                        {status.label}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(c.totalDeposited)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatCurrency(c.totalPaidOut)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {formatNumber(c.totalViews)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {c.totalCreators.toLocaleString()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
