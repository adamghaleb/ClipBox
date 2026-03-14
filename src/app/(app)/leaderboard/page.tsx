"use client";

import { useState, useEffect, useCallback } from "react";
import { Trophy, Eye, DollarSign, Zap, Crown, Medal } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useProtectedRoute } from "@/hooks/use-protected-route";
import { useDB, type LeaderboardEntry } from "@/lib/supabase/db";
import { cn } from "@/lib/utils";
import { RANK_COLORS } from "@/lib/gamification";
import type { RankTier } from "@/lib/gamification";

// ─── Types ─────────────────────────────────────────────────

type Period = "weekly" | "monthly" | "all_time";
type SortBy = "views" | "earnings" | "xp";

const PERIOD_LABELS: Record<Period, string> = {
  weekly: "Weekly",
  monthly: "Monthly",
  all_time: "All-Time",
};

const SORT_OPTIONS: { value: SortBy; label: string; icon: typeof Eye }[] = [
  { value: "views", label: "Views", icon: Eye },
  { value: "earnings", label: "Earnings", icon: DollarSign },
  { value: "xp", label: "XP", icon: Zap },
];

// ─── Podium Colors ─────────────────────────────────────────

const PODIUM_STYLES: Record<
  number,
  { border: string; bg: string; text: string; icon: typeof Crown }
> = {
  1: {
    border: "border-yellow-400/40",
    bg: "bg-yellow-400/10",
    text: "text-yellow-400",
    icon: Crown,
  },
  2: {
    border: "border-slate-300/40",
    bg: "bg-slate-300/10",
    text: "text-slate-300",
    icon: Medal,
  },
  3: {
    border: "border-amber-600/40",
    bg: "bg-amber-600/10",
    text: "text-amber-600",
    icon: Medal,
  },
};

// ─── Component ─────────────────────────────────────────────

export default function LeaderboardPage() {
  const { currentUser, ready } = useProtectedRoute();
  const { fetchLeaderboard } = useDB();

  const [period, setPeriod] = useState<Period>("all_time");
  const [sortBy, setSortBy] = useState<SortBy>("xp");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const data = await fetchLeaderboard(period, sortBy);
    setEntries(data);
    setLoading(false);
  }, [period, sortBy, fetchLeaderboard]);

  useEffect(() => {
    if (ready) {
      loadData();
    }
  }, [ready, loadData]);

  if (!ready || !currentUser) {
    return null;
  }

  // Find current user's position
  const myPosition = entries.findIndex((e) => e.id === currentUser.id);

  // Format the value based on sortBy
  function formatValue(value: number, sort: SortBy): string {
    if (sort === "earnings") return `$${value.toFixed(2)}`;
    if (sort === "views") return value.toLocaleString();
    return value.toLocaleString();
  }

  return (
    <div className="min-h-screen bg-bg-base">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 pt-24">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-1">
            <Trophy className="h-6 w-6 text-brand" />
            <h1 className="text-2xl font-bold text-text-primary">
              Leaderboard
            </h1>
          </div>
          <p className="text-sm text-text-muted">
            See how you stack up against other creators
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          {/* Period Tabs */}
          <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 border border-border">
            {(Object.keys(PERIOD_LABELS) as Period[]).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                  period === p
                    ? "bg-brand text-white shadow-sm"
                    : "text-text-muted hover:text-text-primary",
                )}
              >
                {PERIOD_LABELS[p]}
              </button>
            ))}
          </div>

          {/* Sort Options */}
          <div className="flex gap-1 rounded-xl bg-bg-elevated p-1 border border-border">
            {SORT_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.value}
                  onClick={() => setSortBy(opt.value)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                    sortBy === opt.value
                      ? "bg-brand text-white shadow-sm"
                      : "text-text-muted hover:text-text-primary",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* My Position Banner */}
        {myPosition >= 0 && (
          <Card className="mb-4 p-4 border-brand/30 bg-brand/5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold text-brand">
                  #{myPosition + 1}
                </span>
                <span className="text-sm text-text-primary">Your position</span>
              </div>
              <span className="text-sm font-medium text-brand">
                {formatValue(entries[myPosition].value, sortBy)}
              </span>
            </div>
          </Card>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          </div>
        )}

        {/* Leaderboard List */}
        {!loading && entries.length === 0 && (
          <Card className="p-8 text-center">
            <Trophy className="h-8 w-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-muted text-sm">
              No entries for this period yet. Be the first!
            </p>
          </Card>
        )}

        {!loading && entries.length > 0 && (
          <div className="space-y-2">
            {entries.map((entry) => {
              const isMe = entry.id === currentUser.id;
              const isTop3 = entry.position <= 3;
              const podium = PODIUM_STYLES[entry.position];
              const entryRank = (entry.rank || "Rookie") as RankTier;
              const rankColor = RANK_COLORS[entryRank] || RANK_COLORS.Rookie;

              return (
                <Card
                  key={entry.id}
                  className={cn(
                    "flex items-center gap-4 p-4 transition-all",
                    isMe && "border-brand/30 bg-brand/5",
                    isTop3 && podium && podium.border,
                    isTop3 && podium && podium.bg,
                  )}
                >
                  {/* Position */}
                  <div className="flex items-center justify-center w-8 shrink-0">
                    {isTop3 && podium ? (
                      <podium.icon className={cn("h-5 w-5", podium.text)} />
                    ) : (
                      <span className="text-sm font-bold text-text-muted tabular-nums">
                        {entry.position}
                      </span>
                    )}
                  </div>

                  {/* Avatar */}
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-sm font-semibold text-brand border border-brand/20 shrink-0">
                    {entry.avatarUrl ? (
                      <img
                        src={entry.avatarUrl}
                        alt={entry.username}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      entry.username.charAt(0).toUpperCase()
                    )}
                  </div>

                  {/* Username & Rank */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={cn(
                        "text-sm font-medium truncate",
                        isMe ? "text-brand" : "text-text-primary",
                      )}
                    >
                      {entry.username}
                      {isMe && (
                        <span className="ml-1.5 text-[10px] text-brand/70">
                          (you)
                        </span>
                      )}
                    </p>
                    <p className={cn("text-xs", rankColor)}>{entry.rank}</p>
                  </div>

                  {/* Value */}
                  <div className="text-right shrink-0">
                    <p
                      className={cn(
                        "text-sm font-bold tabular-nums",
                        isTop3 && podium ? podium.text : "text-text-primary",
                      )}
                    >
                      {formatValue(entry.value, sortBy)}
                    </p>
                    <p className="text-[10px] text-text-muted uppercase">
                      {sortBy}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
