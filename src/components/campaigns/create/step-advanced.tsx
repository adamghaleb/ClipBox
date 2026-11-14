import {
  inputClass,
  selectClass,
  labelClass,
  type CampaignForm,
  type UpdateFn,
} from "./form-config";

export function StepAdvanced({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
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
            className={`w-5 h-5 rounded-full bg-white dark:bg-gray-200 transition-transform ${form.requireSound ? "translate-x-5.5" : "translate-x-0.5"}`}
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
          onClick={() => update("requireApplication", !form.requireApplication)}
          className={`w-11 h-6 rounded-full transition-colors cursor-pointer ${form.requireApplication ? "bg-brand" : "bg-bg-card"}`}
        >
          <div
            className={`w-5 h-5 rounded-full bg-white dark:bg-gray-200 transition-transform ${form.requireApplication ? "translate-x-5.5" : "translate-x-0.5"}`}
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
            className={`w-5 h-5 rounded-full bg-white dark:bg-gray-200 transition-transform ${form.requireDemographics ? "translate-x-5.5" : "translate-x-0.5"}`}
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
}
