import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  inputClass,
  selectClass,
  type CampaignForm,
  type UpdateFn,
} from "./form-config";

export function StepContentLinks({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
  return (
    <div className="space-y-4">
      <p className="text-text-secondary text-sm">
        Up to 20 content links. Displayed as labeled rows in campaign detail.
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
}
