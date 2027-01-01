import "server-only";
import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db";

/** Enough for both sets of parents, a few siblings and a planner. */
export const MAX_SHARES = 10;
const DAYS = 7;

/** Only a hash is kept, so the database alone cannot open anyone's planner. */
export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function newToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + DAYS * 86_400_000) };
}

/** What a link leads to, while it still works. */
export async function findInvite(token: string) {
  if (!/^[\w-]{43}$/.test(token)) return null;
  return db.plannerShare.findFirst({
    where: { tokenHash: hashToken(token), userId: null, expiresAt: { gt: new Date() }, event: { user: { suspendedAt: null } } },
    include: { event: { select: { id: true, userId: true, hostNames: true, eventType: true } } },
  });
}

/** The planners other families have shared with this person. */
export function sharedWith(userId: string) {
  return db.plannerShare.findMany({
    where: { userId, acceptedAt: { not: null }, event: { user: { suspendedAt: null } } },
    orderBy: { acceptedAt: "desc" },
    select: { id: true, money: true, event: { select: { id: true, hostNames: true, eventType: true } } },
  });
}
