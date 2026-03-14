"use client";

import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/ui/empty-state";
import { FileVideo, Search, CheckCircle2, PartyPopper } from "lucide-react";

/**
 * Submissions page empty state: visual walkthrough when user has zero submissions.
 */
export function SubmissionsEmpty() {
  const router = useRouter();

  return (
    <EmptyState
      icon={<FileVideo className="h-6 w-6" />}
      title="No submissions yet"
      subtitle="Here's how to start earning with your clips."
      steps={[
        {
          number: 1,
          label: "Browse",
          description: "Find a campaign",
          href: "/campaigns",
        },
        {
          number: 2,
          label: "Join",
          description: "Meet requirements",
        },
        {
          number: 3,
          label: "Submit",
          description: "Paste your video link",
        },
      ]}
      action={{
        label: "Browse Campaigns",
        onClick: () => router.push("/campaigns"),
      }}
    />
  );
}

/**
 * Submissions page state when ALL submissions are approved.
 * Celebratory "all caught up" message.
 */
export function SubmissionsAllApproved() {
  const router = useRouter();

  return (
    <EmptyState
      icon={<PartyPopper className="h-6 w-6 text-status-green" />}
      title="All caught up!"
      subtitle="Every one of your submissions has been approved. Keep the momentum going!"
      action={{
        label: "Submit Another Clip",
        onClick: () => router.push("/campaigns"),
      }}
      className="bg-status-green-bg/30 rounded-xl"
    />
  );
}

/**
 * Submissions page when no results match the current filter tab (but user has submissions overall).
 */
export function SubmissionsFilterEmpty({
  filterLabel,
}: {
  filterLabel: string;
}) {
  return (
    <EmptyState
      icon={<Search className="h-6 w-6" />}
      title={`No ${filterLabel.toLowerCase()} submissions`}
      subtitle="Try selecting a different filter to see other submissions."
      compact
    />
  );
}
