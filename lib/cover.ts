import type { CSSProperties } from "react";

/**
 * Cover photo framing, shared by the guest page and the editor's "Adjust
 * photo" window so the two can never disagree.
 *
 * The photo is always scaled evenly to fill its box (object-fit: cover) —
 * never stretched — and `x`/`y` say which point of it stays in view. The
 * default leans towards the top, where faces usually are in a couple photo.
 */
export const DEFAULT_COVER_FOCUS = { x: 50, y: 35, zoom: 1 } as const;

export function coverFocus(x?: number | null, y?: number | null, zoom?: number | null) {
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  return {
    x: x == null ? DEFAULT_COVER_FOCUS.x : clamp(Math.round(x), 0, 100),
    y: y == null ? DEFAULT_COVER_FOCUS.y : clamp(Math.round(y), 0, 100),
    zoom: zoom == null ? DEFAULT_COVER_FOCUS.zoom : clamp(zoom, 1, 3),
  };
}

/** Style for an <img> that fills its (overflow-hidden) box with this framing. */
export function coverImgStyle(f: { x: number; y: number; zoom: number }): CSSProperties {
  return {
    objectFit: "cover",
    objectPosition: `${f.x}% ${f.y}%`,
    transformOrigin: `${f.x}% ${f.y}%`,
    transform: f.zoom > 1 ? `scale(${f.zoom})` : undefined,
  };
}
