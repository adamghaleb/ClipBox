import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";

export interface CampaignHistoryItem {
  id: string;
  name: string;
  status: string;
  submissions: number;
  approved: number;
  totalEarned: number;
}

export interface CampaignHistoryTableProps {
  history: CampaignHistoryItem[];
}

function getStatusVariant(status: string): "green" | "amber" | "gray" {
  if (status === "Active") return "green";
  if (status === "Ending Soon") return "amber";
  return "gray";
}

export function CampaignHistoryTable({ history }: CampaignHistoryTableProps) {
  return (
    <Card>
      <div className="px-5 pt-5 pb-3">
        <h2 className="text-lg font-semibold text-text-primary">
          Campaign History
        </h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                Campaign
              </th>
              <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                Status
              </th>
              <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                Submissions
              </th>
              <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                Approved
              </th>
              <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                Earned
              </th>
            </tr>
          </thead>
          <tbody>
            {history.map((ch) => (
              <tr
                key={ch.id}
                className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
              >
                <td className="px-5 py-3 font-medium text-text-primary">
                  {ch.name}
                </td>
                <td className="whitespace-nowrap px-5 py-3">
                  <Badge variant={getStatusVariant(ch.status)}>
                    {ch.status}
                  </Badge>
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-right text-text-secondary">
                  {ch.submissions}
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-right text-status-green">
                  {ch.approved}
                </td>
                <td className="whitespace-nowrap px-5 py-3 text-right text-status-green">
                  {formatCurrency(ch.totalEarned)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
