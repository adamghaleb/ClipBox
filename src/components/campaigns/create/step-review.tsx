import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { type CampaignForm } from "./form-config";

function SummaryField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-text-muted">{label}</div>
      <div className="text-sm font-medium capitalize">{value}</div>
    </div>
  );
}

export function StepReview({ form }: { form: CampaignForm }) {
  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold">Campaign Summary</h3>
      <div className="grid grid-cols-2 gap-4">
        <SummaryField label="Name" value={form.name || "\u2014"} />
        <SummaryField label="Type" value={form.type.replace(/_/g, " ")} />
        <SummaryField label="Goal" value={form.goal.replace(/_/g, " ")} />
        <SummaryField label="Owner" value={form.ownerName || "\u2014"} />
        <SummaryField
          label="Platforms"
          value={form.platforms.join(", ") || "\u2014"}
        />
        <SummaryField label="Language" value={form.language} />
        <SummaryField label="Start" value={form.startDate || "\u2014"} />
        <SummaryField label="End" value={form.endDate || "\u2014"} />
      </div>
      {form.totalDeposit && (
        <div className="p-4 bg-bg-elevated rounded-xl space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Total Deposit</span>
            <span className="font-medium">
              ${Number(form.totalDeposit).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">Platform Fee (20%)</span>
            <span className="text-status-amber">
              ${(Number(form.totalDeposit) * 0.2).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm font-medium">
            <span className="text-text-secondary">Creator Budget</span>
            <span className="text-status-green">
              ${(Number(form.totalDeposit) * 0.8).toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">CPM Rate</span>
            <span>${form.cpmRate}/1K views</span>
          </div>
        </div>
      )}
      <div className="flex gap-3">
        <Button variant="outline" className="flex-1">
          <Eye className="w-4 h-4" /> Preview
        </Button>
        <Button className="flex-1">Publish Campaign</Button>
      </div>
    </div>
  );
}
