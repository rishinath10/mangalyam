/* eslint-disable @next/next/no-img-element */

/**
 * The Mangalyam wordmark, drawn from the brand's own artwork
 * (public/brand/, cut from the designer's Illustrator file).
 *
 * Gold on dark grounds, where its pale highlights glow; solid maroon on
 * cream and white, where that same pale gold would disappear. An <img>
 * rather than inline SVG: the file is shared and cached across every page,
 * and its gradient needs no per-instance id juggling.
 */
const RATIO = 502 / 104;

export function Logo({
  tone = "gold",
  height = 24,
  alt = "Mangalyam",
  className,
}: {
  tone?: "gold" | "maroon";
  height?: number;
  /** Empty when a parent link already names it. */
  alt?: string;
  className?: string;
}) {
  return (
    <img
      src={tone === "gold" ? "/brand/logo-gold.svg" : "/brand/logo-maroon.svg"}
      alt={alt}
      width={Math.round(height * RATIO)}
      height={height}
      className={["logo", className].filter(Boolean).join(" ")}
      decoding="async"
    />
  );
}
