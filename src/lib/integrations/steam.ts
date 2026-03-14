/**
 * Steam integration — OpenID 2.0 authentication and Web API profile fetching.
 *
 * Steam uses OpenID 2.0 (not OAuth2), so the flow is:
 * 1. Redirect user to Steam's OpenID endpoint
 * 2. Steam redirects back with signed params
 * 3. We verify the signature against Steam's server
 * 4. Extract the Steam ID from the claimed_id
 */

import { withRetry } from "@/lib/retry";
import { logError } from "@/lib/logger";

// ─── Types ────────────────────────────────────────────────

export type SteamProfile = {
  displayName: string;
  avatarUrl: string;
  gameCount: number;
  hoursPlayed: number;
};

// ─── Constants ────────────────────────────────────────────

const STEAM_OPENID_URL = "https://steamcommunity.com/openid/login";
const STEAM_API_BASE = "https://api.steampowered.com";

// ─── Auth URL Generation ──────────────────────────────────

/**
 * Generate a Steam OpenID authentication URL.
 * Redirects the user to Steam to log in and authorize.
 */
export function getSteamAuthUrl(returnUrl: string): string {
  const params = new URLSearchParams({
    "openid.ns": "http://specs.openid.net/auth/2.0",
    "openid.mode": "checkid_setup",
    "openid.return_to": returnUrl,
    "openid.realm": new URL(returnUrl).origin,
    "openid.identity": "http://specs.openid.net/auth/2.0/identifier_select",
    "openid.claimed_id": "http://specs.openid.net/auth/2.0/identifier_select",
  });

  return `${STEAM_OPENID_URL}?${params.toString()}`;
}

// ─── Callback Validation ──────────────────────────────────

/**
 * Validate a Steam OpenID callback by verifying the signature with Steam.
 * Returns the Steam ID (64-bit) on success, or null on failure.
 */
export async function validateSteamCallback(
  params: URLSearchParams,
): Promise<string | null> {
  try {
    // Verify that openid.mode is id_res (successful auth)
    if (params.get("openid.mode") !== "id_res") {
      return null;
    }

    // Build verification request — change mode to check_authentication
    const verifyParams = new URLSearchParams();
    for (const [key, value] of params.entries()) {
      verifyParams.set(key, value);
    }
    verifyParams.set("openid.mode", "check_authentication");

    // Verify with Steam's server
    const response = await withRetry(async () => {
      const res = await fetch(STEAM_OPENID_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: verifyParams.toString(),
      });
      if (!res.ok) {
        throw Object.assign(new Error("Steam verification failed"), {
          status: res.status,
        });
      }
      return res;
    });

    const body = await response.text();

    if (!body.includes("is_valid:true")) {
      return null;
    }

    // Extract Steam ID from claimed_id
    // Format: https://steamcommunity.com/openid/id/76561198000000000
    const claimedId = params.get("openid.claimed_id");
    if (!claimedId) return null;

    const steamIdMatch = claimedId.match(
      /^https:\/\/steamcommunity\.com\/openid\/id\/(\d+)$/,
    );
    if (!steamIdMatch) return null;

    return steamIdMatch[1];
  } catch (error) {
    logError("validateSteamCallback", error);
    return null;
  }
}

// ─── Profile Fetching ─────────────────────────────────────

/**
 * Fetch a Steam user's profile info and game stats from the Steam Web API.
 */
export async function fetchSteamProfile(
  steamId: string,
): Promise<SteamProfile> {
  const apiKey = process.env.STEAM_API_KEY;
  if (!apiKey) {
    throw new Error("STEAM_API_KEY environment variable is not configured");
  }

  // Fetch player summary and owned games in parallel
  const [summaryData, gamesData] = await Promise.all([
    withRetry(async () => {
      const res = await fetch(
        `${STEAM_API_BASE}/ISteamUser/GetPlayerSummaries/v2/?key=${apiKey}&steamids=${steamId}`,
      );
      if (!res.ok) {
        throw Object.assign(new Error("Steam API error"), {
          status: res.status,
        });
      }
      return res.json();
    }),
    withRetry(async () => {
      const res = await fetch(
        `${STEAM_API_BASE}/IPlayerService/GetOwnedGames/v1/?key=${apiKey}&steamid=${steamId}&include_played_free_games=true`,
      );
      if (!res.ok) {
        throw Object.assign(new Error("Steam API error"), {
          status: res.status,
        });
      }
      return res.json();
    }),
  ]);

  const player = summaryData?.response?.players?.[0];
  const games = gamesData?.response;

  if (!player) {
    throw new Error(`Steam profile not found for ID: ${steamId}`);
  }

  // Sum total playtime across all games (Steam returns minutes)
  const totalMinutes =
    games?.games?.reduce(
      (sum: number, game: { playtime_forever?: number }) =>
        sum + (game.playtime_forever ?? 0),
      0,
    ) ?? 0;

  return {
    displayName: player.personaname ?? "Unknown",
    avatarUrl: player.avatarfull ?? player.avatar ?? "",
    gameCount: games?.game_count ?? 0,
    hoursPlayed: Math.round(totalMinutes / 60),
  };
}

// ─── Helpers ──────────────────────────────────────────────

/** Minimum hours to qualify for "Verified Gamer" badge */
export const VERIFIED_GAMER_HOURS_THRESHOLD = 50;

/** Check if a Steam profile qualifies for verified gamer status */
export function isVerifiedGamer(profile: SteamProfile): boolean {
  return profile.hoursPlayed >= VERIFIED_GAMER_HOURS_THRESHOLD;
}
