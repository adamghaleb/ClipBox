import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

// ─── Campaign Not Found ─────────────────────────────────────────────────────

interface CampaignNotFoundProps {
  onBrowse: () => void;
}

export function CampaignNotFound({ onBrowse }: CampaignNotFoundProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 py-20">
      <h1 className="mb-2 text-xl font-bold text-text-primary">
        Campaign not found
      </h1>
      <p className="mb-6 text-sm text-text-secondary">
        The campaign you're looking for doesn't exist or has been removed.
      </p>
      <Button variant="outline" onClick={onBrowse}>
        Browse Campaigns
      </Button>
    </div>
  );
}

// ─── Not Joined ─────────────────────────────────────────────────────────────

interface NotJoinedProps {
  campaignName: string;
  onViewCampaign: () => void;
}

export function NotJoined({ campaignName, onViewCampaign }: NotJoinedProps) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center px-4 py-20">
      <AlertTriangle className="mb-4 h-12 w-12 text-status-amber" />
      <h1 className="mb-2 text-xl font-bold text-text-primary">
        Join this campaign first
      </h1>
      <p className="mb-6 text-center text-sm text-text-secondary">
        You need to join "{campaignName}" before you can submit videos.
      </p>
      <Button onClick={onViewCampaign}>View Campaign</Button>
    </div>
  );
}
