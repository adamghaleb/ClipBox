import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  PublicProfileCard,
  type PublicProfileData,
} from "@/components/profile/public-profile-card";
import {
  ClipsPortfolio,
  type PortfolioClip,
} from "@/components/profile/clips-portfolio";
import type { SocialPlatform } from "@/types";

// ── Data fetching ────────────────────────────────────────────

async function getCreatorProfile(username: string) {
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "username, avatar_url, verified_platforms, social_links, approval_rate, total_submissions, approved_submissions, lifetime_earnings, profile_public, show_earnings, join_date",
    )
    .eq("username", username)
    .eq("status", "active")
    .single();

  if (error || !profile) return null;

  // Respect privacy: profile must be public
  if (!profile.profile_public) return null;

  return profile;
}

async function getApprovedClips(username: string): Promise<PortfolioClip[]> {
  const supabase = await createClient();

  const { data: clips } = await supabase
    .from("submissions")
    .select("id, video_url, platform, views, submitted_at, campaign_name")
    .eq("username", username)
    .eq("status", "APPROVED")
    .order("views", { ascending: false })
    .limit(12);

  if (!clips) return [];

  return clips.map((clip) => ({
    id: clip.id as string,
    videoUrl: clip.video_url as string,
    platform: clip.platform as SocialPlatform,
    views: Number(clip.views) || 0,
    submittedAt: clip.submitted_at as string,
    campaignName: clip.campaign_name as string,
  }));
}

// ── Metadata ─────────────────────────────────────────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ username: string }>;
}): Promise<Metadata> {
  const { username } = await params;
  const profile = await getCreatorProfile(username);

  if (!profile) {
    return {
      title: "Creator Not Found | ClipBox",
      description: "This creator profile is not available.",
    };
  }

  const description = `${profile.username} has ${profile.total_submissions} submissions with a ${profile.approval_rate}% approval rate on ClipBox.`;

  return {
    title: `${profile.username} | ClipBox Creator`,
    description,
    openGraph: {
      title: `${profile.username} — ClipBox Creator Profile`,
      description,
      type: "profile",
    },
    twitter: {
      card: "summary",
      title: `${profile.username} | ClipBox Creator`,
      description,
    },
  };
}

// ── Page component ───────────────────────────────────────────

export default async function CreatorProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const profile = await getCreatorProfile(username);

  if (!profile) {
    notFound();
  }

  // Compute total views from submissions
  const clips = await getApprovedClips(username);
  const totalViews = clips.reduce((sum, clip) => sum + clip.views, 0);

  const profileData: PublicProfileData = {
    username: profile.username as string,
    avatarUrl: (profile.avatar_url as string) || undefined,
    verifiedPlatforms: (profile.verified_platforms as SocialPlatform[]) || [],
    socialLinks:
      (profile.social_links as Partial<Record<SocialPlatform, string>>) || {},
    approvalRate: Number(profile.approval_rate) || 0,
    totalSubmissions: (profile.total_submissions as number) || 0,
    approvedSubmissions: (profile.approved_submissions as number) || 0,
    lifetimeViews: totalViews,
    showEarnings: profile.show_earnings as boolean,
    lifetimeEarnings: Number(profile.lifetime_earnings) || 0,
    joinDate: profile.join_date
      ? new Date(profile.join_date as string).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0],
  };

  return (
    <div className="pt-32 pb-20 sm:pt-40 sm:pb-28">
      <div className="mx-auto max-w-4xl space-y-8 px-6">
        <PublicProfileCard profile={profileData} />
        <ClipsPortfolio clips={clips} />
      </div>
    </div>
  );
}
