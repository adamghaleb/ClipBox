"use client";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

/** Discord invite URL — centralized so it's easy to update */
const DISCORD_INVITE_URL = "https://discord.gg/clipbox";

/** Discord brand color */
const DISCORD_COLOR = "#5865F2";

export function DiscordCtaBanner() {
  return (
    <Card className="relative overflow-hidden hover:border-[#5865F2]/30 transition-all duration-300">
      <div className="absolute inset-0 bg-gradient-to-r from-[#5865F2]/10 via-brand/5 to-transparent pointer-events-none" />
      <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-6">
        <div className="flex items-start gap-4">
          {/* Discord Icon */}
          <div className="shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-[#5865F2]/20">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill={DISCORD_COLOR}
            >
              <path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-text-primary">
              Join the ClipBox Discord
            </h3>
            <p className="text-sm text-text-muted mt-0.5">
              Get new campaign alerts and tips from top clippers.
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="shrink-0 border-[#5865F2]/40 text-[#5865F2] hover:bg-[#5865F2]/10"
          onClick={() => window.open(DISCORD_INVITE_URL, "_blank")}
        >
          Join Discord
        </Button>
      </div>
    </Card>
  );
}
