/**
 * Where a visit came from, in the words the owner uses: TikTok, Instagram,
 * WhatsApp, Google… A campaign tag (?utm_source=…) wins over the referrer,
 * because WhatsApp and the TikTok app usually send no referrer at all.
 */
const NAMES: [RegExp, string][] = [
  [/tiktok/, "TikTok"],
  [/instagram|^ig$/, "Instagram"],
  [/facebook|^fb$|fb\.com|fb\.me|messenger/, "Facebook"],
  [/whatsapp|wa\.me/, "WhatsApp"],
  [/google/, "Google"],
  [/bing/, "Bing"],
  [/youtube|youtu\.be/, "YouTube"],
  [/^t\.co$|twitter|(^|\.)x\.com$/, "X"],
  [/telegram|t\.me/, "Telegram"],
  [/threads/, "Threads"],
  [/pinterest/, "Pinterest"],
  [/linkedin|lnkd/, "LinkedIn"],
  [/yahoo/, "Yahoo"],
  [/duckduckgo/, "DuckDuckGo"],
  [/chatgpt|openai/, "ChatGPT"],
];

function name(raw: string): string {
  const v = raw.toLowerCase().replace(/^www\./, "");
  for (const [re, n] of NAMES) if (re.test(v)) return n;
  return v.slice(0, 60);
}

/**
 * `null` means "not the start of a visit" (a click from one of our own pages),
 * so it is left out of the sources; "Direct" means a visit that started with
 * no referrer and no tag — typed, bookmarked, or tapped in an app.
 */
export function classifySource(input: { utm?: string | null; referrer?: string | null; host: string; first: boolean }): { source: string | null; referrer: string | null } {
  if (!input.first) return { source: null, referrer: null };
  if (input.utm) return { source: name(input.utm), referrer: null };
  if (!input.referrer) return { source: "Direct", referrer: null };
  let host: string;
  try {
    host = new URL(input.referrer).hostname.toLowerCase();
  } catch {
    return { source: "Direct", referrer: null };
  }
  const own = input.host.toLowerCase().replace(/^www\./, "");
  if (host.replace(/^www\./, "") === own) return { source: null, referrer: null };
  // Only the host is kept: a full referring URL can carry someone's search.
  return { source: name(host), referrer: host.slice(0, 120) };
}

export function deviceOf(ua: string): "mobile" | "tablet" | "desktop" {
  if (/iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua)) return "tablet";
  if (/Mobi|iPhone|iPod|Android|BlackBerry|Opera Mini|IEMobile/i.test(ua)) return "mobile";
  return "desktop";
}

export const BOT = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly|quora link|vkshare|pinterest\/|bitlybot|curl|wget|python-requests|axios|node-fetch|go-http/i;
