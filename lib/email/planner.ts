import "server-only";
import { db } from "@/lib/db";
import { formatShortDate } from "@/lib/format";
import { loadBudget, loadChecklist } from "@/lib/planner/access";
import { budgetSummary, rm } from "@/lib/planner/budget";
import { checklistSummary } from "@/lib/planner/checklist";
import { daysUntil, todayInMalaysia } from "@/lib/planner/guests";
import { signLink } from "@/lib/email/notify";
import { emailConfigured, sendMail, siteUrl } from "@/lib/email/send";
import { plannerReminderEmail } from "@/lib/email/templates";

const WEEK = 7;
const MAX_STEPS = 6;

/**
 * Tells hosts who asked what they wrote down for the days ahead: a dated
 * payment a week before and again the day before, and on Sundays the
 * checklist steps due in the coming week. Nothing to say, nothing sent.
 *
 * Runs with the nightly summary. The day is written on the event once its
 * email is accepted, so a second run the same night sends nothing twice, and
 * one that failed is tried again.
 */
export async function runPlannerReminders(now: Date = new Date()): Promise<{ asked: number; sent: number; failed: number }> {
  const out = { asked: 0, sent: 0, failed: 0 };
  if (!emailConfigured()) return out;
  const today = todayInMalaysia(now);
  const day = new Date(today);
  const sunday = day.getUTCDay() === 0;

  const events = await db.event.findMany({
    where: { remind: true, user: { suspendedAt: null }, OR: [{ remindedOn: null }, { remindedOn: { lt: day } }] },
    select: { id: true, hostNames: true, eventType: true, user: { select: { email: true, name: true } } },
  });
  out.asked = events.length;

  for (const e of events) {
    try {
      const { total, items } = await loadBudget(e.id);
      const payments = budgetSummary(total, items, today)
        .next.map((x) => ({ ...x, in: x.due ? daysUntil(x.due, now) : null }))
        .filter((x) => x.in === WEEK || x.in === 1)
        .sort((a, b) => a.in! - b.in!)
        .map((x) => ({
          title: x.title,
          vendor: x.vendor,
          amount: rm(x.amountSen).replace("\u00a0", " "),
          when: x.in === 1 ? "tomorrow" : `by ${formatShortDate(x.due!)}`,
        }));

      let steps: { title: string; when: string }[] = [];
      if (sunday && e.eventType === "wedding") {
        const { tasks, wedding } = await loadChecklist(e.id);
        // After the day itself nobody wants to be told to order the garlands.
        if (wedding && wedding >= today) {
          steps = checklistSummary(tasks)
            .next.filter((t) => t.due && daysUntil(t.due, now) <= WEEK)
            .slice(0, MAX_STEPS)
            .map((t) => ({ title: t.title, when: `${t.past ? "was due" : "by"} ${formatShortDate(t.due!)}` }));
        }
      }
      if (!payments.length && !steps.length) continue;

      const ok = await sendMail(
        plannerReminderEmail(
          e.user.email,
          e.user.name,
          {
            hostNames: e.hostNames,
            payments,
            steps,
            budgetUrl: siteUrl(`/dashboard/events/${e.id}/budget`),
            checklistUrl: siteUrl(`/dashboard/events/${e.id}/checklist`),
          },
          siteUrl(`/api/account/unsubscribe?e=${e.id}&s=${signLink("remind-off", e.id)}`),
        ),
      );
      if (!ok) {
        out.failed++;
        continue;
      }
      await db.event.update({ where: { id: e.id }, data: { remindedOn: day } });
      out.sent++;
    } catch (err) {
      // One family's trouble must not cost the next family theirs.
      console.error("[planner-reminders]", e.id, err);
      out.failed++;
    }
  }
  return out;
}
