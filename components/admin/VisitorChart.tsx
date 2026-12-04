"use client";

import { useEffect, useRef, useState } from "react";

type Bucket = { key: string; label: string; visitors: number; views: number };

/** Same validated palette as the other admin charts. */
const VISITORS = "#B03A55";
const VIEWS = "#A9851A";

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const r = v / p;
  return (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * p;
}

/**
 * Visitors as bars, page views as a line over them, on one axis (views are
 * never fewer than visitors). Hover or tap a day for both numbers; the table
 * underneath carries the same figures.
 */
export function VisitorChart({ buckets }: { buckets: Bucket[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const H = 200, padL = 34, padR = 8, padT = 10, padB = 24;
  const iw = w - padL - padR, ih = H - padT - padB;
  const n = buckets.length;
  const max = niceMax(Math.max(0, ...buckets.map((b) => b.views)));
  const slot = iw / Math.max(n, 1);
  const barW = Math.max(2, Math.min(22, slot - 3));
  const cx = (i: number) => padL + i * slot + slot / 2;
  const y = (v: number) => padT + ih - (v / max) * ih;
  const every = Math.ceil(n / Math.max(2, Math.floor(iw / 70)));
  const ticks = [0, max / 2, max];
  const line = buckets.map((b, i) => `${cx(i)},${y(b.views)}`).join(" ");
  const h = hover !== null ? buckets[hover] : null;

  function pick(clientX: number, el: SVGSVGElement) {
    const i = Math.floor((clientX - el.getBoundingClientRect().left - padL) / slot);
    setHover(i >= 0 && i < n ? i : null);
  }

  return (
    <div className="tc" ref={ref}>
      <div className="tc-legend">
        <span><i style={{ background: VISITORS }} />Visitors</span>
        <span><i style={{ background: VIEWS }} />Page views</span>
      </div>
      <div className="tc-plot">
        <svg width={w} height={H} role="img" aria-label="Visitors and page views over time"
          onMouseMove={(e) => pick(e.clientX, e.currentTarget)} onMouseLeave={() => setHover(null)}
          onTouchStart={(e) => pick(e.touches[0].clientX, e.currentTarget)}>
          {ticks.map((t) => (
            <g key={t}>
              <line x1={padL} x2={w - padR} y1={y(t)} y2={y(t)} stroke="#EFE7D8" strokeWidth={1} />
              <text x={padL - 6} y={y(t) + 4} textAnchor="end" className="tc-tick">{Math.round(t)}</text>
            </g>
          ))}
          {buckets.map((b, i) => (i % every === 0 ? (n - 1 - i >= every / 2 || i === n - 1) : i === n - 1) && (
            <text key={b.key} x={cx(i)} y={H - 6} textAnchor="middle" className="tc-tick">{b.label}</text>
          ))}
          {buckets.map((b, i) => b.visitors > 0 && (
            <rect key={b.key} x={cx(i) - barW / 2} y={y(b.visitors)} width={barW} height={Math.max(1, y(0) - y(b.visitors))}
              rx={Math.min(3, barW / 2)} fill={VISITORS} opacity={hover === null || hover === i ? 0.9 : 0.4} />
          ))}
          {n > 1 && <polyline points={line} fill="none" stroke={VIEWS} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
          {h && hover !== null && (
            <g pointerEvents="none">
              <line x1={cx(hover)} x2={cx(hover)} y1={padT} y2={padT + ih} stroke="#8A7565" strokeDasharray="3 3" strokeWidth={1} />
              <circle cx={cx(hover)} cy={y(h.views)} r={4.5} fill={VIEWS} stroke="#fff" strokeWidth={2} />
            </g>
          )}
        </svg>
        {h && hover !== null && (
          <div className="tc-tip" style={{ left: Math.min(Math.max(cx(hover), 80), w - 80) }}>
            <b>{h.label}</b>
            <span><i style={{ background: VISITORS }} />Visitors <b>{h.visitors}</b></span>
            <span><i style={{ background: VIEWS }} />Page views <b>{h.views}</b></span>
          </div>
        )}
      </div>
      <details className="tc-table">
        <summary>Show as table</summary>
        <table className="tbl">
          <thead><tr><th>Date</th><th className="r">Visitors</th><th className="r">Page views</th></tr></thead>
          <tbody>
            {buckets.filter((b) => b.views > 0).map((b) => (
              <tr key={b.key}><td>{b.label}</td><td className="r num">{b.visitors}</td><td className="r num">{b.views}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
