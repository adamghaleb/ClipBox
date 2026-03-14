// ─── Platform & Fee Constants ───────────────────────────────────────────────

/** Percentage of total deposit taken as platform fee (0.2 = 20%) */
export const PLATFORM_FEE_PERCENT = 0.2;

/** Percentage of total deposit allocated to creator budget (0.8 = 80%) */
export const CREATOR_BUDGET_PERCENT = 0.8;

// ─── External URLs ──────────────────────────────────────────────────────────

export const DISCORD_URL = "https://discord.gg/clipbox";

// ─── Brand Colors ───────────────────────────────────────────────────────────

/** Stripe brand purple */
export const STRIPE_COLOR = "#635BFF";

/** Discord brand blue */
export const DISCORD_COLOR = "#5865F2";

// ─── Approval Rate Thresholds ───────────────────────────────────────────────
// Used across owner, moderation, analytics, and dashboard pages with varying
// cut-offs. These capture the most common thresholds found in the codebase.

export const APPROVAL_RATE_THRESHOLDS = {
  /** Owner page & moderation page: green badge */
  excellent: 85,
  /** Owner page: amber text */
  good: 70,
  /** Moderation page: blue badge */
  moderate: 65,
} as const;

// ─── Toast Defaults ─────────────────────────────────────────────────────────

/** Maximum number of toasts visible at once (oldest trimmed first) */
export const MAX_TOASTS = 5;

/** How long a toast stays visible before auto-dismiss (ms) */
export const TOAST_DURATION_MS = 4000;

// ─── Misc ───────────────────────────────────────────────────────────────────

/** Default window (days) for how old a submitted video can be */
export const VIDEO_AGE_WINDOW_DAYS = 14;
