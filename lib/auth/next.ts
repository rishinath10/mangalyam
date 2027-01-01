/**
 * Where to go after signing in. Only ever a page of ours: a link could
 * otherwise carry someone from our sign-in form to a copy of it elsewhere.
 */
export function safeNext(raw: string | null, fallback = "/dashboard"): string {
  if (!raw) return fallback;
  try {
    const url = new URL(raw, "https://mangalyam.invalid");
    return url.origin === "https://mangalyam.invalid" ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
