"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  contactSchema,
  SUBJECT_LABELS,
  type ContactInput,
} from "@/lib/validations/contact";
import { Send, CheckCircle, Loader2 } from "lucide-react";
import { withRetry } from "@/lib/retry";

type FieldErrors = Partial<Record<keyof ContactInput, string>>;

export function ContactForm() {
  const toast = useToast();
  const [form, setForm] = useState<ContactInput>({
    name: "",
    email: "",
    subject: "general",
    message: "",
    honeypot: "",
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear error on change
    if (errors[name as keyof ContactInput]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function validate(): boolean {
    const result = contactSchema.safeParse(form);
    if (result.success) {
      setErrors({});
      return true;
    }
    const fieldErrors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0] as keyof ContactInput;
      if (!fieldErrors[field]) {
        fieldErrors[field] = issue.message;
      }
    }
    setErrors(fieldErrors);
    return false;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await withRetry(
        async () => {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(form),
          });
          if (res.status >= 500) {
            throw Object.assign(new Error("Server error"), {
              status: res.status,
            });
          }
          return res;
        },
        { maxRetries: 3, baseDelay: 1000 },
      );

      if (response.ok) {
        setIsSuccess(true);
        setForm({
          name: "",
          email: "",
          subject: "general",
          message: "",
          honeypot: "",
        });
        toast.success("Message sent! We'll get back to you soon.");
      } else {
        const data = await response.json().catch(() => ({}));
        const message =
          data.error || "Failed to send message. Please try again.";
        toast.error(message);
      }
    } catch {
      toast.error("Failed to send message. Please try again later.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isSuccess) {
    return (
      <div className="glass-card shimmer-card gradient-border rounded-2xl p-8 text-center sm:p-12">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-status-green-bg">
          <CheckCircle
            className="h-8 w-8 text-status-green"
            strokeWidth={1.5}
          />
        </div>
        <h3 className="mb-2 text-xl font-semibold text-text-primary">
          Message Sent!
        </h3>
        <p className="mb-6 text-text-secondary">
          Thanks for reaching out. We typically respond within 24 hours.
        </p>
        <Button variant="outline" onClick={() => setIsSuccess(false)}>
          Send Another Message
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-card shimmer-card gradient-border space-y-5 rounded-2xl p-6 sm:p-8"
      noValidate
    >
      {/* Honeypot — hidden from real users, bots fill it */}
      <div className="absolute -left-[9999px] opacity-0" aria-hidden="true">
        <label htmlFor="honeypot">Leave this blank</label>
        <input
          type="text"
          id="honeypot"
          name="honeypot"
          value={form.honeypot}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {/* Name */}
      <div>
        <label
          htmlFor="name"
          className="mb-1.5 block text-sm font-medium text-text-primary"
        >
          Name
        </label>
        <input
          type="text"
          id="name"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Your name"
          className={`w-full rounded-xl border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-brand/50 ${
            errors.name ? "border-status-red" : "border-border"
          }`}
        />
        {errors.name && (
          <p className="mt-1 text-xs text-status-red">{errors.name}</p>
        )}
      </div>

      {/* Email */}
      <div>
        <label
          htmlFor="email"
          className="mb-1.5 block text-sm font-medium text-text-primary"
        >
          Email
        </label>
        <input
          type="email"
          id="email"
          name="email"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          className={`w-full rounded-xl border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-brand/50 ${
            errors.email ? "border-status-red" : "border-border"
          }`}
        />
        {errors.email && (
          <p className="mt-1 text-xs text-status-red">{errors.email}</p>
        )}
      </div>

      {/* Subject */}
      <div>
        <label
          htmlFor="subject"
          className="mb-1.5 block text-sm font-medium text-text-primary"
        >
          Subject
        </label>
        <select
          id="subject"
          name="subject"
          value={form.subject}
          onChange={handleChange}
          className={`w-full rounded-xl border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-brand/50 ${
            errors.subject ? "border-status-red" : "border-border"
          }`}
        >
          {Object.entries(SUBJECT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {errors.subject && (
          <p className="mt-1 text-xs text-status-red">{errors.subject}</p>
        )}
      </div>

      {/* Message */}
      <div>
        <label
          htmlFor="message"
          className="mb-1.5 block text-sm font-medium text-text-primary"
        >
          Message
        </label>
        <textarea
          id="message"
          name="message"
          value={form.message}
          onChange={handleChange}
          placeholder="Tell us what's on your mind..."
          rows={5}
          className={`w-full resize-none rounded-xl border bg-bg-elevated px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-brand/50 ${
            errors.message ? "border-status-red" : "border-border"
          }`}
        />
        <div className="mt-1 flex items-center justify-between">
          {errors.message ? (
            <p className="text-xs text-status-red">{errors.message}</p>
          ) : (
            <span />
          )}
          <span className="text-xs text-text-muted">
            {form.message.length}/5000
          </span>
        </div>
      </div>

      {/* Submit */}
      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-full"
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send Message
          </>
        )}
      </Button>
    </form>
  );
}
