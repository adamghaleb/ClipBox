/**
 * Referral system utilities.
 *
 * Referral codes are 8-character alphanumeric strings (uppercase + digits).
 * Bonuses:
 *   - Referrer gets $5 when their referee's first submission is approved
 *   - Referee gets $2 credited at signup
 */

// ─── Constants ────────────────────────────────────────────

/** Bonus credited to the referrer when their referee gets first approval */
export const REFERRAL_BONUS = 5;

/** Bonus credited to the referee at signup */
export const REFEREE_BONUS = 2;

/** Length of generated referral codes */
const CODE_LENGTH = 8;

/** Characters used in referral codes (no ambiguous chars like 0/O, 1/I/L) */
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

// ─── Code Generation ──────────────────────────────────────

/**
 * Generate a unique 8-character referral code.
 * Uses crypto.getRandomValues for strong randomness.
 */
export function generateReferralCode(): string {
  const array = new Uint8Array(CODE_LENGTH);

  // Use crypto.getRandomValues when available (browser + Node 18+),
  // fall back to Math.random for test environments
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    globalThis.crypto.getRandomValues(array);
  } else {
    for (let i = 0; i < CODE_LENGTH; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }

  let code = "";
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_CHARS[array[i] % CODE_CHARS.length];
  }

  return code;
}

// ─── Validation ───────────────────────────────────────────

/** Validate that a string looks like a valid referral code */
export function isValidReferralCode(code: string): boolean {
  if (code.length !== CODE_LENGTH) return false;
  return /^[A-Z0-9]+$/.test(code);
}

/** Build the full referral share URL */
export function getReferralUrl(code: string): string {
  return `https://clipbox.gg/register?ref=${code}`;
}
