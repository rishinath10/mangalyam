"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A sikku kolam down each edge of a section, drawn as the guest scrolls to it.
 *
 * A sikku kolam is one unbroken line looped around a grid of dots. This one is
 * a narrow strip three dots wide: a braid down the middle that crosses itself
 * between the centre dots, and at every crossing's widest point a small loop
 * reaching out round a side dot. It is built here from a formula rather than
 * drawn by hand, so the line really is a single closed path, and
 * stroke-dashoffset can draw it from start to end the way a hand would.
 *
 * Every number is rounded and nothing is random, so the server and the
 * browser produce the same path.
 */

const A = 5.5; // half-width of the braid
const R = 3.4; // radius of a side loop
const H = 20; // height of one eye of the braid
const PAD = 6; // room for the end loops
const r1 = (n: number) => Math.round(n * 10) / 10;

function kolamPath(eyes: number, sideLoops: boolean): { d: string; dots: [number, number][]; height: number } {
  const height = eyes * H + PAD * 2;
  const cx = A + 2 * R + 1.5; // the strip's centre line
  const pts: [number, number][] = [];
  const dots: [number, number][] = [];

  // One strand: down the strip, swinging from side to side and crossing the
  // centre line between eyes. `sign` picks which side it starts on.
  const strand = (sign: 1 | -1, down: boolean) => {
    const steps = 14;
    for (let e = 0; e < eyes; e++) {
      const k = down ? e : eyes - 1 - e;
      const y0 = PAD + k * H;
      const side = sign * (k % 2 === 0 ? 1 : -1);
      for (let s = 0; s <= steps; s++) {
        const t = down ? s / steps : 1 - s / steps;
        const y = y0 + t * H;
        pts.push([cx + side * A * Math.sin(Math.PI * t), y]);
        // At the widest point, loop out round the side dot and come back.
        if (sideLoops && s === steps / 2) {
          const ox = cx + side * (A + R);
          for (let a = 0; a <= 16; a++) {
            const ang = Math.PI + (a / 16) * Math.PI * 2;
            pts.push([ox + side * R * Math.cos(ang), y + (down ? 1 : -1) * R * Math.sin(ang)]);
          }
        }
      }
    }
  };

  // Turn at an end: the line runs on past the braid into a small round loop
  // and comes back to where it left, the way a sikku kolam closes.
  const cap = (y: number, dir: 1 | -1) => {
    const c = PAD * 0.7;
    for (let a = 1; a < 20; a++) {
      const th = (a / 20) * Math.PI * 2;
      pts.push([cx + dir * c * Math.sin(th), y + dir * (c - c * Math.cos(th))]);
    }
  };

  strand(1, true);
  cap(PAD + eyes * H, 1);
  strand(-1, false);
  cap(PAD, -1);

  for (let k = 0; k < eyes; k++) {
    const y = PAD + k * H + H / 2;
    dots.push([cx, y]);
    if (sideLoops) {
      dots.push([cx - (A + R), y], [cx + (A + R), y]);
    }
  }

  const d = "M" + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L") + "Z";
  return { d, dots: dots.map(([x, y]) => [r1(x), r1(y)]), height };
}

const WIDTH = r1(2 * (A + 2 * R + 1.5));
/** Drawn this much larger than its own units: big enough to read as a kolam on a phone. */
const SCALE = 1.5;

/**
 * One motif everywhere, the same on both edges: a long strip of seven eyes
 * with a side loop at each, so the page reads as one kolam border rather
 * than a scatter of different ones.
 */
const MOTIF = { eyes: 7, sideLoops: true } as const;

function KolamStrip({ color }: { color: string }) {
  const { eyes, sideLoops } = MOTIF;
  const { d, dots, height } = kolamPath(eyes, sideLoops);
  return (
    <svg viewBox={`0 0 ${WIDTH} ${height}`} width={r1(WIDTH * SCALE)} height={r1(height * SCALE)} aria-hidden="true">
      <g fill={color} className="art-kolam-dots">
        {dots.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={0.9} />
        ))}
      </g>
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke={color}
        strokeWidth={0.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="art-kolam-line"
      />
    </svg>
  );
}

/**
 * Wraps one section. The strips are drawn once, the first time the section
 * comes into view; a section with nothing in it gets none.
 */
export function KolamSection({
  section,
  color,
  children,
}: {
  /** Which section this wraps, so the CSS can make room where it must. */
  section: string;
  color: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // A section that rendered nothing (no gallery photos, say) is a few
    // pixels tall; a kolam there would hang over the next one.
    if (el.offsetHeight < 140) return;
    setShown(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="art-kolam-sec" data-section={section} data-drawn={drawn ? "" : undefined}>
      {shown && (
        <>
          <div className="art-kolam" data-side="left">
            <KolamStrip color={color} />
          </div>
          <div className="art-kolam" data-side="right">
            <KolamStrip color={color} />
          </div>
        </>
      )}
      {children}
    </div>
  );
}
