/**
 * Audit logging utility — inserts structured events into the audit_logs table.
 * Used by admin mutations to create a durable trail of who did what.
 */
import { createClient } from "@/lib/supabase/client";
import { withSupabaseRetry } from "@/lib/retry";
import { logError } from "@/lib/logger";

type AuditEventParams = {
  userId: string;
  username: string;
  action: string;
  targetType: "submission" | "campaign" | "user" | "payout" | "ticket";
  targetId: string;
  metadata?: Record<string, unknown>;
};

let _supabase: ReturnType<typeof createClient> | null = null;
function getClient() {
  if (!_supabase) _supabase = createClient();
  return _supabase;
}

export async function logAuditEvent(params: AuditEventParams): Promise<void> {
  const supabase = getClient();
  try {
    await withSupabaseRetry(async () =>
      supabase.from("audit_logs").insert({
        user_id: params.userId,
        username: params.username,
        action: params.action,
        target_type: params.targetType,
        target_id: params.targetId,
        metadata: params.metadata ?? {},
      }),
    );
  } catch (err) {
    // Audit logging should never block the caller — log and swallow
    logError("logAuditEvent", err);
  }
}
