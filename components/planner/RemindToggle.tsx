"use client";

import { useState } from "react";

/** The host's switch for emails before a payment or a step is due. Off until asked for. */
export function RemindToggle({ eventId, initial, wedding }: { eventId: string; initial: boolean; wedding: boolean }) {
  const [on, setOn] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  async function flip() {
    const next = !on;
    setOn(next);
    setSaving(true);
    setError(false);
    const res = await fetch(`/api/events/${eventId}/reminders`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ remind: next }),
    }).catch(() => null);
    if (!res?.ok) {
      setOn(!next);
      setError(true);
    }
    setSaving(false);
  }

  return (
    <div className="t digest-toggle remind">
      <div>
        <b>Email me reminders</b>
        <span>
          A week and a day before each payment you dated{wedding ? ", and every Sunday the steps due that week" : ""}.
        </span>
        {error && <span className="digest-err">Could not save that. Please try again.</span>}
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label="Email me reminders" className="digest-switch" onClick={flip} disabled={saving}>
        <i aria-hidden="true" />
      </button>
    </div>
  );
}
