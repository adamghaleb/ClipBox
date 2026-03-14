import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { inputClass, type CampaignForm, type UpdateFn } from "./form-config";

export function StepIdeaStarters({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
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
}
