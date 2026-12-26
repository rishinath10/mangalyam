"use client";

import { useEffect, useState } from "react";

/** A countdown that is really running, to the sample invitation's morning. */
export function LiveCountdown({ to }: { to: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const s = now === null ? null : Math.max(0, Math.floor((Date.parse(`${to}T07:30:00+08:00`) - now) / 1000));
  const parts: [string, number | null][] = [
    ["days", s === null ? null : Math.floor(s / 86400)],
    ["hrs", s === null ? null : Math.floor(s / 3600) % 24],
    ["min", s === null ? null : Math.floor(s / 60) % 60],
    ["sec", s === null ? null : s % 60],
  ];
  return (
    <div className="lp-count" aria-hidden="true">
      {parts.map(([k, v]) => (
        <span key={k}>
          <b className="num">{v === null ? "––" : String(v).padStart(2, "0")}</b>
          {k}
        </span>
      ))}
    </div>
  );
}
