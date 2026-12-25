/**
 * Spreadsheets treat a leading =, +, - or @ as a formula, so a guest could
 * put one in their name or message and have it execute when the caterer
 * opens the file. Prefixing an apostrophe keeps the value as text.
 */
export function csvCell(value: string | number | boolean | null): string {
  if (value === null) return "";
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}
