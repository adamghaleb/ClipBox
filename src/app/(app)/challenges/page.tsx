"use client";

import { useEffect, useState } from "react";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useDB } from "@/lib/supabase/db";
import {
  getChallengeStatusInfo,
  getProgressPercent,
  getProgressLabel,
  getTimeRemaining,
  calculateTotalXp,
  getXpLevel,
  CHALLENGE_TYPE_INFO,
  filterActiveChallenges,
  filterCompletedChallenges,
  filterExpiredChallenges,
} from "@/lib/challenges";
import {
  Trophy,
  Zap,
  Video,
  Eye,
  CheckCircle,
  Flame,
  Clock,
} from "lucide-react";
import type { ChallengeType } from "@/lib/supabase/db";

const CURRENT_USER_ID = "current_user";

const typeIcons: Record<ChallengeType, typeof Video> = {
  submit_clips: Video,
  earn_views: Eye,
  earn_approval: CheckCircle,
  streak: Flame,
};

type TabId = "active" | "completed" | "expired";

export default function ChallengesPage() {
  const {
    challenges,
    challengeProgress,
    fetchChallenges,
    fetchChallengeProgress,
  } = useDB();

  const [activeTab, setActiveTab] = useState<TabId>("active");

  useEffect(() => {
    fetchChallenges();
    fetchChallengeProgress(CURRENT_USER_ID);
  }, [fetchChallenges, fetchChallengeProgress]);

  const activeChallenges = filterActiveChallenges(challenges);
  const completedChallenges = filterCompletedChallenges(
    challenges,
    challengeProgress,
  );
  const expiredChallenges = filterExpiredChallenges(challenges);

  const totalXp = calculateTotalXp(challenges, challengeProgress);
  const xpLevel = getXpLevel(totalXp);

  const tabs: { id: TabId; label: string; count: number }[] = [
    { id: "active", label: "Active", count: activeChallenges.length },
    { id: "completed", label: "Completed", count: completedChallenges.length },
    { id: "expired", label: "Expired", count: expiredChallenges.length },
  ];

  const displayedChallenges =
    activeTab === "active"
      ? activeChallenges
      : activeTab === "completed"
        ? completedChallenges
        : expiredChallenges;

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Weekly Challenges
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Complete challenges to earn XP and level up
          </p>
        </div>

        {/* XP Summary */}
        <Card className="flex items-center gap-4 px-5 py-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/20">
            <Trophy className="h-5 w-5 text-brand" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold text-text-primary">
                Level {xpLevel.level}
              </span>
              <Badge variant="purple">
                <Zap className="h-3 w-3" />
                {totalXp.toLocaleString()} XP
              </Badge>
            </div>
            <Progress
              value={xpLevel.currentXp}
              max={xpLevel.nextLevelXp}
              className="mt-1 w-32"
            />
            <span className="text-[10px] text-text-muted">
              {xpLevel.currentXp} / {xpLevel.nextLevelXp} to next level
            </span>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-brand text-white shadow-lg shadow-brand/20"
                : "text-text-secondary hover:text-text-primary"
            }`}
          >
            {tab.label}
            <span
              className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs ${
                activeTab === tab.id ? "bg-white/20" : "bg-white/5"
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Challenge Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedChallenges.map((challenge) => {
          const progress = challengeProgress.find(
            (p) => p.challengeId === challenge.id,
          );
          const statusInfo = getChallengeStatusInfo(challenge.status);
          const percent = getProgressPercent(challenge, progress);
          const progressText = getProgressLabel(challenge, progress);
          const TypeIcon = typeIcons[challenge.type];
          const typeInfo = CHALLENGE_TYPE_INFO[challenge.type];

          return (
            <Card key={challenge.id} className="overflow-hidden">
              <CardHeader>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10">
                      <TypeIcon className="h-5 w-5 text-brand" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-text-primary">
                        {challenge.title}
                      </h3>
                      <p className="text-xs text-text-muted mt-0.5">
                        {challenge.description}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      statusInfo.color as
                        | "green"
                        | "blue"
                        | "amber"
                        | "gray"
                        | "red"
                        | "purple"
                    }
                  >
                    {statusInfo.label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Progress */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-text-secondary">
                        {progressText}
                      </span>
                      <span className="text-text-muted">
                        {Math.round(percent)}%
                      </span>
                    </div>
                    <Progress
                      value={percent}
                      barClassName={
                        progress?.completed ? "bg-status-green" : undefined
                      }
                    />
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-text-muted">
                      <Badge variant="gray" className="text-[10px]">
                        {typeInfo.label}
                      </Badge>
                      {challenge.gameFilter && (
                        <Badge variant="blue" className="text-[10px]">
                          {challenge.gameFilter}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1 text-brand font-medium">
                        <Zap className="h-3 w-3" />
                        {challenge.rewardXp} XP
                      </span>
                      {challenge.status === "active" && (
                        <span className="flex items-center gap-1 text-text-muted">
                          <Clock className="h-3 w-3" />
                          {getTimeRemaining(challenge.endDate)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Empty state */}
      {displayedChallenges.length === 0 && (
        <Card className="flex flex-col items-center justify-center p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 mb-4">
            <Trophy className="h-8 w-8 text-brand" />
          </div>
          <h3 className="text-lg font-semibold text-text-primary mb-1">
            No {activeTab} challenges
          </h3>
          <p className="text-sm text-text-muted max-w-sm">
            {activeTab === "active"
              ? "Check back soon for new weekly challenges."
              : activeTab === "completed"
                ? "Complete active challenges to see them here."
                : "No expired challenges yet."}
          </p>
        </Card>
      )}
    </div>
  );
}
