"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useDB } from "@/lib/supabase/db";
import {
  getProgressPercent,
  getProgressLabel,
  getTimeRemaining,
  filterActiveChallenges,
  CHALLENGE_TYPE_INFO,
} from "@/lib/challenges";
import { Trophy, Zap, ArrowRight } from "lucide-react";

const CURRENT_USER_ID = "current_user";

export function ActiveChallenges() {
  const {
    challenges,
    challengeProgress,
    fetchChallenges,
    fetchChallengeProgress,
  } = useDB();

  useEffect(() => {
    fetchChallenges();
    fetchChallengeProgress(CURRENT_USER_ID);
  }, [fetchChallenges, fetchChallengeProgress]);

  const activeChallenges = filterActiveChallenges(challenges).slice(0, 3);

  if (activeChallenges.length === 0) return null;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-brand" />
          <h2 className="text-sm font-semibold text-text-primary">
            Weekly Challenges
          </h2>
        </div>
        <Link href="/challenges">
          <Button variant="ghost" size="sm" className="text-xs gap-1">
            View All
            <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent className="space-y-3">
        {activeChallenges.map((challenge) => {
          const progress = challengeProgress.find(
            (p) => p.challengeId === challenge.id,
          );
          const percent = getProgressPercent(challenge, progress);
          const progressText = getProgressLabel(challenge, progress);
          const typeInfo = CHALLENGE_TYPE_INFO[challenge.type];

          return (
            <div
              key={challenge.id}
              className="flex items-center gap-3 rounded-xl bg-bg-elevated/50 p-3"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10">
                <Trophy className="h-4 w-4 text-brand" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-text-primary truncate">
                    {challenge.title}
                  </span>
                  <span className="flex items-center gap-0.5 text-[10px] text-brand font-medium shrink-0">
                    <Zap className="h-2.5 w-2.5" />
                    {challenge.rewardXp}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-1">
                  <Progress value={percent} className="flex-1" />
                  <span className="text-[10px] text-text-muted shrink-0">
                    {progressText}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <Badge variant="gray" className="text-[9px]">
                    {typeInfo.label}
                  </Badge>
                  <span className="text-[9px] text-text-muted">
                    {getTimeRemaining(challenge.endDate)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
