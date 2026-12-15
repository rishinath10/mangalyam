import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

/**
 * Records one admin action. Written after the action succeeds, and never
 * allowed to fail it: a refund that went through must not be reported as an
 * error because the log line could not be saved.
 */
export async function audit(entry: {
  actor: string;
  action: string;
  summary: string;
  targetType?: "user" | "purchase" | "invitation" | "rsvp" | "setting" | "design" | "event" | "quote" | "vendor";
  targetId?: string;
  meta?: Prisma.InputJsonValue;
}): Promise<void> {
  try {
    await db.adminAudit.create({
      data: {
        actor: entry.actor,
        action: entry.action,
        summary: entry.summary,
        targetType: entry.targetType ?? null,
        targetId: entry.targetId ?? null,
        meta: entry.meta,
      },
    });
  } catch (err) {
    console.error("[audit] could not record", entry.action, (err as Error).message);
  }
}
