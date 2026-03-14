import { type CampaignForm, type UpdateFn } from "./form-config";

export function StepPlatforms({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
  return (
    <div className="space-y-5">
      <p className="text-text-secondary text-sm">
        Select eligible submission platforms. At least one required.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {["TIKTOK", "YOUTUBE", "INSTAGRAM", "FACEBOOK"].map((platform) => (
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
        ))}
      </div>
    </div>
  );
}
