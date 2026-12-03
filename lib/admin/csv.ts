/** One CSV cell: quoted, and a leading = + - @ neutralised so a spreadsheet never runs it. */
export function csvCell(v: unknown): string {
  const s = v === null || v === undefined ? "" : String(v);
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** A downloadable CSV, with a BOM so Excel reads the ringgit and Tamil names correctly. */
export function csvResponse(name: string, lines: string[]): Response {
  const stamp = new Date(Date.now() + 8 * 3_600_000).toISOString().slice(0, 10);
  return new Response("﻿" + lines.join("\r\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="mangalyam-${name}-${stamp}.csv"`,
      "cache-control": "no-store",
    },
  });
}
