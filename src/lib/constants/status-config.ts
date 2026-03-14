import type { SubmissionStatus } from "@/types";

/** Badge configuration for submission statuses */
export const submissionStatusConfig: Record<
  SubmissionStatus,
  { label: string; variant: "green" | "amber" | "red" | "blue" | "gray" }
> = {
  PENDING_REVIEW: { label: "Pending Review", variant: "amber" },
  APPROVED: { label: "Approved", variant: "green" },
  REJECTED: { label: "Rejected", variant: "red" },
  FLAGGED: { label: "Flagged", variant: "red" },
};

/** Badge configuration for payout statuses */
export const payoutStatusConfig: Record<
  string,
  { label: string; variant: "green" | "amber" | "red" | "gray" }
> = {
  COMPLETED: { label: "Completed", variant: "green" },
  PROCESSING: { label: "Processing", variant: "amber" },
  PENDING: { label: "Pending", variant: "gray" },
  FAILED: { label: "Failed", variant: "red" },
};
