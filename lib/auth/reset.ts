import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db";
import { sendInBackground, siteUrl } from "@/lib/email/send";
import { passwordResetEmail } from "@/lib/email/templates";

const TTL_MS = 60 * 60_000;

/** Issues a single-use, one-hour reset link and emails it. Older unused links stop working. */
export async function issuePasswordReset(user: { id: string; email: string }): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await db.$transaction([
    db.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } }),
    db.passwordResetToken.create({ data: { userId: user.id, tokenHash, expiresAt: new Date(Date.now() + TTL_MS) } }),
  ]);
  sendInBackground(Promise.resolve(passwordResetEmail(user.email, siteUrl(`/reset-password?token=${token}`))));
}
