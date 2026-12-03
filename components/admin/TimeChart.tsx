"use client";

import { useEffect, useRef, useState } from "react";

type Bucket = { key: string; label: string; revenue: number; signups: number; published: number; rsvps: number };

/** Validated against the white card surface (dataviz validator, light mode). */
const SERIES = [
  { key: "signups", label: "Signups", color: "#B03A55" },
  { key: "published", label: "Published", color: "#A9851A" },
  { key: "rsvps", label: "RSVPs", color: "#2E8B6A" },
] as const;
const WINE = "#7A1427";

const rm = (sen: number) => `RM ${(sen / 100).toLocaleString("en-MY", { minimumFractionDigits: sen % 100 ? 2 : 0 })}`;

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return { ref, w };
}

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

/**
 * One chart over the day buckets: revenue as an area line, or the three
 * activity series as stacked bars. Hover (or tap) shows every value for that
 * day; a table view carries the same numbers for anyone who cannot use the plot.
 */
export function TimeChart({ buckets, mode }: { buckets: Bucket[]; mode: "revenue" | "activity" }) {
  const { ref, w } = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const H = 190, padL = mode === "revenue" ? 56 : 30, padR = 8, padT = 10, padB = 24;
  const iw = w - padL - padR, ih = H - padT - padB;
  const n = buckets.length;
  const totals = buckets.map((b) => (mode === "revenue" ? b.revenue : b.signups + b.published + b.rsvps));
  const max = niceMax(Math.max(...totals, 0));
  const x = (i: number) => padL + (n === 1 ? iw / 2 : (i * iw) / (n - 1));
  const y = (v: number) => padT + ih - (v / max) * ih;
  const slot = iw / Math.max(n, 1);
  const barW = Math.max(2, Math.min(22, slot - 2));
  const every = Math.ceil(n / Math.max(2, Math.floor(iw / 70)));
  const ticks = [0, max / 2, max];

  function pick(clientX: number, el: SVGSVGElement) {
    const r = el.getBoundingClientRect();
    const px = clientX - r.left - padL;
    const i = mode === "revenue" && n > 1 ? Math.round((px / iw) * (n - 1)) : Math.floor(px / slot);
    setHover(i >= 0 && i < n ? i : null);
  }

  const linePts = buckets.map((b, i) => `${x(i)},${y(b.revenue)}`).join(" ");
  const h = hover !== null ? buckets[hover] : null;
  const hx = hover !== null ? (mode === "revenue" ? x(hover) : padL + hover * slot + slot / 2) : 0;

  return (
    <div className="tc" ref={ref}>
      {mode === "activity" && (
        <div className="tc-legend">
          {SERIES.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.label}</span>)}
        </div>
      )}
      <div className="tc-plot">
        <svg width={w} height={H} role="img" aria-label={mode === "revenue" ? "Revenue over time" : "Signups, published invitations and RSVPs over time"}
          onMouseMove={(e) => pick(e.clientX, e.currentTarget)} onMouseLeave={() => setHover(null)}
          onTouchStart={(e) => pick(e.touches[0].clientX, e.currentTarget)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke="#EFE7D8" strokeWidth={1} />
              <text x={padL - 6} y={y(t) + 4} textAnchor="end" className="tc-tick">{mode === "revenue" ? rm(t) : Math.round(t)}</text>
            </g>
          ))}
          {buckets.map((b, i) => (i % every === 0 ? (n - 1 - i >= every / 2 || i === n - 1) : i === n - 1) && (
            <text key={b.key} x={mode === "revenue" ? x(i) : padL + i * slot + slot / 2} y={H - 6} textAnchor="middle" className="tc-tick">{b.label}</text>
          ))}
          {mode === "revenue" ? (
            <>
              <polygon points={`${x(0)},${y(0)} ${linePts} ${x(n - 1)},${y(0)}`} fill={WINE} opacity={0.08} />
              <polyline points={linePts} fill="none" stroke={WINE} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            </>
          ) : (
            buckets.map((b, i) => {
              let acc = 0;
              const cx = padL + i * slot + (slot - barW) / 2;
              return (
                <g key={b.key} opacity={hover === null || hover === i ? 1 : 0.45}>
                  {SERIES.map((s) => {
                    const v = b[s.key];
                    if (!v) return null;
                    const top = y(acc + v), hgt = y(acc) - y(acc + v);
                    acc += v;
                    // 2px surface gap between stacked segments.
                    return <rect key={s.key} x={cx} y={top} width={barW} height={Math.max(1, hgt - 2)} rx={Math.min(3, barW / 2)} fill={s.color} />;
                  })}
                </g>
              );
            })
          )}
          {h && (
            <g pointerEvents="none">
              <line x1={hx} x2={hx} y1={padT} y2={padT + ih} stroke="#8A7565" strokeDasharray="3 3" strokeWidth={1} />
              {mode === "revenue" && <circle cx={hx} cy={y(h.revenue)} r={5} fill={WINE} stroke="#fff" strokeWidth={2} />}
            </g>
          )}
        </svg>
        {h && (
          <div className="tc-tip" style={{ left: Math.min(Math.max(hx, 80), w - 80) }}>
            <b>{h.label}</b>
            {mode === "revenue" ? (
              <span>{rm(h.revenue)}</span>
            ) : (
              SERIES.map((s) => <span key={s.key}><i style={{ background: s.color }} />{s.label} <b>{h[s.key]}</b></span>)
            )}
          </div>
        )}
      </div>
      <details className="tc-table">
        <summary>Show as table</summary>
        <table className="tbl">
          <thead><tr><th>Date</th>{mode === "revenue" ? <th className="r">Revenue</th> : SERIES.map((s) => <th key={s.key} className="r">{s.label}</th>)}</tr></thead>
          <tbody>
            {buckets.filter((b) => (mode === "revenue" ? b.revenue : b.signups + b.published + b.rsvps) > 0).map((b) => (
              <tr key={b.key}><td>{b.label}</td>{mode === "revenue" ? <td className="r num">{rm(b.revenue)}</td> : SERIES.map((s) => <td key={s.key} className="r num">{b[s.key]}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}

/** A ranked list as thin horizontal bars, one colour, value labelled. */
export function RankBars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (!rows.length) return <p className="dim" style={{ fontSize: ".9rem" }}>Nothing in this range yet.</p>;
  return (
    <ul className="rank">
      {rows.map((r) => (
        <li key={r.label} title={`${r.label}: ${r.value}`}>
          <span className="rank-l">{r.label}</span>
          <span className="rank-bar"><i style={{ width: `${(r.value / max) * 100}%` }} /></span>
          <span className="rank-v num">{r.value}</span>
        </li>
      ))}
    </ul>
  );
}
