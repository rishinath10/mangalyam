/**
 * How wide the longest word of a name is, in ems, so a cover can print it at
 * the largest size that still keeps it whole: "Hemachandran" on one line, not
 * "Hemachan / dran". Worked out from the letters rather than measured on the
 * page, so the server already sends the right size and nothing jumps.
 *
 * Hundredths of an em, the widest of our three display faces for each letter.
 */
const WIDTHS: Record<string, number> = {
  a: 53, b: 58, c: 50, d: 60, e: 54, f: 36, g: 58, h: 62, i: 32, j: 28, k: 52, l: 30, m: 90,
  n: 63, o: 60, p: 58, q: 58, r: 41, s: 41, t: 38, u: 62, v: 50, w: 80, x: 52, y: 50, z: 47,
  A: 71, B: 62, C: 71, D: 76, E: 62, F: 54, G: 79, H: 84, I: 37, J: 46, K: 67, L: 55, M: 102,
  N: 83, O: 81, P: 60, Q: 81, R: 68, S: 52, T: 64, U: 79, V: 78, W: 109, X: 84, Y: 72, Z: 67,
  "\u00a0": 25, "/": 45, ".": 21, "'": 18, "’": 18, "-": 41,
};

/**
 * Keeps "s/o Rajagopalan" together, so a name that needs two lines breaks
 * before the "s/o" and never after it. The same for d/o, a/l and a/p.
 */
export function keepParentage(name: string): string {
  return name.replace(/(^|\s)([sd]\/o|a\/[lp])\s+/gi, "$1$2\u00a0");
}

export function longestWordEms(name: string): number {
  // A space that must not break is part of its word.
  const widths = keepParentage(name).split(/[^\S\u00a0]+/).map((word) => [...word].reduce((sum, ch) => sum + (WIDTHS[ch] ?? 100), 0));
  // A hair over, so rounding never tips the last letter onto its own line.
  return Math.max(100, ...widths) / 98;
}
