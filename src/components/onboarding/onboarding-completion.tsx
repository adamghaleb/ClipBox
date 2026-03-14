"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, PartyPopper, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Confetti } from "@/components/ui/confetti";
import { useDB } from "@/lib/supabase/db";

export function OnboardingCompletion() {
  const router = useRouter();
  const storeCampaigns = useDB((s) => s.campaigns);
  const recommendedCampaigns = storeCampaigns
    .filter((c) => c.status === "ACTIVE")
    .slice(0, 3);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 hero-gradient">
      <Confetti trigger={true} />
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg text-center"
      >
        {/* Check icon with glow */}
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
          <div className="absolute inset-0 pulse-ring rounded-full bg-brand/20" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-brand/20 celebration-pop">
            <PartyPopper className="h-8 w-8 text-brand" />
          </div>
        </div>

        <h1 className="mb-2 text-3xl font-bold text-text-primary">
          Achievement Unlocked!
        </h1>
        <p className="mb-8 text-text-secondary">
          Your profile is configured. Start exploring campaigns and earning
          money for your clips.
        </p>

        {/* Recommended campaigns */}
        <div className="mb-8 space-y-3">
          <p className="text-sm font-medium text-text-muted uppercase tracking-wider">
            Recommended for you
          </p>
          <div className="grid gap-3">
            {recommendedCampaigns.map((campaign) => (
              <Card
                key={campaign.id}
                hover
                className="flex items-center gap-4 p-4"
                onClick={() => router.push(`/campaigns/${campaign.id}`)}
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-bg-elevated">
                  <Sparkles className="h-5 w-5 text-brand" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-semibold text-text-primary">
                    {campaign.name}
                  </p>
                  <p className="text-xs text-text-muted">
                    ${campaign.cpmRate.toFixed(2)} CPM
                  </p>
                </div>
                <Badge
                  variant={
                    campaign.type === "GAMEPLAY"
                      ? "green"
                      : campaign.type === "EXISTING_CONTENT"
                        ? "blue"
                        : campaign.type === "SCRIPTED_VOICEOVER"
                          ? "purple"
                          : "amber"
                  }
                >
                  {campaign.type === "GAMEPLAY"
                    ? "Gameplay"
                    : campaign.type === "EXISTING_CONTENT"
                      ? "Existing Content"
                      : campaign.type === "SCRIPTED_VOICEOVER"
                        ? "Voiceover"
                        : "Brand Integration"}
                </Badge>
              </Card>
            ))}
          </div>
        </div>

        {/* CTAs */}
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Button
            size="lg"
            onClick={() => router.push("/campaigns")}
            className="w-full sm:w-auto"
          >
            Explore Campaigns
            <ArrowRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() =>
              window.open("https://discord.gg/clipbox", "_blank")
            }
            className="w-full sm:w-auto"
          >
            Join the ClipBox Discord
          </Button>
        </div>
      </motion.div>
    </div>
  );
}
