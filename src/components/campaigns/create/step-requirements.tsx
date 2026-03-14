import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass, type CampaignForm, type UpdateFn } from "./form-config";

export function StepRequirements({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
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
          onClick={() => update("requirements", [...form.requirements, ""])}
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
}
