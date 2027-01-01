/**
 * Which pages may be counted — by our own visitor counter and by Google
 * Analytics alike. Shared by the browser and the server so the two can never
 * disagree.
 *
 * An allow-by-default rule with a short deny list, because the private
 * surfaces are few and well known: a guest's invitation (its address is a
 * semi-secret), anything signed-in, the admin, the API, and the reset page
 * and the shared-planner page (their links carry a one-time token).
 */
const PRIVATE = ["/i/", "/dashboard", "/admin", "/api", "/reset-password", "/join/"];

export function isTrackedPath(path: string): boolean {
  if (!path.startsWith("/") || path.length > 200) return false;
  return !PRIVATE.some((p) => path === p.replace(/\/$/, "") || path.startsWith(p.endsWith("/") ? p : `${p}/`) || path === p);
}
