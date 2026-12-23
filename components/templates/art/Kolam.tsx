"use client";

import { useEffect, useMemo, useRef, useState } from "react";

/**
 * A diamond pulli kolam beside each section, drawn line by line as the guest
 * scrolls to it — the arrangement the host asked for: one kolam per section,
 * alternating left and right, set half off the edge of the page.
 *
 * The kolam is a real sikku: dots on a square grid inside a diamond, lines
 * weaving diagonally between them and looping round every dot on the edge,
 * empty teardrops at the four tips and an open centre. It is generated from
 * that rule rather than traced by hand, so every line closes on itself and
 * stroke-dashoffset can draw each one from start to finish.
 *
 * Built in the browser after mount (the section is only decorated once it is
 * on screen), so server and client never have to agree on a float.
 */

export function sikku(dotSet: Set<string>, unit: number): string[] {
  const has = (i: number, j: number) => dotSet.has(`${i},${j}`);
  const valid = (x: number, y: number) => {
    if (Number.isInteger(x) && !Number.isInteger(y)) return has(x, y - 0.5) && has(x, y + 0.5);
    if (!Number.isInteger(x) && Number.isInteger(y)) return has(x - 0.5, y) && has(x + 0.5, y);
    return false;
  };
  const starts: [number, number][] = [];
  for (const k of dotSet) {
    const [i, j] = k.split(",").map(Number);
    if (valid(i + 0.5, j)) starts.push([i + 0.5, j]);
    if (valid(i, j + 0.5)) starts.push([i, j + 0.5]);
  }
  const seen = new Set<string>();
  const K = (x: number, y: number, vx: number, vy: number) => `${x},${y},${vx},${vy}`;
  const curves: [number, number][][] = [];
  for (const [sx, sy] of starts) for (const [dx, dy] of [[.5, .5], [.5, -.5], [-.5, .5], [-.5, -.5]]) {
    if (seen.has(K(sx, sy, dx, dy))) continue;
    let x = sx, y = sy, vx = dx, vy = dy;
    const out: [number, number][] = [];
    for (let g = 0; g < 4000; g++) {
      seen.add(K(x, y, vx, vy));
      out.push([x, y]);
      let nx = x + vx, ny = y + vy;
      if (!valid(nx, ny)) {
        // The dot whose diamond has both P and the missing corner on it.
        // The dot adjacent to both P and the missing corner.
        const centre = [Number.isInteger(nx) ? nx : x, Number.isInteger(ny) ? ny : y];
        const px = x - centre[0], py = y - centre[1]; // radius vector of P
        // rotation sense from P to the missing corner
        const qx = nx - centre[0], qy = ny - centre[1];
        const sense = px * qy - py * qx > 0 ? 1 : -1;
        const rot = (a: number, b: number): [number, number] => (sense > 0 ? [-b, a] : [b, -a]);
        let [ax, ay] = [qx, qy];
        let prev: [number, number] = [qx, qy];
        let guard = 0;
        while (!valid(centre[0] + ax, centre[1] + ay) && guard++ < 4) { prev = [ax, ay]; [ax, ay] = rot(ax, ay); }
        // arc from P round the outside of the dot to the vertex we reach
        const a0 = Math.atan2(py, px);
        const turns = guard + 1; // quarter turns travelled
        for (let s = 1; s < turns * 8; s++) {
          const a = a0 + sense * (Math.PI / 2) * (s / 8);
          const bulge = 1 + 0.32 * Math.sin(Math.PI * s / (turns * 8));
          out.push([centre[0] + 0.5 * bulge * Math.cos(a), centre[1] + 0.5 * bulge * Math.sin(a)]);
        }
        nx = centre[0] + ax; ny = centre[1] + ay;
        // leave along the last side of the dot's diamond
        vx = (ax - prev[0]) > 0 ? .5 : -.5;
        vy = (ay - prev[1]) > 0 ? .5 : -.5;
        x = nx; y = ny;
        // continue straight from the vertex we arrived at
        if (seen.has(K(x, y, vx, vy))) break;
        continue;
      }
      x = nx; y = ny;
      if (seen.has(K(x, y, vx, vy))) break;
    }
    if (out.length > 2) curves.push(out);
  }
  // Bow each straight run between two midpoints away from the dot it wraps,
  // so every dot sits in a round loop and the crossings pinch, as drawn by hand.
  const isMid = ([x, y]: [number, number]) => Number.isInteger(x * 2) && Number.isInteger(y * 2) && Number.isInteger(x) !== Number.isInteger(y);
  const bowed = curves.map((c) => {
    const o: [number, number][] = [];
    for (let i = 0; i < c.length; i++) {
      const a = c[i], b = c[(i + 1) % c.length];
      o.push(a);
      if (!isMid(a) || !isMid(b) || Math.abs(Math.hypot(b[0] - a[0], b[1] - a[1]) - Math.SQRT1_2) > 1e-6) continue;
      const dot = [Number.isInteger(a[0]) ? a[0] : b[0], Number.isInteger(a[1]) ? a[1] : b[1]];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const ctrl = [m[0] + (m[0] - dot[0]) * 0.38, m[1] + (m[1] - dot[1]) * 0.38];
      for (let t = 1; t < 8; t++) {
        const u = t / 8, w = 1 - u;
        o.push([w * w * a[0] + 2 * w * u * ctrl[0] + u * u * b[0], w * w * a[1] + 2 * w * u * ctrl[1] + u * u * b[1]]);
      }
    }
    return o;
  });
  const r1 = (v: number) => Math.round(v * unit * 10) / 10;
  return bowed.map((c) => "M" + c.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L") + "Z");
}

/** Their diamond: dots with |i|+|j| <= n, the four tips and the centre left empty. */
export function diamondDots(n: number): Set<string> {
  const s = new Set<string>();
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.abs(i) + Math.abs(j) <= n) s.add(`${i},${j}`);
  return s;
}


