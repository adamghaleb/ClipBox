/**
 * Discord integration — OAuth2 authentication and profile fetching.
 *
 * Standard OAuth2 flow:
 * 1. Redirect user to Discord's authorize endpoint
 * 2. Discord redirects back with an authorization code
 * 3. Exchange the code for an access token
 * 4. Use the token to fetch the user's profile
 */

import { withRetry } from "@/lib/retry";
import { logError } from "@/lib/logger";

// ─── Types ────────────────────────────────────────────────

export type DiscordProfile = {
  id: string;
  username: string;
  discriminator: string;
  avatar: string;
};

// ─── Constants ────────────────────────────────────────────

const DISCORD_API_BASE = "https://discord.com/api/v10";
const DISCORD_OAUTH_URL = "https://discord.com/api/oauth2/authorize";
const DISCORD_TOKEN_URL = "https://discord.com/api/oauth2/token";

// ─── OAuth URL Generation ─────────────────────────────────

/**
 * Generate a Discord OAuth2 authorization URL.
 * Scopes: identify (basic user info).
 */
export function getDiscordOAuthUrl(returnUrl: string): string {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    throw new Error("DISCORD_CLIENT_ID environment variable is not configured");
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: returnUrl,
    response_type: "code",
    scope: "identify",
  });

  return `${DISCORD_OAUTH_URL}?${params.toString()}`;
}

// ─── Code Exchange ────────────────────────────────────────

/**
 * Exchange a Discord authorization code for an access token,
 * then fetch the user's profile.
 */
export async function exchangeDiscordCode(
  code: string,
  redirectUri: string,
): Promise<DiscordProfile> {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error(
      "DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET must be configured",
    );
  }

  // Exchange code for access token
  const tokenResponse = await withRetry(async () => {
    const res = await fetch(DISCORD_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
      }).toString(),
    });

    if (!res.ok) {
      const errorBody = await res.text().catch(() => "unknown");
      throw Object.assign(
        new Error(`Discord token exchange failed: ${errorBody}`),
        { status: res.status },
      );
    }
    return res.json();
  });

  const accessToken = tokenResponse.access_token;
  if (!accessToken) {
    throw new Error("No access token received from Discord");
  }

  // Fetch user profile
  const profile = await fetchDiscordProfile(accessToken);
  return profile;
}

// ─── Profile Fetching ─────────────────────────────────────

/**
 * Fetch a Discord user's profile using an access token.
 */
async function fetchDiscordProfile(
  accessToken: string,
): Promise<DiscordProfile> {
  const userData = await withRetry(async () => {
    const res = await fetch(`${DISCORD_API_BASE}/users/@me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!res.ok) {
      throw Object.assign(new Error("Discord profile fetch failed"), {
        status: res.status,
      });
    }
    return res.json();
  });

  if (!userData.id) {
    logError("fetchDiscordProfile", "No user ID in Discord response");
    throw new Error("Invalid Discord profile response");
  }

  return {
    id: userData.id,
    username: userData.username ?? "Unknown",
    discriminator: userData.discriminator ?? "0",
    avatar: userData.avatar
      ? `https://cdn.discordapp.com/avatars/${userData.id}/${userData.avatar}.png`
      : `https://cdn.discordapp.com/embed/avatars/${Number(userData.discriminator || "0") % 5}.png`,
  };
}
