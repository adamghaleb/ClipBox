import { z } from "zod";

export const contactSubjectSchema = z.enum([
  "general",
  "bug_report",
  "partnership",
  "press",
]);

export const contactSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must be 100 characters or less"),
  email: z.string().email("Please enter a valid email address"),
  subject: contactSubjectSchema,
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(5000, "Message must be 5,000 characters or less"),
  honeypot: z
    .string()
    .max(0, "This field must be empty")
    .optional()
    .default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

export const SUBJECT_LABELS: Record<ContactInput["subject"], string> = {
  general: "General Inquiry",
  bug_report: "Bug Report",
  partnership: "Partnership",
  press: "Press",
};
