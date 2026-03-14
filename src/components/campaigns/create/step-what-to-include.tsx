import { Badge } from "@/components/ui/badge";
import {
  inputClass,
  labelClass,
  type CampaignForm,
  type UpdateFn,
} from "./form-config";

export function StepWhatToInclude({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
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
        <label className={labelClass}>Minimum Video Length (seconds)</label>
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
}
