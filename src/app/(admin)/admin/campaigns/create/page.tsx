"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
  Eye,
  Upload,
} from "lucide-react";

const STEPS = [
  "Basic Info",
  "Platforms",
  "Budget & Rewards",
  "Requirements",
  "Content Links",
  "What to Include",
  "Idea Starters",
  "FAQ",
  "Advanced Settings",
  "Review & Publish",
];

const inputClass =
  "w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary placeholder:text-text-muted focus:border-brand focus:outline-none";
const selectClass =
  "w-full bg-bg-elevated border border-border rounded-xl px-4 py-2.5 text-text-primary focus:border-brand focus:outline-none appearance-none";
const labelClass = "block text-sm font-medium text-text-secondary mb-1.5";

export default function CreateCampaignPage() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "",
    description: "",
    type: "GAMEPLAY",
    goal: "BRAND_AWARENESS",
    gameCategories: [] as string[],
    thumbnail: "",
    ownerName: "",
    ownerLogo: "",
    language: "en",
    startDate: "",
    endDate: "",
    adminNotes: "",
    platforms: [] as string[],
    totalDeposit: "",
    cpmRate: "",
    minViewThreshold: "0",
    maxPayoutPerClip: "",
    maxSubmissionsPerDay: "3",
    requirements: [""] as string[],
    contentLinks: [] as { linkType: string; label: string; url: string }[],
    captionInstructions: "",
    requiredHashtags: "",
    minVideoLength: "",
    ideaStarters: [""] as string[],
    faqItems: [] as { question: string; answer: string }[],
    requireSound: false,
    soundUrl: "",
    requireApplication: false,
    requireDemographics: false,
    minTrustTier: "",
    bonusPrizeAmount: "",
    bonusPrizeDesc: "",
  });

  const update = (key: string, value: unknown) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div className="space-y-5">
            <div>
              <label className={labelClass}>Campaign Name *</label>
              <input
                className={inputClass}
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                placeholder="e.g., Beast Games Season 2"
              />
            </div>
            <div>
              <label className={labelClass}>Description *</label>
              <textarea
                className={`${inputClass} min-h-[120px] resize-y`}
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="Editorial copy that excites creators..."
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Campaign Type *</label>
                <select
                  className={selectClass}
                  value={form.type}
                  onChange={(e) => update("type", e.target.value)}
                >
                  <option value="GAMEPLAY">Gameplay Clip</option>
                  <option value="EXISTING_CONTENT">
                    Clip Existing Content
                  </option>
                  <option value="SCRIPTED_VOICEOVER">Scripted Voiceover</option>
                  <option value="LIGHT_INTEGRATION">Light Integration</option>
                </select>
              </div>
              <div>
                <label className={labelClass}>Campaign Goal *</label>
                <select
                  className={selectClass}
                  value={form.goal}
                  onChange={(e) => update("goal", e.target.value)}
                >
                  <option value="UGC_PLAYER_ACQUISITION">
                    UGC Player Acquisition
                  </option>
                  <option value="PC_PLAYER_ACQUISITION">
                    PC Player Acquisition
                  </option>
                  <option value="YOUTUBE_VIEWS">YouTube Views</option>
                  <option value="BRAND_AWARENESS">Brand Awareness</option>
                  <option value="EVENT_LAUNCH_HYPE">Event / Launch Hype</option>
                </select>
              </div>
            </div>
            <div>
              <label className={labelClass}>Game / Content Categories</label>
              <div className="flex flex-wrap gap-2">
                {[
                  "minecraft",
                  "roblox",
                  "fps_competitive",
                  "pc_singleplayer",
                  "social_party_games",
                  "ugc_sandbox",
                  "youtube_content",
                ].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      const cats = form.gameCategories.includes(cat)
                        ? form.gameCategories.filter((c) => c !== cat)
                        : [...form.gameCategories, cat];
                      update("gameCategories", cats);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm transition-colors cursor-pointer ${
                      form.gameCategories.includes(cat)
                        ? "bg-brand/15 border border-brand text-brand"
                        : "bg-bg-elevated border border-border text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {cat.replace(/_/g, " ")}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className={labelClass}>Campaign Thumbnail</label>
              <div className="border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-brand/50 transition-colors cursor-pointer">
                <Upload className="w-8 h-8 text-text-muted mx-auto mb-2" />
                <p className="text-sm text-text-muted">
                  Drop image here or click to upload (min 800x450)
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Campaign Owner Name *</label>
                <input
                  className={inputClass}
                  value={form.ownerName}
                  onChange={(e) => update("ownerName", e.target.value)}
                  placeholder="e.g., MrBeast"
                />
              </div>
              <div>
                <label className={labelClass}>Language</label>
                <select
                  className={selectClass}
                  value={form.language}
                  onChange={(e) => update("language", e.target.value)}
                >
                  <option value="en">English</option>
                  <option value="es">Spanish</option>
                  <option value="pt">Portuguese</option>
                  <option value="any">Any</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Start Date *</label>
                <input
                  type="date"
                  className={inputClass}
                  value={form.startDate}
                  onChange={(e) => update("startDate", e.target.value)}
                />
              </div>
              <div>
                <label className={labelClass}>End Date *</label>
                <input
                  type="date"
                  className={inputClass}
                  value={form.endDate}
                  onChange={(e) => update("endDate", e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className={labelClass}>Internal Admin Notes</label>
              <textarea
                className={`${inputClass} min-h-[80px] resize-y`}
                value={form.adminNotes}
                onChange={(e) => update("adminNotes", e.target.value)}
                placeholder="Not visible to creators or campaign owners..."
              />
            </div>
          </div>
        );

      case 1:
        return (
          <div className="space-y-5">
            <p className="text-text-secondary text-sm">
              Select eligible submission platforms. At least one required.
            </p>
            <div className="grid grid-cols-2 gap-3">
              {["TIKTOK", "YOUTUBE", "INSTAGRAM", "FACEBOOK"].map(
                (platform) => (
                  <button
                    key={platform}
                    type="button"
                    onClick={() => {
                      const platforms = form.platforms.includes(platform)
                        ? form.platforms.filter((p) => p !== platform)
                        : [...form.platforms, platform];
                      update("platforms", platforms);
                    }}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      form.platforms.includes(platform)
                        ? "bg-brand/15 border-brand text-brand"
                        : "bg-bg-elevated border-border text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    <div className="font-medium">{platform}</div>
                    <div className="text-xs mt-1 text-text-muted">
                      {platform === "TIKTOK" || platform === "INSTAGRAM"
                        ? "Sound detection available"
                        : "View tracking via API"}
                    </div>
                  </button>
                ),
              )}
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-5">
            <div>
              <label className={labelClass}>Total Deposit Amount (USD) *</label>
              <input
                type="number"
                className={inputClass}
                value={form.totalDeposit}
                onChange={(e) => update("totalDeposit", e.target.value)}
                placeholder="1000"
                min="1000"
              />
              {form.totalDeposit && Number(form.totalDeposit) >= 1000 && (
                <div className="mt-3 p-3 bg-bg-elevated rounded-lg text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Platform Fee (20%)</span>
                    <span className="text-status-amber">
                      ${(Number(form.totalDeposit) * 0.2).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between font-medium">
                    <span className="text-text-secondary">Creator Budget</span>
                    <span className="text-status-green">
                      ${(Number(form.totalDeposit) * 0.8).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>CPM Rate ($/1K views) *</label>
                <input
                  type="number"
                  className={inputClass}
                  value={form.cpmRate}
                  onChange={(e) => update("cpmRate", e.target.value)}
                  placeholder="2.00"
                  step="0.25"
                />
              </div>
              <div>
                <label className={labelClass}>Min View Threshold</label>
                <input
                  type="number"
                  className={inputClass}
                  value={form.minViewThreshold}
                  onChange={(e) => update("minViewThreshold", e.target.value)}
                  placeholder="0"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Max Payout Per Clip</label>
                <input
                  type="number"
                  className={inputClass}
                  value={form.maxPayoutPerClip}
                  onChange={(e) => update("maxPayoutPerClip", e.target.value)}
                  placeholder="No limit"
                />
              </div>
              <div>
                <label className={labelClass}>Max Submissions/Day</label>
                <input
                  type="number"
                  className={inputClass}
                  value={form.maxSubmissionsPerDay}
                  onChange={(e) =>
                    update("maxSubmissionsPerDay", e.target.value)
                  }
                  placeholder="3"
                />
              </div>
            </div>
            <div className="border-t border-border pt-4">
              <label className={labelClass}>Bonus Prize (Optional)</label>
              <div className="grid grid-cols-3 gap-4">
                <input
                  type="number"
                  className={inputClass}
                  value={form.bonusPrizeAmount}
                  onChange={(e) => update("bonusPrizeAmount", e.target.value)}
                  placeholder="Amount ($)"
                />
                <div className="col-span-2">
                  <input
                    className={inputClass}
                    value={form.bonusPrizeDesc}
                    onChange={(e) => update("bonusPrizeDesc", e.target.value)}
                    placeholder="Selection criteria..."
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <p className="text-text-secondary text-sm">
              Up to 10 requirements. Standard rules are auto-appended.
            </p>
            {form.requirements.map((req, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className={`${inputClass} flex-1`}
                  value={req}
                  onChange={(e) => {
                    const reqs = [...form.requirements];
                    reqs[i] = e.target.value;
                    update("requirements", reqs);
                  }}
                  placeholder={`Requirement ${i + 1}`}
                />
                {form.requirements.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        "requirements",
                        form.requirements.filter((_, j) => j !== i),
                      )
                    }
                    className="p-2.5 text-text-muted hover:text-status-red transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {form.requirements.length < 10 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  update("requirements", [...form.requirements, ""])
                }
              >
                <Plus className="w-4 h-4" /> Add Requirement
              </Button>
            )}
            <div className="mt-4 p-3 bg-bg-elevated rounded-lg">
              <p className="text-xs text-text-muted font-medium mb-2">
                Auto-appended standard rules:
              </p>
              <ul className="text-xs text-text-muted space-y-1">
                <li>- No viewbotting or artificial view inflation</li>
                <li>- Must submit from a verified account</li>
                <li>- No reposting content from other creators</li>
                <li>- Likes and comments must be enabled</li>
              </ul>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-4">
            <p className="text-text-secondary text-sm">
              Up to 20 content links. Displayed as labeled rows in campaign
              detail.
            </p>
            {form.contentLinks.map((link, i) => (
              <div key={i} className="flex gap-2 items-start">
                <select
                  className={`${selectClass} w-40`}
                  value={link.linkType}
                  onChange={(e) => {
                    const links = [...form.contentLinks];
                    links[i] = { ...link, linkType: e.target.value };
                    update("contentLinks", links);
                  }}
                >
                  <option value="youtube">YouTube</option>
                  <option value="tiktok">TikTok</option>
                  <option value="instagram">Instagram</option>
                  <option value="google_drive">Google Drive</option>
                  <option value="frame_io">Frame.io</option>
                  <option value="google_doc">Google Doc</option>
                  <option value="external">External URL</option>
                </select>
                <input
                  className={`${inputClass} flex-1`}
                  value={link.label}
                  onChange={(e) => {
                    const links = [...form.contentLinks];
                    links[i] = { ...link, label: e.target.value };
                    update("contentLinks", links);
                  }}
                  placeholder="Label"
                />
                <input
                  className={`${inputClass} flex-1`}
                  value={link.url}
                  onChange={(e) => {
                    const links = [...form.contentLinks];
                    links[i] = { ...link, url: e.target.value };
                    update("contentLinks", links);
                  }}
                  placeholder="URL"
                />
                <button
                  type="button"
                  onClick={() =>
                    update(
                      "contentLinks",
                      form.contentLinks.filter((_, j) => j !== i),
                    )
                  }
                  className="p-2.5 text-text-muted hover:text-status-red transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
            {form.contentLinks.length < 20 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  update("contentLinks", [
                    ...form.contentLinks,
                    { linkType: "youtube", label: "", url: "" },
                  ])
                }
              >
                <Plus className="w-4 h-4" /> Add Content Link
              </Button>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-5">
            <div>
              <label className={labelClass}>Caption / Tags Instructions</label>
              <textarea
                className={`${inputClass} min-h-[80px] resize-y`}
                value={form.captionInstructions}
                onChange={(e) => update("captionInstructions", e.target.value)}
                placeholder="Instructions for captions and tags..."
              />
            </div>
            <div>
              <label className={labelClass}>
                Required Hashtags (comma-separated)
              </label>
              <input
                className={inputClass}
                value={form.requiredHashtags}
                onChange={(e) => update("requiredHashtags", e.target.value)}
                placeholder="#BeastGames, #MrBeast"
              />
              {form.requiredHashtags && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.requiredHashtags.split(",").map((tag, i) => (
                    <Badge key={i} variant="blue">
                      {tag.trim()}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div>
              <label className={labelClass}>
                Minimum Video Length (seconds)
              </label>
              <input
                type="number"
                className={inputClass}
                value={form.minVideoLength}
                onChange={(e) => update("minVideoLength", e.target.value)}
                placeholder="15"
              />
            </div>
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <p className="text-text-secondary text-sm">
              Creative prompts shown in campaign detail to guide creators.
            </p>
            {form.ideaStarters.map((idea, i) => (
              <div key={i} className="flex gap-2">
                <input
                  className={`${inputClass} flex-1`}
                  value={idea}
                  onChange={(e) => {
                    const ideas = [...form.ideaStarters];
                    ideas[i] = e.target.value;
                    update("ideaStarters", ideas);
                  }}
                  placeholder={`Idea ${i + 1}: e.g., "Spectacle: crazy moments"`}
                />
                {form.ideaStarters.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      update(
                        "ideaStarters",
                        form.ideaStarters.filter((_, j) => j !== i),
                      )
                    }
                    className="p-2.5 text-text-muted hover:text-status-red transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => update("ideaStarters", [...form.ideaStarters, ""])}
            >
              <Plus className="w-4 h-4" /> Add Idea Starter
            </Button>
          </div>
        );

      case 7:
        return (
          <div className="space-y-4">
            <p className="text-text-secondary text-sm">
              Q&A pairs displayed as accordion in campaign detail.
            </p>
            {form.faqItems.map((faq, i) => (
              <Card key={i} className="p-4 space-y-3">
                <input
                  className={inputClass}
                  value={faq.question}
                  onChange={(e) => {
                    const faqs = [...form.faqItems];
                    faqs[i] = { ...faq, question: e.target.value };
                    update("faqItems", faqs);
                  }}
                  placeholder="Question"
                />
                <textarea
                  className={`${inputClass} min-h-[60px] resize-y`}
                  value={faq.answer}
                  onChange={(e) => {
                    const faqs = [...form.faqItems];
                    faqs[i] = { ...faq, answer: e.target.value };
                    update("faqItems", faqs);
                  }}
                  placeholder="Answer"
                />
                <button
                  type="button"
                  onClick={() =>
                    update(
                      "faqItems",
                      form.faqItems.filter((_, j) => j !== i),
                    )
                  }
                  className="text-xs text-text-muted hover:text-status-red transition-colors cursor-pointer"
                >
                  Remove
                </button>
              </Card>
            ))}
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                update("faqItems", [
                  ...form.faqItems,
                  { question: "", answer: "" },
                ])
              }
            >
              <Plus className="w-4 h-4" /> Add FAQ
            </Button>
          </div>
        );

      case 8:
        return (
          <div className="space-y-5">
            <div className="flex items-center justify-between p-4 bg-bg-elevated rounded-xl">
              <div>
                <div className="font-medium text-text-primary">
                  Require Specific Sounds
                </div>
                <div className="text-sm text-text-muted">
                  TikTok and Instagram only
                </div>
              </div>
              <button
                type="button"
                onClick={() => update("requireSound", !form.requireSound)}
                className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${form.requireSound ? "bg-brand" : "bg-bg-card"}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${form.requireSound ? "translate-x-5.5" : "translate-x-0.5"}`}
                />
              </button>
            </div>
            {form.requireSound && (
              <input
                className={inputClass}
                value={form.soundUrl}
                onChange={(e) => update("soundUrl", e.target.value)}
                placeholder="TikTok sound URL or Instagram audio URL"
              />
            )}

            <div className="flex items-center justify-between p-4 bg-bg-elevated rounded-xl">
              <div>
                <div className="font-medium text-text-primary">
                  Require Application
                </div>
                <div className="text-sm text-text-muted">
                  Creators must apply before submitting
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  update("requireApplication", !form.requireApplication)
                }
                className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${form.requireApplication ? "bg-brand" : "bg-bg-card"}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${form.requireApplication ? "translate-x-5.5" : "translate-x-0.5"}`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between p-4 bg-bg-elevated rounded-xl">
              <div>
                <div className="font-medium text-text-primary">
                  Require Demographics Screenshot
                </div>
                <div className="text-sm text-text-muted">
                  Replaces description in submission form
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  update("requireDemographics", !form.requireDemographics)
                }
                className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${form.requireDemographics ? "bg-brand" : "bg-bg-card"}`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white transition-transform ${form.requireDemographics ? "translate-x-5.5" : "translate-x-0.5"}`}
                />
              </button>
            </div>

            <div>
              <label className={labelClass}>Minimum Trust Tier</label>
              <select
                className={selectClass}
                value={form.minTrustTier}
                onChange={(e) => update("minTrustTier", e.target.value)}
              >
                <option value="">No minimum</option>
                <option value="fair">Fair (40%+)</option>
                <option value="good">Good (65%+)</option>
                <option value="great">Great (80%+)</option>
                <option value="excellent">Excellent (90%+)</option>
              </select>
            </div>
          </div>
        );

      case 9:
        return (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold">Campaign Summary</h3>
            <div className="grid grid-cols-2 gap-4">
              <SummaryField label="Name" value={form.name || "—"} />
              <SummaryField label="Type" value={form.type.replace(/_/g, " ")} />
              <SummaryField label="Goal" value={form.goal.replace(/_/g, " ")} />
              <SummaryField label="Owner" value={form.ownerName || "—"} />
              <SummaryField
                label="Platforms"
                value={form.platforms.join(", ") || "—"}
              />
              <SummaryField label="Language" value={form.language} />
              <SummaryField label="Start" value={form.startDate || "—"} />
              <SummaryField label="End" value={form.endDate || "—"} />
            </div>
            {form.totalDeposit && (
              <div className="p-4 bg-bg-elevated rounded-xl space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Total Deposit</span>
                  <span className="font-medium">
                    ${Number(form.totalDeposit).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">Platform Fee (20%)</span>
                  <span className="text-status-amber">
                    ${(Number(form.totalDeposit) * 0.2).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-text-secondary">Creator Budget</span>
                  <span className="text-status-green">
                    ${(Number(form.totalDeposit) * 0.8).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-text-muted">CPM Rate</span>
                  <span>${form.cpmRate}/1K views</span>
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1">
                <Eye className="w-4 h-4" /> Preview
              </Button>
              <Button className="flex-1">Publish Campaign</Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Create Campaign</h1>
        <p className="text-text-secondary mt-1">
          Internal campaign builder — creates campaigns on behalf of brand
          partners.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setStep(i)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              i === step
                ? "bg-brand text-white"
                : i < step
                  ? "bg-status-green-bg text-status-green"
                  : "bg-bg-elevated text-text-muted"
            }`}
          >
            <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center text-[10px]">
              {i < step ? "✓" : i + 1}
            </span>
            {s}
          </button>
        ))}
      </div>

      {/* Step content */}
      <Card className="p-6 mb-6">
        <h2 className="text-lg font-semibold mb-1">{STEPS[step]}</h2>
        <p className="text-sm text-text-muted mb-6">
          Step {step + 1} of {STEPS.length}
        </p>
        {renderStep()}
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button
          variant="ghost"
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </Button>
        <Button
          onClick={() => setStep(Math.min(STEPS.length - 1, step + 1))}
          disabled={step === STEPS.length - 1}
        >
          Continue <ChevronRight className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

function SummaryField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-xs text-text-muted">{label}</div>
      <div className="text-sm font-medium capitalize">{value}</div>
    </div>
  );
}
