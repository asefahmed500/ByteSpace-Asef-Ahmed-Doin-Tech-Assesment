import { connectDB } from "@/lib/db/connect";
import { AuditLog } from "@/lib/db/models";

export type AuditInput = {
  actorId?: string | null;
  action: string;
  entityType?: string;
  entityId?: string;
  meta?: Record<string, unknown>;
  ip?: string;
};

/**
 * Append an audit record. Auditing must never break the primary operation,
 * so failures are logged and swallowed.
 */
export async function recordAudit(input: AuditInput): Promise<void> {
  try {
    await connectDB();
    await AuditLog.create({
      actorId: input.actorId ?? null,
      action: input.action,
      entityType: input.entityType ?? "",
      entityId: input.entityId ?? "",
      meta: input.meta ?? {},
      ip: input.ip ?? "",
    });
  } catch (error) {
    console.error("[audit] failed to record", input.action, error);
  }
}
