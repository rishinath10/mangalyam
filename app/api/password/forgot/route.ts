import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { issuePasswordReset } from "@/lib/auth/reset";

/**
 * Asks for a password reset link.
 *
 * The answer is the same whether or not the address has an account, so the
 * form cannot be used to find out who is a customer. The link carries a random
 * token; only its hash is stored, it works once, and it lasts an hour.
 */
const LIMIT = { limit: 5, windowMs: 60 * 60_000 };
const schema = z.object({ email: z.string().email() });
const OK = { ok: true, message: "If that email has an account, a reset link is on its way." };

export async function POST(req: Request) {
  const limited = rateLimit(clientKey(req, "password-forgot"), LIMIT);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a little while." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });

  const user = await db.user.findUnique({
    where: { email: parsed.data.email.toLowerCase() },
    select: { id: true, email: true },
  });
  if (!user) return NextResponse.json(OK);

  await issuePasswordReset(user);
  return NextResponse.json(OK);
}
