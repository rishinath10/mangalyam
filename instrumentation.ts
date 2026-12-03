/**
 * Runs once when the server starts. Loads the admin's settings into memory
 * before the first request, so the very first visitor already sees the
 * owner's price and launch offer rather than the environment's defaults.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { loadSettings } = await import("./lib/settings");
  await loadSettings();
}
