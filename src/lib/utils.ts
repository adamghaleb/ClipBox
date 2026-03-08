import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatNumber(num: number | bigint): string {
  const n = typeof num === "bigint" ? Number(num) : num;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

export function formatViews(viewCount: number | bigint): string {
  const n = typeof viewCount === "bigint" ? Number(viewCount) : viewCount;
  if (n < 1_000) return n.toString();
  if (n < 10_000) return `${Math.round(n / 10) * 10}`;
  if (n < 100_000) return `${Math.round(n / 100) * 100}`;
  return `${Math.round(n / 1_000) * 1_000}`;
}

export function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));

  if (diffMinutes < 1) return "just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 30) return `${diffDays}d ago`;
  return `${Math.floor(diffDays / 30)}mo ago`;
}

export function formatCountdown(endDate: Date): string {
  const now = new Date();
  const diffMs = endDate.getTime() - now.getTime();
  if (diffMs <= 0) return "Ended";
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(
    (diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
  );
  if (diffDays > 0) return `${diffDays}d left`;
  return `${diffHours}h left`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export function calculatePlatformFee(deposit: number): {
  fee: number;
  creatorBudget: number;
} {
  const fee = deposit * 0.2;
  return { fee, creatorBudget: deposit - fee };
}

export function calculateEarnings(views: number, cpmRate: number): number {
  return (views / 1000) * cpmRate;
}

export function getApprovalLabel(rate: number, totalSubmissions: number) {
  if (totalSubmissions < 5) return { label: "Building", color: "gray" };
  if (rate >= 90) return { label: "Excellent", color: "green" };
  if (rate >= 80) return { label: "Great", color: "green" };
  if (rate >= 65) return { label: "Good", color: "blue" };
  if (rate >= 40) return { label: "Fair", color: "amber" };
  return { label: "New", color: "gray" };
}

export function getCampaignTypeBadge(type: string) {
  const map: Record<string, { label: string; color: string }> = {
    GAMEPLAY: { label: "Gameplay", color: "green" },
    EXISTING_CONTENT: { label: "Existing Content", color: "blue" },
    SCRIPTED_VOICEOVER: { label: "Voiceover", color: "purple" },
    LIGHT_INTEGRATION: { label: "Brand Integration", color: "amber" },
  };
  return map[type] || { label: type, color: "gray" };
}

export function getCampaignGoalLabel(goal: string) {
  const map: Record<string, string> = {
    UGC_PLAYER_ACQUISITION: "Player Acquisition",
    PC_PLAYER_ACQUISITION: "Player Acquisition",
    YOUTUBE_VIEWS: "YouTube Views",
    BRAND_AWARENESS: "Brand Awareness",
    EVENT_LAUNCH_HYPE: "Event / Launch",
  };
  return map[goal] || goal;
}

export function getStatusBadge(status: string) {
  const map: Record<string, { label: string; color: string }> = {
    ACTIVE: { label: "Active", color: "green" },
    ENDING_SOON: { label: "Ending Soon", color: "amber" },
    ENDED: { label: "Ended", color: "gray" },
    DRAFT: { label: "Draft", color: "gray" },
    PAUSED: { label: "Paused", color: "amber" },
    PENDING_DEPOSIT: { label: "Pending Deposit", color: "amber" },
  };
  return map[status] || { label: status, color: "gray" };
}

export async function fetchWithRetry(
  url: string,
  options?: RequestInit,
  retries = 3,
  baseDelay = 1000,
): Promise<Response> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, options);
      if (res.status >= 500 && i < retries - 1) {
        const delay = baseDelay * Math.pow(2, i) + Math.random() * 500;
        await new Promise((r) => setTimeout(r, delay));
        continue;
      }
      return res;
    } catch (err) {
      if (i === retries - 1) throw err;
      const delay = baseDelay * Math.pow(2, i) + Math.random() * 500;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw new Error("Unreachable");
}
