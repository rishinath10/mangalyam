import Link from "next/link";

/** Moves between one event's pages. Only what exists is listed. */
export function EventTabs({
  eventId,
  current,
  wedding,
  host = true,
  money = true,
}: {
  eventId: string;
  current: "home" | "guests" | "budget" | "checklist";
  /** The checklist is written for weddings, so only a wedding shows it. */
  wedding: boolean;
  /** False for someone the planner is shared with: the event itself is not theirs. */
  host?: boolean;
  money?: boolean;
}) {
  const base = `/dashboard/events/${eventId}`;
  const tabs = [
    ...(host ? [{ id: "home", label: "Overview", href: base }] : []),
    { id: "guests", label: "Guests", href: `${base}/guests` },
    ...(money ? [{ id: "budget", label: "Budget", href: `${base}/budget` }] : []),
    ...(wedding ? [{ id: "checklist", label: "Checklist", href: `${base}/checklist` }] : []),
  ];
  return (
    <nav className="chiprow plan-tabs" aria-label="This event">
      {tabs.map((t) => (
        <Link key={t.id} href={t.href} className="chip" aria-current={t.id === current ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
