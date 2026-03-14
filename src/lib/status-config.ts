// ─── Status & Badge Configuration ────────────────────────────────────────────
// Centralized maps for all status/type/goal badge labels and colors.
// Keys match the Prisma enum values (UPPERCASE) used throughout the database.
// ─────────────────────────────────────────────────────────────────────────────

type BadgeInfo = { label: string; color: string };

// ─── Campaign Status ─────────────────────────────────────────────────────────

export const CAMPAIGN_STATUS: Record<string, BadgeInfo> = {
  DRAFT: { label: "Draft", color: "gray" },
  PENDING_DEPOSIT: { label: "Pending Deposit", color: "amber" },
  ACTIVE: { label: "Active", color: "green" },
  ENDING_SOON: { label: "Ending Soon", color: "amber" },
  ENDED: { label: "Ended", color: "gray" },
  PAUSED: { label: "Paused", color: "amber" },
};

// ─── Campaign Type ───────────────────────────────────────────────────────────

export const CAMPAIGN_TYPE: Record<string, BadgeInfo> = {
  GAMEPLAY: { label: "Gameplay", color: "green" },
  EXISTING_CONTENT: { label: "Existing Content", color: "blue" },
  SCRIPTED_VOICEOVER: { label: "Voiceover", color: "purple" },
  LIGHT_INTEGRATION: { label: "Brand Integration", color: "amber" },
};

// ─── Campaign Goal ───────────────────────────────────────────────────────────

export const CAMPAIGN_GOAL: Record<string, string> = {
  UGC_PLAYER_ACQUISITION: "Player Acquisition",
  PC_PLAYER_ACQUISITION: "Player Acquisition",
  YOUTUBE_VIEWS: "YouTube Views",
  BRAND_AWARENESS: "Brand Awareness",
  EVENT_LAUNCH_HYPE: "Event / Launch",
};

// ─── Submission Status ───────────────────────────────────────────────────────

export const SUBMISSION_STATUS: Record<string, BadgeInfo> = {
  PENDING_REVIEW: { label: "Pending Review", color: "amber" },
  PENDING: { label: "Pending", color: "amber" },
  ADMIN_APPROVED: { label: "Brand Review", color: "blue" },
  APPROVED: { label: "Approved", color: "green" },
  REJECTED: { label: "Rejected", color: "red" },
  FLAGGED: { label: "Flagged", color: "red" },
};

// ─── Deposit Status ──────────────────────────────────────────────────────────

export const DEPOSIT_STATUS: Record<string, BadgeInfo> = {
  PENDING: { label: "Pending", color: "amber" },
  COMPLETED: { label: "Completed", color: "green" },
  FAILED: { label: "Failed", color: "red" },
  REFUNDED: { label: "Refunded", color: "gray" },
};

// ─── Payout Status ───────────────────────────────────────────────────────────

export const PAYOUT_STATUS: Record<string, BadgeInfo> = {
  PENDING: { label: "Pending", color: "amber" },
  PROCESSING: { label: "Processing", color: "blue" },
  COMPLETED: { label: "Completed", color: "green" },
  FAILED: { label: "Failed", color: "red" },
};

// ─── Ticket Status ───────────────────────────────────────────────────────────

export const TICKET_STATUS: Record<string, BadgeInfo> = {
  OPEN: { label: "Open", color: "blue" },
  IN_PROGRESS: { label: "In Progress", color: "amber" },
  RESOLVED: { label: "Resolved", color: "green" },
  CLOSED: { label: "Closed", color: "gray" },
};

// ─── Badge Helper Functions ──────────────────────────────────────────────────

const DEFAULT_BADGE: BadgeInfo = { label: "Unknown", color: "gray" };

export function getStatusBadge(status: string): BadgeInfo {
  return CAMPAIGN_STATUS[status] ?? { label: status, color: "gray" };
}

export function getCampaignTypeBadge(type: string): BadgeInfo {
  return CAMPAIGN_TYPE[type] ?? { label: type, color: "gray" };
}

export function getCampaignGoalLabel(goal: string): string {
  return CAMPAIGN_GOAL[goal] ?? goal;
}

export function getSubmissionStatusBadge(status: string): BadgeInfo {
  return SUBMISSION_STATUS[status] ?? { label: status, color: "gray" };
}

export function getDepositStatusBadge(status: string): BadgeInfo {
  return DEPOSIT_STATUS[status] ?? DEFAULT_BADGE;
}

export function getPayoutStatusBadge(status: string): BadgeInfo {
  return PAYOUT_STATUS[status] ?? DEFAULT_BADGE;
}

export function getTicketStatusBadge(status: string): BadgeInfo {
  return TICKET_STATUS[status] ?? DEFAULT_BADGE;
}

export function getApprovalLabel(
  rate: number,
  totalSubmissions: number,
): { label: string; color: string } {
  if (totalSubmissions < 5) return { label: "Building", color: "gray" };
  if (rate >= 90) return { label: "Excellent", color: "green" };
  if (rate >= 80) return { label: "Great", color: "green" };
  if (rate >= 65) return { label: "Good", color: "blue" };
  if (rate >= 40) return { label: "Fair", color: "amber" };
  return { label: "New", color: "gray" };
}
