"use client";

import { useEffect, useRef, useState } from "react";
import type { InvitationJson } from "@/lib/invitation/types";

/**
 * The bar a guest keeps within thumb reach after the invitation opens: ring
 * the family, message them, find the hall, reply, and mute the music.
 *
 * It is `position: sticky` rather than `fixed` so it behaves identically in
 * the builder's phone frame and on the published page — a fixed bar escapes
 * the preview's scroll container and lands on the builder chrome.
 */

/**
 * Malaysian numbers as families type them ("012-345 6789") into the form
 * wa.me wants. The product is Malaysia-only (CLAUDE.md Section 1), so a bare
 * leading zero means +60; anything already in international form is left be.
 */
export function whatsappNumber(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8) return null;
  if (digits.startsWith("60")) return digits;
  if (digits.startsWith("0")) return `60${digits.slice(1)}`;
  return digits;
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ICONS = {
  phone:
    "M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7 2 2 0 0 1 6.5 3.5Z",
  chat: "M20.5 11.7a8 8 0 0 1-8.2 7.8 8.4 8.4 0 0 1-3.7-.85L3.5 20.5l1.9-4.9a7.7 7.7 0 0 1-1.4-4.4 8 8 0 0 1 8.3-7.7 8 8 0 0 1 8.2 7.7Z",
  pin: "M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  reply: "M3.5 6.5h17v11h-17z M3.5 7l8.5 6 8.5-6",
  music: "M9 18V5l10-2v13 M6.5 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M16.5 18.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  mute: "M9 18V5l10-2v13 M6.5 20.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z M3 3l18 18",
} as const;

type Contact = InvitationJson["contacts"][number];
type Pick = "call" | "whatsapp";

const telHref = (phone: string) => `tel:${phone.replace(/\s/g, "")}`;

export function ActionBar({
  invitation,
  musicAvailable,
  playing,
  onToggleMusic,
}: {
  invitation: InvitationJson;
  musicAvailable: boolean;
  playing: boolean;
  onToggleMusic: () => void;
}) {
  const { contacts, event, rsvp } = invitation;
  const callable = contacts;
  const chattable = contacts.filter((c) => whatsappNumber(c.phone));
  // With two people a tap first asks who; with one it rings straight away,
  // exactly as before.
  const [picking, setPicking] = useState<Pick | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!picking) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPicking(null);
    const onDown = (e: PointerEvent) => {
      if (bar.current && !bar.current.contains(e.target as Node)) setPicking(null);
    };
    addEventListener("keydown", onKey);
    addEventListener("pointerdown", onDown);
    return () => {
      removeEventListener("keydown", onKey);
      removeEventListener("pointerdown", onDown);
    };
  }, [picking]);

  const label = (c: Contact) => c.name || c.phone;
  const options = picking === "call" ? callable : picking === "whatsapp" ? chattable : [];

  return (
    <div className="inv-bar" ref={bar}>
      {picking && options.length > 1 && (
        <div className="inv-bar-pick" role="menu" aria-label={picking === "call" ? "Who to call" : "Who to message"}>
          {options.map((c, i) => (
            <a
              key={i}
              role="menuitem"
              className="inv-bar-pick-item"
              href={picking === "call" ? telHref(c.phone) : `https://wa.me/${whatsappNumber(c.phone)}`}
              {...(picking === "whatsapp" ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onClick={() => setPicking(null)}
            >
              <Icon path={picking === "call" ? ICONS.phone : ICONS.chat} />
              <span>
                <b>{picking === "call" ? "Call" : "WhatsApp"} {label(c)}</b>
                {c.name && <small>{c.phone}</small>}
              </span>
            </a>
          ))}
        </div>
      )}
      <nav className="inv-bar-inner" aria-label="Invitation actions">
        {callable.length === 1 && (
          <a className="inv-bar-btn" aria-label={callable[0].name ? `Call ${callable[0].name}` : "Call"} href={telHref(callable[0].phone)}>
            <Icon path={ICONS.phone} />
            <span>Call</span>
          </a>
        )}
        {callable.length > 1 && (
          <button type="button" className="inv-bar-btn" aria-haspopup="menu" aria-expanded={picking === "call"}
            onClick={() => setPicking(picking === "call" ? null : "call")}>
            <Icon path={ICONS.phone} />
            <span>Call</span>
          </button>
        )}
        {chattable.length === 1 && (
          <a
            className="inv-bar-btn"
            href={`https://wa.me/${whatsappNumber(chattable[0].phone)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon path={ICONS.chat} />
            <span>WhatsApp</span>
          </a>
        )}
        {chattable.length > 1 && (
          <button type="button" className="inv-bar-btn" aria-haspopup="menu" aria-expanded={picking === "whatsapp"}
            onClick={() => setPicking(picking === "whatsapp" ? null : "whatsapp")}>
            <Icon path={ICONS.chat} />
            <span>WhatsApp</span>
          </button>
        )}
        {event.mapLink && (
          <a
            className="inv-bar-btn"
            href={event.mapLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon path={ICONS.pin} />
            <span>Directions</span>
          </a>
        )}
        {rsvp.enabled && (
          <a className="inv-bar-btn" href="#rsvp">
            <Icon path={ICONS.reply} />
            <span>Reply</span>
          </a>
        )}
        {musicAvailable && (
          <button
            type="button"
            className="inv-bar-btn"
            onClick={onToggleMusic}
            aria-pressed={playing}
          >
            <Icon path={playing ? ICONS.music : ICONS.mute} />
            <span>{playing ? "Music" : "Muted"}</span>
          </button>
        )}
      </nav>
    </div>
  );
}
