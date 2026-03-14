"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SubmissionRow } from "@/components/dashboard/submission-row";
import { EmptyState } from "@/components/ui/empty-state";
import { FileVideo } from "lucide-react";
import type { Submission as UISubmission } from "@/types";

const ITEMS_PER_PAGE = 10;

type SubmissionsFeedSectionProps = {
  submissions: UISubmission[];
};

export function SubmissionsFeedSection({
  submissions,
}: SubmissionsFeedSectionProps) {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(submissions.length / ITEMS_PER_PAGE);
  const paginatedSubmissions = submissions.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-text-primary">
          Submissions
        </h2>
        <Badge variant="gray">{submissions.length} total</Badge>
      </div>

      <Card className="overflow-hidden">
        {paginatedSubmissions.length > 0 ? (
          <>
            {/* Table Header */}
            <div className="grid grid-cols-[1fr_1fr_auto_auto_auto_auto] md:grid-cols-[1.5fr_1fr_0.7fr_0.7fr_0.7fr_0.7fr] items-center gap-3 px-4 py-2.5 border-b border-border bg-bg-elevated/50 text-xs text-text-secondary font-medium uppercase tracking-wider">
              <span>Video</span>
              <span>Campaign</span>
              <span>Date</span>
              <span>Status</span>
              <span className="text-right">Views</span>
              <span className="text-right">Earnings</span>
            </div>

            {/* Rows */}
            {paginatedSubmissions.map((submission) => (
              <SubmissionRow key={submission.id} submission={submission} />
            ))}
          </>
        ) : (
          <EmptyState
            icon={<FileVideo className="h-6 w-6" />}
            title="No submissions yet"
            subtitle="Submit your first video to a campaign and start earning"
            action={{
              label: "Browse Campaigns",
              onClick: () => router.push("/campaigns"),
            }}
          />
        )}
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <Button
            variant="ghost"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
          >
            Previous
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={page === currentPage ? "primary" : "ghost"}
              size="sm"
              onClick={() => setCurrentPage(page)}
              className="w-8 h-8 p-0"
            >
              {page}
            </Button>
          ))}
          <Button
            variant="ghost"
            size="sm"
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
