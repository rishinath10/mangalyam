import { db } from "@/lib/db";
import { verifyLink } from "@/lib/email/notify";
import { COMPANY } from "@/lib/company";

/**
 * One-click "stop these summaries" from the email footer. Signed per user, so
 * it needs no sign-in and cannot be used to switch off anyone else's.
 */
export const dynamic = "force-dynamic";

const page = (title: string, body: string) =>
  new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;background:#190409;font-family:Georgia,serif;color:#F3E9D8;display:grid;place-items:center;min-height:100vh;padding:24px;text-align:center">
<div><p><img src="/brand/logo-gold.png" width="180" alt="${COMPANY.wordmark}" style="height:auto;color:#EBD79B;letter-spacing:2px"></p><h1 style="font-weight:400">${title}</h1><p style="font-family:Helvetica,Arial,sans-serif;color:#C9B8A8;max-width:30em">${body}</p>
<p><a href="/dashboard" style="color:#EBD79B">Go to your dashboard</a></p></div></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );

export async function GET(req: Request) {
  const url = new URL(req.url);
  const u = url.searchParams.get("u") ?? "";
  const s = url.searchParams.get("s") ?? "";
  const e = url.searchParams.get("e") ?? "";
  if (e) {
    if (!/^[0-9a-f-]{36}$/i.test(e) || !verifyLink("remind-off", e, s)) {
      return page("That link did not work", "You can turn the reminders off from your budget or checklist instead.");
    }
    await db.event.updateMany({ where: { id: e }, data: { remind: false } });
    return page("Reminders are off", "We will not email you about payments or steps any more. Everything you wrote down is still in your planner, and you can turn the reminders back on there.");
  }
  if (!/^[0-9a-f-]{36}$/i.test(u) || !verifyLink("digest-off", u, s)) {
    return page("That link did not work", "You can turn the daily summary off from your dashboard instead.");
  }
  await db.user.updateMany({ where: { id: u }, data: { rsvpDigest: false } });
  return page("Daily summaries are off", "You will not get the evening summary of replies any more. Your replies are still in your dashboard, and you can turn the summary back on there.");
}
