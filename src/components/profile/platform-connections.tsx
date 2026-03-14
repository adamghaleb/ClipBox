"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDB } from "@/lib/supabase/db";
import { getSteamAuthUrl } from "@/lib/integrations/steam";
import { getDiscordOAuthUrl } from "@/lib/integrations/discord";

export function PlatformConnections() {
  const currentUser = useDB((s) => s.currentUser);
  const unlinkPlatform = useDB((s) => s.unlinkPlatform);
  const [unlinking, setUnlinking] = useState<"steam" | "discord" | null>(null);

  if (!currentUser) return null;

  const origin = typeof window !== "undefined" ? window.location.origin : "";

  function handleConnectSteam() {
    const returnUrl = `${origin}/auth/steam/callback`;
    window.location.href = getSteamAuthUrl(returnUrl);
  }

  function handleConnectDiscord() {
    const returnUrl = `${origin}/auth/discord/callback`;
    window.location.href = getDiscordOAuthUrl(returnUrl);
  }

  async function handleUnlink(platform: "steam" | "discord") {
    setUnlinking(platform);
    try {
      await unlinkPlatform(currentUser!.id, platform);
    } finally {
      setUnlinking(null);
    }
  }

  return (
    <Card className="p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-medium uppercase tracking-wider text-text-muted">
          Platform Connections
        </h2>
        {currentUser.verifiedGamer && (
          <Badge variant="green">Verified Gamer</Badge>
        )}
      </div>

      <div className="space-y-3">
        {/* Steam Connection */}
        <div className="flex items-center justify-between rounded-xl border border-border bg-bg-elevated px-4 py-3">
          <div className="flex items-center gap-3">
            <SteamIcon />
            <div>
              <p className="text-sm font-medium text-text-primary">Steam</p>
              {currentUser.steamId ? (
                <p className="text-xs text-text-muted">
                  {currentUser.steamProfile?.displayName ?? currentUser.steamId}
                </p>
              ) : (
                <p className="text-xs text-text-muted">Not connected</p>
              )}
            </div>
          </div>

          {currentUser.steamId ? (
            <div className="flex items-center gap-2">
              <Badge variant="green">Connected</Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleUnlink("steam")}
                disabled={unlinking === "steam"}
              >
                {unlinking === "steam" ? "..." : "Disconnect"}
              </Button>
            </div>
          ) : (
            <Button variant="primary" size="sm" onClick={handleConnectSteam}>
              Connect
            </Button>
          )}
        </div>

        {/* Discord Connection */}
        <div className="flex items-center justify-between rounded-xl border border-border bg-bg-elevated px-4 py-3">
          <div className="flex items-center gap-3">
            <DiscordIcon />
            <div>
              <p className="text-sm font-medium text-text-primary">Discord</p>
              {currentUser.discordId ? (
                <p className="text-xs text-text-muted">
                  {currentUser.discordUsername ?? currentUser.discordId}
                </p>
              ) : (
                <p className="text-xs text-text-muted">Not connected</p>
              )}
            </div>
          </div>

          {currentUser.discordId ? (
            <div className="flex items-center gap-2">
              <Badge variant="blue">Connected</Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleUnlink("discord")}
                disabled={unlinking === "discord"}
              >
                {unlinking === "discord" ? "..." : "Disconnect"}
              </Button>
            </div>
          ) : (
            <Button variant="primary" size="sm" onClick={handleConnectDiscord}>
              Connect
            </Button>
          )}
        </div>
      </div>

      {/* Steam Stats */}
      {currentUser.steamProfile && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border bg-bg-elevated px-4 py-3 text-center">
            <p className="text-lg font-bold text-text-primary">
              {currentUser.steamProfile.gameCount}
            </p>
            <p className="text-xs text-text-muted">Games Owned</p>
          </div>
          <div className="rounded-xl border border-border bg-bg-elevated px-4 py-3 text-center">
            <p className="text-lg font-bold text-text-primary">
              {currentUser.steamProfile.hoursPlayed.toLocaleString()}h
            </p>
            <p className="text-xs text-text-muted">Total Playtime</p>
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── Inline SVG Icons ─────────────────────────────────────

function SteamIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="text-text-secondary"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15.5l-2.56-1.03c-.29-.12-.42-.46-.3-.75.12-.29.46-.42.75-.3L12 15.3l4.11-1.88c.29-.12.63.01.75.3.12.29-.01.63-.3.75L14 15.5v6.3c4.56-.93 8-4.96 8-9.8 0-5.52-4.48-10-10-10zm0 4c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm0 2c-.83 0-1.5.67-1.5 1.5S11.17 11 12 11s1.5-.67 1.5-1.5S12.83 8 12 8z" />
    </svg>
  );
}

function DiscordIcon() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="text-text-secondary"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}
