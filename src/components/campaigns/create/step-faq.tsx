import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { inputClass, type CampaignForm, type UpdateFn } from "./form-config";

export function StepFaq({
  form,
  update,
}: {
  form: CampaignForm;
  update: UpdateFn;
}) {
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
          update("faqItems", [...form.faqItems, { question: "", answer: "" }])
        }
      >
        <Plus className="w-4 h-4" /> Add FAQ
      </Button>
    </div>
  );
}
