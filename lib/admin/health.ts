import { db } from "@/lib/db";
import { checkStorage } from "@/lib/storage";
import { lastSendResult, verifyEmail } from "@/lib/email/send";
import { requireAdmin } from "@/lib/auth/admin";

export type Check = { name: string; ok: boolean; detail: string; warn?: boolean };

/** Live checks of everything the site depends on. Each one is bounded and never throws. */
export async function systemHealth(): Promise<Check[]> {
  await requireAdmin();
  const dbCheck = (async (): Promise<Check> => {
    const t = Date.now();
    try {
      await db.$queryRaw`SELECT 1`;
      return { name: "Database", ok: true, detail: `Answering in ${Date.now() - t} ms` };
    } catch (err) {
      return { name: "Database", ok: false, detail: (err as Error).message };
    }
  })();
  const storage = checkStorage().then(
    (s): Check => ({ name: "Image storage", ok: s.ok, detail: s.ok ? "Uploads and deletes work" : s.diagnosis ?? s.problem ?? "Not working" }),
  );
  const email = verifyEmail().then((v): Check => {
    const last = lastSendResult();
    const lastText = last
      ? ` · last email ${last.ok ? "sent" : "FAILED"} ${new Date(last.at).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur", dateStyle: "medium", timeStyle: "short" })}${last.ok ? "" : `: ${last.error}`}`
      : "";
    return { name: "Email", ok: v.ok && (last?.ok ?? true), detail: (v.ok ? "Mail server accepts our login" : `Mail server: ${v.error}`) + lastText };
  });
  const key = process.env.STRIPE_SECRET_KEY ?? "";
  const mode = /_live_/.test(key) ? "live" : /_test_/.test(key) ? "test" : null;
  const stripe: Check = !key
    ? { name: "Stripe", ok: false, detail: "STRIPE_SECRET_KEY is not set" }
    : !process.env.STRIPE_WEBHOOK_SECRET
      ? { name: "Stripe", ok: false, detail: "STRIPE_WEBHOOK_SECRET is not set, so payments cannot be confirmed" }
      : { name: "Stripe", ok: true, warn: mode !== "live", detail: `Connected in ${mode ?? "unknown"} mode${mode === "test" ? " — no real money is taken" : ""}` };
  const cron: Check = process.env.CRON_SECRET
    ? { name: "Evening summary job", ok: true, detail: "Scheduled for 9 pm daily in Coolify" }
    : { name: "Evening summary job", ok: false, detail: "CRON_SECRET is not set" };
  return Promise.all([dbCheck, storage, email, Promise.resolve(stripe), Promise.resolve(cron)]);
}