const SIZE = 3; // dots from the centre to a tip
const UNIT = 20;

function useKolam() {
  return useMemo(() => {
    const set = diamondDots(SIZE);
    const paths = sikku(set, UNIT);
    // The tips and the centre are drawn as open loops, without a dot.
    const dots = [...set]
      .map((k) => k.split(",").map(Number) as [number, number])
      .filter(([i, j]) => !(i === 0 && j === 0) && !(Math.abs(i) + Math.abs(j) === SIZE && (i === 0 || j === 0)))
      .map(([i, j]) => [i * UNIT, j * UNIT] as const);
    return { paths, dots, half: (SIZE + 1) * UNIT };
  }, []);
}

function DiamondKolam({ color }: { color: string }) {
  const { paths, dots, half } = useKolam();
  return (
    <svg viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} aria-hidden="true">
      <g fill={color} className="art-kolam-dots">
        {dots.map(([x, y], i) => (
          // The dots go down first, one after another, as a kolam is begun.
          <circle key={i} cx={x} cy={y} r={1.7} style={{ "--i": i } as React.CSSProperties} />
        ))}
      </g>
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          pathLength={1}
          fill="none"
          stroke={color}
          strokeWidth={1.3}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="art-kolam-line"
          // Then the lines, one at a time, each overlapping the last a little.
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
    </svg>
  );
}

/** Where one kolam sits, when a design places them by hand. */
export interface KolamSpot {
  /** The section key it belongs to ("couple", "schedule", …). */
  section: string;
  /** Which of that section's parts to sit beside (the couple key holds the
   *  message, the parents and the stars); 0 by default. */
  part?: number;
  side: "left" | "right";
  /** Pixels up (negative) or down from the top of that part. */
  offset?: number;
  /** Width in pixels; the default scales with the page. */
  size?: number;
  /** How much of it sits off the edge of the page, 0–1 (default about a third). */
  hide?: number;
  /** Sit just above or just below that part's words, `gap` pixels away. */
  around?: "above" | "below";
  gap?: number;
}

/** One kolam, drawn the first time it comes into view and always to the end. */
function KolamPiece({ side, color, style }: { side: "left" | "right"; color: string; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="art-kolam" data-side={side} data-drawn={drawn ? "" : undefined} style={style}>
      <DiamondKolam color={color} />
    </div>
  );
}

