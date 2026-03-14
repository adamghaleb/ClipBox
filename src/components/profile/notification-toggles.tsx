import { Card } from "@/components/ui/card";
import { ToggleRow } from "@/components/ui/toggle-row";

export interface NotificationTogglesProps {
  profilePublic: boolean;
  showEarnings: boolean;
  onToggle: (field: "profilePublic" | "showEarnings") => void;
}

export function NotificationToggles({
  profilePublic,
  showEarnings,
  onToggle,
}: NotificationTogglesProps) {
  return (
    <Card className="p-5">
      <h2 className="mb-4 text-lg font-semibold text-text-primary">
        Privacy Settings
      </h2>
      <div className="space-y-4">
        <ToggleRow
          label="Profile Visibility"
          description="Allow other creators to see your profile"
          enabled={profilePublic}
          onToggle={() => onToggle("profilePublic")}
        />
        <ToggleRow
          label="Earnings Visibility"
          description="Show your earnings on your public profile"
          enabled={showEarnings}
          onToggle={() => onToggle("showEarnings")}
        />
      </div>
    </Card>
  );
}
