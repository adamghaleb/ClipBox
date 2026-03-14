/**
 * Tests for Steam/Discord integration utilities.
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ── Mock fetch globally ───────────────────────────────────
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

// ── Mock environment variables ────────────────────────────
vi.stubEnv("STEAM_API_KEY", "test-steam-key");
vi.stubEnv("DISCORD_CLIENT_ID", "test-discord-client-id");
vi.stubEnv("DISCORD_CLIENT_SECRET", "test-discord-client-secret");

// ── Import after mocks ───────────────────────────────────
import {
  getSteamAuthUrl,
  validateSteamCallback,
  fetchSteamProfile,
  isVerifiedGamer,
  VERIFIED_GAMER_HOURS_THRESHOLD,
} from "@/lib/integrations/steam";
import {
  getDiscordOAuthUrl,
  exchangeDiscordCode,
} from "@/lib/integrations/discord";

// ─── Steam Tests ──────────────────────────────────────────

describe("Steam Integration", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  describe("getSteamAuthUrl", () => {
    it("generates a valid Steam OpenID URL", () => {
      const url = getSteamAuthUrl("https://clipbox.gg/auth/steam/callback");
      expect(url).toContain("https://steamcommunity.com/openid/login");
      expect(url).toContain("openid.mode=checkid_setup");
      expect(url).toContain(
        encodeURIComponent("https://clipbox.gg/auth/steam/callback"),
      );
      expect(url).toContain(
        encodeURIComponent("http://specs.openid.net/auth/2.0"),
      );
    });

    it("sets the realm to the origin of the return URL", () => {
      const url = getSteamAuthUrl("https://clipbox.gg/auth/steam/callback");
      expect(url).toContain(
        `openid.realm=${encodeURIComponent("https://clipbox.gg")}`,
      );
    });

    it("includes identifier_select for claimed_id and identity", () => {
      const url = getSteamAuthUrl("https://clipbox.gg/auth/steam/callback");
      const parsed = new URL(url);
      expect(parsed.searchParams.get("openid.identity")).toBe(
        "http://specs.openid.net/auth/2.0/identifier_select",
      );
      expect(parsed.searchParams.get("openid.claimed_id")).toBe(
        "http://specs.openid.net/auth/2.0/identifier_select",
      );
    });
  });

  describe("validateSteamCallback", () => {
    it("returns null when mode is not id_res", async () => {
      const params = new URLSearchParams({
        "openid.mode": "cancel",
      });
      const result = await validateSteamCallback(params);
      expect(result).toBeNull();
    });

    it("returns null when Steam verification fails", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve("is_valid:false"),
      });

      const params = new URLSearchParams({
        "openid.mode": "id_res",
        "openid.claimed_id":
          "https://steamcommunity.com/openid/id/76561198000000000",
      });

      const result = await validateSteamCallback(params);
      expect(result).toBeNull();
    });

    it("returns Steam ID on successful validation", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        text: () =>
          Promise.resolve(
            "ns:http://specs.openid.net/auth/2.0\nis_valid:true\n",
          ),
      });

      const params = new URLSearchParams({
        "openid.mode": "id_res",
        "openid.claimed_id":
          "https://steamcommunity.com/openid/id/76561198000000000",
      });

      const result = await validateSteamCallback(params);
      expect(result).toBe("76561198000000000");
    });

    it("returns null for malformed claimed_id", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        text: () => Promise.resolve("is_valid:true"),
      });

      const params = new URLSearchParams({
        "openid.mode": "id_res",
        "openid.claimed_id": "https://evil.com/id/12345",
      });

      const result = await validateSteamCallback(params);
      expect(result).toBeNull();
    });
  });

  describe("fetchSteamProfile", () => {
    it("fetches and merges player summary and game data", async () => {
      mockFetch
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              response: {
                players: [
                  {
                    personaname: "TestPlayer",
                    avatarfull: "https://avatars.steamstatic.com/test.jpg",
                  },
                ],
              },
            }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () =>
            Promise.resolve({
              response: {
                game_count: 42,
                games: [{ playtime_forever: 6000 }, { playtime_forever: 3000 }],
              },
            }),
        });

      const profile = await fetchSteamProfile("76561198000000000");
      expect(profile.displayName).toBe("TestPlayer");
      expect(profile.avatarUrl).toBe(
        "https://avatars.steamstatic.com/test.jpg",
      );
      expect(profile.gameCount).toBe(42);
      expect(profile.hoursPlayed).toBe(150); // (6000 + 3000) / 60
    });

    it("throws when STEAM_API_KEY is missing", async () => {
      const originalKey = process.env.STEAM_API_KEY;
      delete process.env.STEAM_API_KEY;

      await expect(fetchSteamProfile("12345")).rejects.toThrow("STEAM_API_KEY");

      process.env.STEAM_API_KEY = originalKey;
    });
  });

  describe("isVerifiedGamer", () => {
    it("returns true for profiles with sufficient hours", () => {
      expect(
        isVerifiedGamer({
          displayName: "Test",
          avatarUrl: "",
          gameCount: 10,
          hoursPlayed: VERIFIED_GAMER_HOURS_THRESHOLD,
        }),
      ).toBe(true);

      expect(
        isVerifiedGamer({
          displayName: "Test",
          avatarUrl: "",
          gameCount: 10,
          hoursPlayed: 100,
        }),
      ).toBe(true);
    });

    it("returns false for profiles with insufficient hours", () => {
      expect(
        isVerifiedGamer({
          displayName: "Test",
          avatarUrl: "",
          gameCount: 10,
          hoursPlayed: 49,
        }),
      ).toBe(false);

      expect(
        isVerifiedGamer({
          displayName: "Test",
          avatarUrl: "",
          gameCount: 0,
          hoursPlayed: 0,
        }),
      ).toBe(false);
    });
  });
});

// ─── Discord Tests ────────────────────────────────────────

describe("Discord Integration", () => {
  beforeEach(() => {
    mockFetch.mockReset();
  });

  describe("getDiscordOAuthUrl", () => {
    it("generates a valid Discord OAuth2 URL", () => {
      const url = getDiscordOAuthUrl(
        "https://clipbox.gg/auth/discord/callback",
      );
      expect(url).toContain("https://discord.com/api/oauth2/authorize");
      expect(url).toContain("client_id=test-discord-client-id");
      expect(url).toContain("response_type=code");
      expect(url).toContain("scope=identify");
      expect(url).toContain(
        encodeURIComponent("https://clipbox.gg/auth/discord/callback"),
      );
    });

    it("throws when DISCORD_CLIENT_ID is missing", () => {
      const originalId = process.env.DISCORD_CLIENT_ID;
      delete process.env.DISCORD_CLIENT_ID;

      expect(() =>
        getDiscordOAuthUrl("https://clipbox.gg/auth/discord/callback"),
      ).toThrow("DISCORD_CLIENT_ID");

      process.env.DISCORD_CLIENT_ID = originalId;
    });
  });

  describe("exchangeDiscordCode", () => {
    it("exchanges code and fetches Discord profile", async () => {
      // Token exchange response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ access_token: "test-token" }),
      });

      // Profile fetch response
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            id: "123456789",
            username: "testuser",
            discriminator: "1234",
            avatar: "abc123",
          }),
      });

      const profile = await exchangeDiscordCode(
        "test-code",
        "https://clipbox.gg/auth/discord/callback",
      );

      expect(profile.id).toBe("123456789");
      expect(profile.username).toBe("testuser");
      expect(profile.discriminator).toBe("1234");
      expect(profile.avatar).toBe(
        "https://cdn.discordapp.com/avatars/123456789/abc123.png",
      );
    });

    it("generates default avatar URL when user has no avatar", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ access_token: "test-token" }),
      });

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () =>
          Promise.resolve({
            id: "123456789",
            username: "testuser",
            discriminator: "1234",
            avatar: null,
          }),
      });

      const profile = await exchangeDiscordCode(
        "test-code",
        "https://clipbox.gg/auth/discord/callback",
      );

      expect(profile.avatar).toBe(
        "https://cdn.discordapp.com/embed/avatars/4.png",
      );
    });

    it("throws when token exchange fails", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        text: () => Promise.resolve("invalid_grant"),
        status: 400,
      });

      await expect(
        exchangeDiscordCode(
          "bad-code",
          "https://clipbox.gg/auth/discord/callback",
        ),
      ).rejects.toThrow("Discord token exchange failed");
    });

    it("throws when no access token is returned", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({}),
      });

      await expect(
        exchangeDiscordCode(
          "test-code",
          "https://clipbox.gg/auth/discord/callback",
        ),
      ).rejects.toThrow("No access token received");
    });
  });
});