/**
 * Wraps one section. With no spots, one kolam beside it, alternating sides
 * among the sections actually showing. With spots, exactly those: a design
 * that knows where its empty space is places them there.
 */
export function KolamSection({
  section,
  side,
  color,
  spots,
  children,
}: {
  /** Which section this wraps, so the CSS can make room where it must. */
  section: string;
  side: "left" | "right";
  color: string;
  spots?: KolamSpot[];
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [placed, setPlaced] = useState(side);
  const [tops, setTops] = useState<number[]>([]);

  useEffect(() => {
    setMounted(true);
    const el = ref.current;
    if (!el) return;
    if (!spots) {
      // Alternate among the sections actually showing, so an empty one (no
      // gallery photos, say) never puts two kolams on the same side in a row.
      const shown = [...(el.parentElement?.querySelectorAll<HTMLElement>(":scope > .art-kolam-sec") ?? [])].filter(
        (s) => s.querySelector(":scope > section"),
      );
      const at = shown.indexOf(el);
      if (at >= 0) setPlaced(at % 2 ? "right" : "left");
      return;
    }
    // Each placed kolam hangs from the top of its part of the section, which
    // moves as the host types; re-measured whenever the section changes size.
    // The words of one part, in pixels from the top of this wrapper — their
    // settled place in the layout, not where an entrance animation has them
    // mid-slide (offsets ignore transforms; bounding rects do not).
    const within = (n: HTMLElement) => {
      let y = 0;
      let cur: HTMLElement | null = n;
      while (cur && cur !== el) {
        y += cur.offsetTop;
        cur = cur.offsetParent as HTMLElement | null;
      }
      return y;
    };
    const wordsOf = (part: HTMLElement) => {
      const nodes = [...part.querySelectorAll<HTMLElement>("h1,h2,h3,p,blockquote,dl,ol,ul,figure")].filter(
        (n) => n.offsetHeight > 0,
      );
      if (!nodes.length) return { top: part.offsetTop, bottom: part.offsetTop + part.offsetHeight };
      return {
        top: Math.min(...nodes.map(within)),
        bottom: Math.max(...nodes.map((n) => within(n) + n.offsetHeight)),
      };
    };
    const measure = () => {
      const parts = [...el.querySelectorAll<HTMLElement>(":scope > section")];
      const next: number[] = [];
      for (const s of spots) {
        const part = parts[s.part ?? 0];
        if (!part) { next.push(0); continue; }
        const size = s.size ?? el.querySelector<HTMLElement>(".art-kolam")?.offsetHeight ?? 150;
        const gap = s.gap ?? 16;
        const words = wordsOf(part);
        if (s.around === "above") { next.push(words.top - gap - size); continue; }
        if (s.around === "below") {
          // Make room underneath when the next words come too soon, so the
          // kolam keeps the same distance from the text above and below it.
          const after = parts[(s.part ?? 0) + 1];
          if (after) {
            const already = parseFloat(part.dataset.kolamRoom ?? "0");
            const space = wordsOf(after).top - already - words.bottom;
            const want = Math.max(0, Math.ceil(gap * 2 + size - space));
            if (want !== already) {
              part.dataset.kolamRoom = String(want);
              part.style.marginBottom = want ? `${want}px` : "";
            }
          }
          next.push(words.bottom + gap);
          continue;
        }
        next.push(part.offsetTop + (s.offset ?? 0));
      }
      setTops(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [spots]);

  return (
    <div ref={ref} className="art-kolam-sec" data-section={section} data-side={spots ? undefined : placed}>
      {mounted &&
        (spots ? (
          spots.map((s, i) => (
            <KolamPiece
              key={i}
              side={s.side}
              color={color}
              style={
                {
                  top: tops[i] ?? 0,
                  ...(s.size ? { width: s.size } : {}),
                  ...(s.hide !== undefined ? { "--kolam-hide": `${Math.round(s.hide * 100)}%` } : {}),
                } as React.CSSProperties
              }
            />
          ))
        ) : (
          <KolamPiece side={placed} color={color} />
        ))}
      {children}
    </div>
  );
}
