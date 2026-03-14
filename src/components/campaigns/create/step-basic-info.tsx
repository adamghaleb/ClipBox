import { Upload } from "lucide-react";
import {
  inputClass,
  selectClass,
  labelClass,
  type CampaignForm,
  type UpdateFn,
} from "./form-config";

export function StepBasicInfo({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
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
            <option value="EXISTING_CONTENT">Clip Existing Content</option>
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
            <option value="PC_PLAYER_ACQUISITION">PC Player Acquisition</option>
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
}
