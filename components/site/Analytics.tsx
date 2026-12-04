"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isTrackedPath } from "@/lib/analytics/paths";
import { CONSENT_EVENT, CONSENT_KEY, trackEvent } from "@/lib/analytics/events";

type Win = Window & {
  dataLayer?: unknown[];
  gtag?: (...a: unknown[]) => void;
  __mgGaOn?: () => boolean;
  [k: `ga-disable-${string}`]: boolean | undefined;
};

function readConsent(): "granted" | "denied" | null {
  try {
    const v = localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}
function writeConsent(v: "granted" | "denied" | null) {
  try {
    if (v) localStorage.setItem(CONSENT_KEY, v);
    else localStorage.removeItem(CONSENT_KEY);
  } catch {
    // Private mode or blocked storage: the choice simply lasts for this page.
  }
}

const pathOf = (url: string | URL | null | undefined) => {
  try {
    return new URL(String(url ?? location.href), location.href).pathname;
  } catch {
    return location.pathname;
  }
};

/**
 * Loads Google Analytics after consent, and keeps it switched off on every
 * private page.
 *
 * GA's own "page changes" measurement counts the in-app navigations, so this
 * never sends page views itself. What it does is decide, before each
 * navigation reaches GA, whether GA may see it: the official
 * `ga-disable-<ID>` flag is set from the destination path inside a wrapper
 * around history.pushState/replaceState installed after GA's own, so it runs
 * first. A guest's invitation, a dashboard or the admin therefore never
 * reaches Google, even when a visitor moves there from a public page.
 */
function loadGa(id: string) {
  const w = window as unknown as Win;
  if (w.gtag) return;
  const key = `ga-disable-${id}` as const;
  const set = (path: string) => (w[key] = !isTrackedPath(path));
  set(location.pathname);
  w.__mgGaOn = () => !w[key];
  addEventListener("popstate", () => set(location.pathname));

  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });

  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  s.onload = () => {
    for (const m of ["pushState", "replaceState"] as const) {
      const orig = history[m];
      history[m] = function (this: History, data: unknown, unused: string, url?: string | URL | null) {
        set(pathOf(url));
        return orig.call(this, data, unused, url);
      } as History[typeof m];
    }
  };
  document.head.appendChild(s);
}

/**
 * Site-wide: counts the page for the admin's Visitors page (no cookie), and
 * shows the consent bar for Google Analytics on public pages.
 */
export function Analytics() {
  const path = usePathname() ?? "/";
  const first = useRef(true);
  const [ga, setGa] = useState<string | null>(null);
  const [consent, setConsent] = useState<"granted" | "denied" | null | "unknown">("unknown");

  useEffect(() => {
    setConsent(readConsent());
    const reset = () => {
      writeConsent(null);
      setConsent(null);
    };
    addEventListener(CONSENT_EVENT, reset);
    return () => removeEventListener(CONSENT_EVENT, reset);
  }, []);

  // One count per page. The first one carries where the visit came from.
  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    const params = new URLSearchParams(location.search);
    fetch("/api/track", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path,
        first: isFirst,
        referrer: isFirst ? document.referrer || null : null,
        utm: isFirst ? params.get("utm_source") || params.get("ref") || null : null,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((b: { ga?: string | null } | null) => {
        if (b && typeof b.ga !== "undefined") setGa(b.ga ?? null);
      })
      .catch(() => {});
  }, [path]);

  // GA only after "Accept", and only once a public page has been reached.
  useEffect(() => {
    if (ga && consent === "granted" && isTrackedPath(path)) loadGa(ga);
  }, [ga, consent, path]);

  // WhatsApp taps anywhere on a public page, as a GA event.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (a && /wa\.me|whatsapp\.com/.test(a.href)) trackEvent("whatsapp_click", { page: location.pathname });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  if (!ga || consent !== null || !isTrackedPath(path)) return null;

  const choose = (v: "granted" | "denied") => {
    writeConsent(v);
    // Changing a yes to a no: GA is already in the page, so start clean.
    if (v === "denied" && (window as unknown as Win).gtag) return location.reload();
    setConsent(v);
  };
  return (
    <div className="consent" role="region" aria-label="Cookie choice">
      <p>
        May we use Google Analytics cookies to see how people find Mangalyam? Invitations and your account are never
        tracked. <Link href="/privacy#cookies">Privacy</Link>
      </p>
      <div className="consent-actions">
        <button type="button" className="consent-no" onClick={() => choose("denied")}>Decline</button>
        <button type="button" className="consent-yes" onClick={() => choose("granted")}>Accept</button>
      </div>
    </div>
  );
}

/** For the privacy page: forget the choice so the bar asks again. */
export function ConsentReset() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-line btn-sm"
      onClick={() => {
        dispatchEvent(new Event(CONSENT_EVENT));
        setDone(true);
      }}
    >
      {done ? "Done — choose again in the bar below" : "Change my cookie choice"}
    </button>
  );
}
