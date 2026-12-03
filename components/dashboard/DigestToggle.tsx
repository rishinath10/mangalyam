"use client";

import { useState } from "react";

/** The host's switch for the once-a-day email summary of new replies. */
export function DigestToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  async function flip() {
    const next = !on;
    setOn(next);
    setSaving(true);
    setError(false);
    const res = await fetch("/api/account/notifications", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ rsvpDigest: next }),
    }).catch(() => null);
    if (!res?.ok) {
      setOn(!next);
      setError(true);
    }
    setSaving(false);
  }

  return (
    <div className="t digest-toggle">
      <div>
        <b>Morning summary of replies</b>
        <span>
          {on
            ? "Each morning at 8 am we email you who replied the day before. Nothing is sent on quiet days."
            : "Off. Replies are still saved here in your dashboard."}
        </span>
        {error && <span className="digest-err">Could not save that. Please try again.</span>}
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label="Morning summary of replies" className="digest-switch" onClick={flip} disabled={saving}>
        <i aria-hidden="true" />
      </button>
    </div>
  );
}
