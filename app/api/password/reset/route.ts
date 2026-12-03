import { NextResponse } from "next/server";
import { createHash } from "crypto";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { strongPassword } from "@/lib/auth/schemas";
import { clientKey, rateLimit } from "@/lib/rate-limit";

/** Sets a new password from a reset link. The token is spent either way. */
const LIMIT = { limit: 10, windowMs: 60 * 60_000 };
const schema = z.object({ token: z.string().min(20).max(200), password: strongPassword });

export async function POST(req: Request) {
  const limited = rateLimit(clientKey(req, "password-reset"), LIMIT);
  if (!limited.ok) {
    return NextResponse.json({ error: "Too many attempts. Try again in a little while." }, { status: 429 });
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.flatten().fieldErrors.password?.[0];
    return NextResponse.json({ error: issue ?? "That link is not valid." }, { status: 400 });
  }

  const tokenHash = createHash("sha256").update(parsed.data.token).digest("hex");
  const row = await db.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!row || row.usedAt || row.expiresAt < new Date()) {
    return NextResponse.json({ error: "This link has expired or was already used. Ask for a new one." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await db.$transaction([
    db.user.update({ where: { id: row.userId }, data: { passwordHash } }),
    db.passwordResetToken.update({ where: { id: row.id }, data: { usedAt: new Date() } }),
    db.passwordResetToken.deleteMany({ where: { userId: row.userId, usedAt: null } }),
  ]);
  return NextResponse.json({ ok: true });
}
