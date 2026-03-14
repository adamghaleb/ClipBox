"use client";

import { useState } from "react";
import { useDB } from "@/lib/supabase/db";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { CheckCircle, XCircle, Building2, Mail } from "lucide-react";

export default function BrandApprovalsPage() {
  const users = useDB((s) => s.users);
  const approveBrand = useDB((s) => s.approveBrand);
  const rejectBrand = useDB((s) => s.rejectBrand);

  const [approveTarget, setApproveTarget] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<string | null>(null);

  // Filter users that have a pending_brand flag.
  // The User type doesn't have this field natively, but the Supabase profiles
  // table stores it as a column. We check a loose cast here for safety.
  const pendingBrands = users.filter((u) => {
    const raw = u as Record<string, unknown>;
    return raw.pending_brand === true || raw.pendingBrand === true;
  });

  const approveUser = pendingBrands.find((u) => u.id === approveTarget);
  const rejectUser = pendingBrands.find((u) => u.id === rejectTarget);

  async function handleApprove() {
    if (!approveTarget) return;
    await approveBrand(approveTarget);
    setApproveTarget(null);
  }

  async function handleReject() {
    if (!rejectTarget) return;
    await rejectBrand(rejectTarget);
    setRejectTarget(null);
  }

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          Brand Approvals
        </h1>
        <p className="mt-1 text-sm text-text-muted">
          Review and approve brand registration requests
        </p>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-3">
        <Badge variant="amber">{pendingBrands.length} pending</Badge>
      </div>

      {/* Pending List */}
      {pendingBrands.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-status-green/10 border border-status-green/20">
            <CheckCircle className="h-6 w-6 text-status-green" />
          </div>
          <h3 className="text-lg font-semibold text-text-primary">
            All caught up
          </h3>
          <p className="mt-1 text-sm text-text-muted">
            No pending brand approvals at the moment.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {pendingBrands.map((user) => {
            const raw = user as Record<string, unknown>;
            const companyName =
              (raw.company_name as string) ||
              (raw.companyName as string) ||
              user.username;
            const website =
              (raw.website as string) || (raw.brandWebsite as string) || null;

            return (
              <Card key={user.id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-purple/10 border border-status-purple/20">
                      <Building2 className="h-5 w-5 text-status-purple" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary">
                        {companyName}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-text-muted">
                        <span className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5" />
                          {user.email}
                        </span>
                        <span>@{user.username}</span>
                        {website && (
                          <a
                            href={website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-brand hover:text-brand-light transition-colors"
                          >
                            {website}
                          </a>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-text-muted">
                        Joined{" "}
                        {new Date(user.joinDate).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRejectTarget(user.id)}
                    >
                      <XCircle className="h-4 w-4" />
                      Reject
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setApproveTarget(user.id)}
                    >
                      <CheckCircle className="h-4 w-4" />
                      Approve
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Approve Confirmation */}
      <ConfirmDialog
        isOpen={!!approveTarget}
        onConfirm={handleApprove}
        onCancel={() => setApproveTarget(null)}
        title="Approve brand registration?"
        description={`This will grant ${approveUser?.username ?? "this user"} campaign owner access. They will be able to create and manage campaigns.`}
        confirmLabel="Approve Brand"
        cancelLabel="Cancel"
      />

      {/* Reject Confirmation */}
      <ConfirmDialog
        isOpen={!!rejectTarget}
        onConfirm={handleReject}
        onCancel={() => setRejectTarget(null)}
        title="Reject brand application?"
        description={`${rejectUser?.username ?? "This user"} will remain as a regular creator. They can re-apply later.`}
        confirmLabel="Reject"
        cancelLabel="Cancel"
        variant="danger"
      />
    </div>
  );
}
