"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDB } from "@/lib/supabase/db";
import type { ChallengeType } from "@/lib/supabase/db";
import { getChallengeStatusInfo, CHALLENGE_TYPE_INFO } from "@/lib/challenges";
import { Plus, Trash2, Pencil, Trophy } from "lucide-react";

const CHALLENGE_TYPES: ChallengeType[] = [
  "submit_clips",
  "earn_views",
  "earn_approval",
  "streak",
];

type FormData = {
  title: string;
  description: string;
  type: ChallengeType;
  target: string;
  rewardXp: string;
  startDate: string;
  endDate: string;
  gameFilter: string;
};

const emptyForm: FormData = {
  title: "",
  description: "",
  type: "submit_clips",
  target: "",
  rewardXp: "",
  startDate: "",
  endDate: "",
  gameFilter: "",
};

export default function AdminChallengesPage() {
  const {
    challenges,
    fetchChallenges,
    createChallenge,
    updateChallenge,
    deleteChallenge,
  } = useDB();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchChallenges();
  }, [fetchChallenges]);

  function handleEdit(challengeId: string) {
    const challenge = challenges.find((c) => c.id === challengeId);
    if (!challenge) return;

    setForm({
      title: challenge.title,
      description: challenge.description,
      type: challenge.type,
      target: challenge.target.toString(),
      rewardXp: challenge.rewardXp.toString(),
      startDate: challenge.startDate.split("T")[0] ?? "",
      endDate: challenge.endDate.split("T")[0] ?? "",
      gameFilter: challenge.gameFilter ?? "",
    });
    setEditingId(challengeId);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const data = {
      title: form.title,
      description: form.description,
      type: form.type,
      target: parseInt(form.target, 10),
      rewardXp: parseInt(form.rewardXp, 10),
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
      gameFilter: form.gameFilter || undefined,
    };

    if (editingId) {
      await updateChallenge(editingId, data);
    } else {
      await createChallenge(data);
    }

    setForm(emptyForm);
    setShowForm(false);
    setEditingId(null);
    setSaving(false);
  }

  async function handleDelete(id: string) {
    await deleteChallenge(id);
  }

  function handleCancel() {
    setForm(emptyForm);
    setShowForm(false);
    setEditingId(null);
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            Manage Challenges
          </h1>
          <p className="mt-1 text-sm text-text-muted">
            Create and manage weekly challenges for creators
          </p>
        </div>
        <Button
          onClick={() => {
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(!showForm);
          }}
        >
          <Plus className="h-4 w-4" />
          New Challenge
        </Button>
      </div>

      {/* Create / Edit Form */}
      {showForm && (
        <Card className="p-6">
          <h2 className="text-lg font-semibold text-text-primary mb-4">
            {editingId ? "Edit Challenge" : "Create Challenge"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Title */}
              <div>
                <label
                  htmlFor="challenge-title"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  Title
                </label>
                <input
                  id="challenge-title"
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors"
                  placeholder="e.g., Clip Machine"
                />
              </div>

              {/* Type */}
              <div>
                <label
                  htmlFor="challenge-type"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  Type
                </label>
                <select
                  id="challenge-type"
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value as ChallengeType,
                    })
                  }
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors appearance-none"
                >
                  {CHALLENGE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {CHALLENGE_TYPE_INFO[type].label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label
                  htmlFor="challenge-description"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  Description
                </label>
                <textarea
                  id="challenge-description"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                  rows={2}
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors resize-none"
                  placeholder="Describe what the creator needs to do..."
                />
              </div>

              {/* Target */}
              <div>
                <label
                  htmlFor="challenge-target"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  Target ({CHALLENGE_TYPE_INFO[form.type].unit})
                </label>
                <input
                  id="challenge-target"
                  type="number"
                  value={form.target}
                  onChange={(e) => setForm({ ...form, target: e.target.value })}
                  required
                  min={1}
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors"
                  placeholder="e.g., 5"
                />
              </div>

              {/* Reward XP */}
              <div>
                <label
                  htmlFor="challenge-xp"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  Reward XP
                </label>
                <input
                  id="challenge-xp"
                  type="number"
                  value={form.rewardXp}
                  onChange={(e) =>
                    setForm({ ...form, rewardXp: e.target.value })
                  }
                  required
                  min={1}
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors"
                  placeholder="e.g., 500"
                />
              </div>

              {/* Start Date */}
              <div>
                <label
                  htmlFor="challenge-start"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  Start Date
                </label>
                <input
                  id="challenge-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors"
                />
              </div>

              {/* End Date */}
              <div>
                <label
                  htmlFor="challenge-end"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  End Date
                </label>
                <input
                  id="challenge-end"
                  type="date"
                  value={form.endDate}
                  onChange={(e) =>
                    setForm({ ...form, endDate: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors"
                />
              </div>

              {/* Game Filter (optional) */}
              <div>
                <label
                  htmlFor="challenge-game"
                  className="block text-sm font-medium text-text-secondary mb-1"
                >
                  Game Filter{" "}
                  <span className="text-text-muted">(optional)</span>
                </label>
                <input
                  id="challenge-game"
                  type="text"
                  value={form.gameFilter}
                  onChange={(e) =>
                    setForm({ ...form, gameFilter: e.target.value })
                  }
                  className="w-full rounded-xl border border-border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary focus:border-brand/50 focus:ring-1 focus:ring-brand/20 outline-none transition-colors"
                  placeholder="e.g., minecraft, roblox"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-2">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Challenge"
                    : "Create Challenge"}
              </Button>
              <Button type="button" variant="outline" onClick={handleCancel}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Challenges List */}
      <Card className="overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-lg font-semibold text-text-primary">
            All Challenges
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Challenge
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Type
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Target
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  XP
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Status
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted">
                  Dates
                </th>
                <th className="whitespace-nowrap px-5 py-3 font-medium text-text-muted text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {challenges.map((challenge) => {
                const statusInfo = getChallengeStatusInfo(challenge.status);
                const typeInfo = CHALLENGE_TYPE_INFO[challenge.type];

                return (
                  <tr
                    key={challenge.id}
                    className="border-b border-border last:border-0 transition-colors hover:bg-bg-elevated/50"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10">
                          <Trophy className="h-4 w-4 text-brand" />
                        </div>
                        <div>
                          <span className="font-medium text-text-primary">
                            {challenge.title}
                          </span>
                          <p className="text-xs text-text-muted mt-0.5 max-w-[240px] truncate">
                            {challenge.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
                      <Badge variant="gray">{typeInfo.label}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-text-secondary">
                      {challenge.target.toLocaleString()} {typeInfo.unit}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-brand font-medium">
                      {challenge.rewardXp.toLocaleString()}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4">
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
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-text-muted text-xs">
                      {new Date(challenge.startDate).toLocaleDateString()} -{" "}
                      {new Date(challenge.endDate).toLocaleDateString()}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(challenge.id)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(challenge.id)}
                          className="text-status-red hover:text-status-red hover:bg-status-red-bg"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {challenges.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-text-muted"
                  >
                    No challenges yet. Click &quot;New Challenge&quot; to create
                    one.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
