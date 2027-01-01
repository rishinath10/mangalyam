"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { COMPANY, whatsappLink } from "@/lib/company";
import { Mascot } from "@/components/mascot/Mascot";
import { Logo } from "@/components/site/Logo";
import { MobileBar, type BarTab } from "@/components/site/MobileBar";

/** The sections the header can highlight as you scroll past them. */
const LINKS = [
  { href: "/#designs", id: "designs", label: "Designs" },
  { href: "/#how", id: "how", label: "How it works" },
  { href: "/#pricing", id: "pricing", label: "Pricing" },
  { href: "/vendors", id: "vendors", label: "Vendors" },
];

/** Each occasion opens the wizard with that occasion already chosen. */
const OCCASIONS = [
  { type: "wedding", label: "Wedding", note: "Muhurtham, Nalangu, Reception" },
  { type: "naming_ceremony", label: "Naming Ceremony", note: "Welcoming a new baby" },
  { type: "housewarming", label: "Housewarming", note: "Griha Pravesham" },
  { type: "sixtieth_birthday", label: "60th Birthday", note: "Sashtiapthapoorthi" },
  { type: "temple_consecration", label: "Temple Consecration", note: "Kumbhabhishekam" },
  { type: "home_pooja", label: "Home Pooja", note: "A prayer at home" },
  { type: "community_event", label: "Community Event", note: "Deepavali open house and more" },
];

/** The four-point star that sits before the wordmark, glowing and now and then twinkling. */
function Mark() {
  return (
    <svg className="nav-mark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1.5c.5 5.2 2.3 9 10.5 10.5C14.3 13.5 12.5 17.3 12 22.5 11.5 17.3 9.7 13.5 1.5 12 9.7 10.5 11.5 6.7 12 1.5z" />
    </svg>
  );
}

/**
 * The site's header: one plain bar across the top, wine on dark pages and
 * ivory on light ones. Over the home page's photograph it has no ground until
 * the page moves. When the owner's announcement banner is showing, the bar
 * starts below it and slides up as the banner scrolls away.
 */
