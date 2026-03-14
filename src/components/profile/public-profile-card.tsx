import { Badge } from "@/components/ui/badge";
import { PlatformIcon } from "@/components/ui/platform-icon";
import { formatNumber } from "@/lib/utils";
import type { SocialPlatform } from "@/types";
import { User as UserIcon, Calendar, CheckCircle, Shield } from "lucide-react";

type RankInfo = {
  label: string;
  variant: "green" | "amber" | "blue" | "purple" | "gray";
};

function getRank(approvalRate: number, totalSubmissions: number): RankInfo {
  if (totalSubmissions >= 50 && approvalRate >= 95) {
    return { label: "Elite", variant: "purple" };
  }
  if (totalSubmissions >= 25 && approvalRate >= 85) {
    return { label: "Pro", variant: "blue" };
  }
  if (totalSubmissions >= 10 && approvalRate >= 70) {
    return { label: "Rising", variant: "green" };
  }
  if (totalSubmissions >= 1) {
    return { label: "Rookie", variant: "amber" };
  }
  return { label: "New", variant: "gray" };
}

export type PublicProfileData = {
  username: string;
  avatarUrl?: string;
  verifiedPlatforms: SocialPlatform[];
  socialLinks: Partial<Record<SocialPlatform, string>>;
  approvalRate: number;
  totalSubmissions: number;
  approvedSubmissions: number;
  lifetimeViews: number;
  showEarnings: boolean;
  lifetimeEarnings: number;
  joinDate: string;
};

export function PublicProfileCard({ profile }: { profile: PublicProfileData }) {
  const rank = getRank(profile.approvalRate, profile.totalSubmissions);
  const joinDateFormatted = new Date(profile.joinDate).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" },
  );

  return (
    <div className="glass-card shimmer-card gradient-border rounded-2xl p-6 sm:p-8">
      {/* Avatar + Username */}
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand/10">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.username}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <UserIcon className="h-8 w-8 text-brand" strokeWidth={1.5} />
          )}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold text-text-primary truncate">
              {profile.username}
            </h1>
            {profile.verifiedPlatforms.length > 0 && (
              <CheckCircle
                className="h-5 w-5 shrink-0 text-brand"
                strokeWidth={2}
              />
            )}
          </div>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant={rank.variant}>
              <Shield className="h-3 w-3" strokeWidth={2} />
              {rank.label}
            </Badge>
          </div>
        </div>
      </div>

      {/* Join date */}
      <div className="mt-4 flex items-center gap-1.5 text-sm text-text-muted">
        <Calendar className="h-4 w-4" strokeWidth={1.5} />
        <span>Joined {joinDateFormatted}</span>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatItem label="Submissions" value={profile.totalSubmissions} />
        <StatItem label="Approved" value={profile.approvedSubmissions} />
        <StatItem label="Approval Rate" value={`${profile.approvalRate}%`} />
        <StatItem
          label="Total Views"
          value={formatNumber(profile.lifetimeViews)}
        />
      </div>

      {/* Verified Platforms */}
      {profile.verifiedPlatforms.length > 0 && (
        <div className="mt-6">
          <p className="mb-2 text-xs font-medium uppercase tracking-wider text-text-muted">
            Verified Platforms
          </p>
          <div className="flex flex-wrap gap-3">
            {profile.verifiedPlatforms.map((platform) => (
              <a
                key={platform}
                href={profile.socialLinks[platform] || "#"}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-border bg-bg-elevated px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:border-brand/30 hover:text-brand"
              >
                <PlatformIcon platform={platform} />
                {platform === "TIKTOK"
                  ? "TikTok"
                  : platform === "YOUTUBE"
                    ? "YouTube"
                    : platform === "INSTAGRAM"
                      ? "Instagram"
                      : "Facebook"}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatItem({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-bg-elevated p-3 text-center">
      <p className="text-lg font-bold text-text-primary">{value}</p>
      <p className="text-xs text-text-muted">{label}</p>
    </div>
  );
}
