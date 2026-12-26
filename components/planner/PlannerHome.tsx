import Link from "next/link";
import { withFigures } from "@/lib/typography";
import { formatShortDate } from "@/lib/format";
import type { checklistSummary } from "@/lib/planner/checklist";
import { daysUntil, type guestSummary } from "@/lib/planner/guests";

/** The top of an event's own page: how long is left, and where the guests stand. */
export function PlannerHome({
  eventId,
  next,
  summary,
  checklist,
}: {
  eventId: string;
  next: { label: string; date: string } | null;
  summary: ReturnType<typeof guestSummary>;
  /** Null for anything but a wedding. */
  checklist: ReturnType<typeof checklistSummary> | null;
}) {
  const days = next ? daysUntil(next.date) : null;
  const guests = `/dashboard/events/${eventId}/guests`;
  const replied = summary.coming + summary.declined;
  return (
    <section className="plan-home" aria-label="At a glance">
      <div className="t plan-days">
        {next && days !== null ? (
          <>
            <b>{days > 0 ? withFigures(String(days)) : days === 0 ? "Today" : "Done"}</b>
            <span>{days > 0 ? `day${days === 1 ? "" : "s"} to ${next.label}` : days === 0 ? `is your ${next.label}` : `${next.label} has passed`}</span>
          </>
        ) : (
          <>
            <b>—</b>
            <span>Add a date to your invitation to see the countdown</span>
          </>
        )}
      </div>

      {summary.invited === 0 ? (
        <Link href={guests} className="t t--lift plan-start">
          <b>Start your guest list</b>
          <span>
            Paste it from Excel or add names one by one. Then send each family the invitation on
            WhatsApp and see who has not replied.
          </span>
          <span className="plan-go">Add guests →</span>
        </Link>
      ) : (
        <Link href={guests} className="t t--lift plan-guests">
          <span className="plan-line">
            <b>
              {withFigures(String(replied))} of {withFigures(String(summary.invited))}
            </b>{" "}
            replied
          </span>
          <span className="plan-bar" aria-hidden="true">
            <i className="yes" style={{ width: `${(100 * summary.coming) / summary.invited}%` }} />
            <i className="no" style={{ width: `${(100 * summary.declined) / summary.invited}%` }} />
          </span>
          <span className="plan-facts">
            <span>{withFigures(String(summary.comingPeople))} people coming</span>
            <span>{withFigures(String(summary.sent))} waiting for a reply</span>
            <span>{withFigures(String(summary.todo))} not sent yet</span>
          </span>
          {summary.unsure > 0 && (
            <span className="plan-ask">
              {withFigures(String(summary.unsure))} repl{summary.unsure === 1 ? "y needs" : "ies need"} matching to your list
            </span>
          )}
        </Link>
      )}

      {checklist && (
        <Link href={`/dashboard/events/${eventId}/checklist`} className="t t--lift plan-guests plan-check">
          <span className="plan-line">
            <b>
              {withFigures(String(checklist.done))} of {withFigures(String(checklist.total))}
            </b>{" "}
            on your checklist done
          </span>
          <span className="plan-bar" aria-hidden="true">
            <i className="yes" style={{ width: `${(100 * checklist.done) / checklist.total}%` }} />
          </span>
          {checklist.next[0] && (
            <span className="plan-facts">
              <span>
                Next: {checklist.next[0].title}
                {checklist.next[0].due && <>, by {withFigures(formatShortDate(checklist.next[0].due))}</>}
              </span>
            </span>
          )}
        </Link>
      )}
    </section>
  );
}