export function SiteNav({
  signedIn,
  theme = "dark",
  place,
  over = false,
}: {
  signedIn: boolean;
  /** Match the page underneath: the wine bar on dark pages, ivory on light ones. */
  theme?: "dark" | "light";
  /** On the dashboard the gold button offers a new invitation instead. */
  place?: "dashboard";
  /** The page opens with a full-screen scene, and the bar lies on it. */
  over?: boolean;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [occ, setOcc] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const path = usePathname();
  // The wizard and the editor keep their own buttons along the bottom.
  const bar = !path.startsWith("/create") && !path.startsWith("/dashboard/invitations");
  const tab: BarTab =
    path === "/"
      ? active === "designs" || active === "pricing"
        ? active
        : "home"
      : /^\/(dashboard|login|register|signup|forgot|reset)/.test(path)
        ? "account"
        : null;
  const navRef = useRef<HTMLElement>(null);
  const occRef = useRef<HTMLDivElement>(null);

  // Scroll: tighten the capsule, and keep it clear of the banner.
  useEffect(() => {
    const banner = document.querySelector<HTMLElement>(".site-banner");
    const onScroll = () => {
      // Over an opening scene, the bar stays clear until the scene has passed.
      const scene = over ? document.getElementById("top") : null;
      setScrolled(scrollY > (scene ? scene.offsetHeight - innerHeight : 12));
      const bh = banner?.offsetHeight ?? 0;
      const nav = navRef.current;
      if (!nav) return;
      // On phones the header belongs to the page and scrolls away with it.
      const still = getComputedStyle(nav).position === "absolute";
      nav.style.setProperty("--nav-top", `${still ? bh : Math.max(0, bh - scrollY)}px`);
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    onScroll();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
    };
  }, [over]);

  // Highlight the section in view.
  useEffect(() => {
    const els = LINKS.map((l) => document.getElementById(l.id)).filter((e): e is HTMLElement => Boolean(e));
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
          else setActive((a) => (a === e.target.id ? null : a));
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  // Full-screen menu: lock the page and close on Escape.
  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(false);
      setOcc(false);
    };
    addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      removeEventListener("keydown", onKey);
    };
  }, [menu]);

  // Occasions drop-down closes on any click outside it.
  useEffect(() => {
    if (!occ) return;
    const onDown = (e: MouseEvent) => {
      if (!occRef.current?.contains(e.target as Node)) setOcc(false);
    };
    addEventListener("mousedown", onDown);
    return () => removeEventListener("mousedown", onDown);
  }, [occ]);

  const cta =
    place === "dashboard"
      ? { href: "/create", label: "New invitation" }
      : signedIn
        ? { href: "/dashboard", label: "Dashboard" }
        : { href: "/create", label: "Create" };
  const light = theme === "light";
  const leave = () => signOut({ callbackUrl: "/" });
  const close = () => setMenu(false);

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header ref={navRef} className={`nav${light ? " nav--light" : ""}${bar ? " nav--bar" : ""}${over ? " nav--over" : ""}`} data-scrolled={scrolled ? "" : undefined}>
        <div className="nav-in">
          <Link href="/#top" className="nav-brand" aria-label={`${COMPANY.brand} — home`}>
            <Mark />
            <Logo tone={light ? "maroon" : "gold"} alt="" className="nav-logo" />
          </Link>

          <nav className="nav-links" aria-label="Site">
            <Link href="/#designs" aria-current={active === "designs" ? "true" : undefined}>Designs</Link>
            <div className="nav-occ" ref={occRef}>
              <button type="button" aria-expanded={occ} aria-controls="nav-occ-menu" onClick={() => setOcc((o) => !o)}>
                Occasions <span className="nav-caret" aria-hidden="true">▾</span>
              </button>
              <div id="nav-occ-menu" className="nav-occ-menu" data-open={occ ? "" : undefined}>
                {OCCASIONS.map((o) => (
                  <Link key={o.type} href={`/create?occasion=${o.type}`} onClick={() => setOcc(false)}>
                    <b>{o.label}</b>
                    <span>{o.note}</span>
                  </Link>
                ))}
              </div>
            </div>
            {LINKS.slice(1).map((l) => (
              <Link key={l.href} href={l.href} aria-current={active === l.id ? "true" : undefined}>
                {l.label}
              </Link>
            ))}
            {!signedIn && <Link href="/login">Sign in</Link>}
            {signedIn && (
              <button type="button" className="nav-out" onClick={leave}>
                Sign out
              </button>
            )}
          </nav>

          <Link className={cta.href === "/dashboard" ? "nav-cta nav-cta--in" : "nav-cta"} href={cta.href}>
            {cta.label} <span aria-hidden="true">→</span>
          </Link>

          <button
            type="button"
            className="nav-burger"
            aria-label={menu ? "Close menu" : "Open menu"}
            aria-expanded={menu}
            aria-controls="nav-sheet"
            onClick={() => setMenu((m) => !m)}
            data-open={menu ? "" : undefined}
          >
            <span />
          </button>
        </div>
      </header>

      <div id="nav-sheet" className={light ? "nav-sheet nav-sheet--light" : "nav-sheet"} data-open={menu ? "" : undefined} inert={!menu}>
        <div className="sheet-in">
          <div className="sheet-row sheet-acct">
            {signedIn ? (
              <>
                <Link className="btn btn-gold" href="/dashboard" onClick={close}>Your dashboard</Link>
                <button type="button" className="sheet-signin" onClick={leave}>Sign out</button>
              </>
            ) : (
              <>
                <Link className="btn btn-gold" href="/login" onClick={close}>Sign in</Link>
                <Link className="sheet-signin" href="/signup" onClick={close}>Create account</Link>
              </>
            )}
          </div>
          <nav className="sheet-links" aria-label="Site">
            {[{ href: "/#designs", label: "Designs" }, ...LINKS.slice(1), { href: "/#stars", label: "Your birth star" }].map((l, i) => (
              <Link key={l.href} href={l.href} onClick={close} style={{ transitionDelay: `${0.06 + i * 0.05}s` }}>
                {l.label}
              </Link>
            ))}
          </nav>

          <p className="sheet-kick">Occasions</p>
          <div className="sheet-occ">
            {OCCASIONS.map((o) => (
              <Link key={o.type} href={`/create?occasion=${o.type}`} onClick={close}>
                {o.label}
              </Link>
            ))}
          </div>

          <div className="sheet-foot">
            <Link className="btn btn-gold" href={place === "dashboard" ? "/create" : signedIn ? "/dashboard" : "/create"} onClick={close}>
              {place === "dashboard" ? "Start a new invitation" : signedIn ? "Your dashboard" : "Create your invitation"}
            </Link>
            <div className="sheet-row">
              {!signedIn ? (
                <Link className="sheet-signin" href="/login" onClick={close}>
                  Sign in
                </Link>
              ) : (
                <button type="button" className="sheet-signin" onClick={leave}>
                  Sign out
                </button>
              )}
              <a className="sheet-wa" href={whatsappLink("Hi Mangalyam, I have a question.")} target="_blank" rel="noopener noreferrer">
                WhatsApp us
              </a>
            </div>
          </div>
        </div>
        <Mascot pose="peek" height={120} enter="none" className="sheet-aiyer" />
      </div>

      {bar && <MobileBar current={tab} light={light} open={menu} onAccount={() => setMenu((m) => !m)} onGo={close} />}
    </>
  );
}
