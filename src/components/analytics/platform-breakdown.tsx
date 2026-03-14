import type { SocialPlatform } from "@/lib/supabase/db";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber, formatCurrency } from "@/lib/utils";

type PlatformData = {
  platform: SocialPlatform;
  views: number;
  earnings: number;
};

export function PlatformBreakdown({ data }: { data: PlatformData[] }) {
  const maxViews = Math.max(...data.map((d) => d.views), 1);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-sm text-text-muted">No platform data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((item) => {
        const barWidth = Math.max((item.views / maxViews) * 100, 2);
        return (
          <div key={item.platform} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PlatformIcon platform={item.platform} showLabel />
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-text-secondary">
                  {formatNumber(item.views)} views
                </span>
                <span className="text-status-green font-medium min-w-[72px] text-right">
                  {formatCurrency(item.earnings)}
                </span>
              </div>
            </div>
            <div className="h-2 w-full rounded-full bg-bg-elevated overflow-hidden">
              <div
                className="h-full rounded-full bg-brand transition-all duration-500"
                style={{ width: `${barWidth}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
