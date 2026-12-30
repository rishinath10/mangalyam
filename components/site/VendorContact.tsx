"use client";

import { useEffect } from "react";
import {
  facebookUrl,
  handleLabel,
  instagramUrl,
  mailUrl,
  safeUrl,
  telUrl,
  tiktokUrl,
  whatsappUrl,
  type TapChannel,
} from "@/lib/vendors";
import { ChatIcon, FacebookIcon, GlobeIcon, InstagramIcon, MailIcon, PhoneIcon, TikTokIcon } from "@/components/site/VendorIcons";

type Contacts = {
  slug: string;
  name: string;
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  instagram: string | null;
  tiktok: string | null;
  facebook: string | null;
  website: string | null;
};

/** Fire-and-forget: a lost count must never slow the guest down. */
function count(slug: string, c: TapChannel | "view") {
  try {
    const url = `/api/vendors/${slug}/tap?c=${c}`;
    if (!navigator.sendBeacon?.(url)) void fetch(url, { method: "POST", keepalive: true });
  } catch {
    /* counting is best-effort */
  }
}

/** Counts one view of a vendor's page, once it has actually been shown. */
export function VendorViewCount({ slug }: { slug: string }) {
  useEffect(() => count(slug, "view"), [slug]);
  return null;
}

/** The ways to reach a vendor. Each tap is counted for their monthly numbers. */
export function VendorContact({ v }: { v: Contacts }) {
  const links: { c: TapChannel; href: string | null; label: string; sub?: string; Icon: typeof ChatIcon; main?: boolean }[] = [
    { c: "wa", href: v.whatsapp ? whatsappUrl(v.whatsapp, v.name) : null, label: "WhatsApp", sub: "Ask about dates & packages", Icon: ChatIcon, main: true },
    { c: "call", href: v.phone ? telUrl(v.phone) : null, label: "Call", sub: v.phone ?? undefined, Icon: PhoneIcon },
    { c: "ig", href: v.instagram ? instagramUrl(v.instagram) : null, label: "Instagram", sub: v.instagram ? handleLabel(v.instagram) : undefined, Icon: InstagramIcon },
    { c: "tt", href: v.tiktok ? tiktokUrl(v.tiktok) : null, label: "TikTok", sub: v.tiktok ? handleLabel(v.tiktok) : undefined, Icon: TikTokIcon },
    { c: "fb", href: v.facebook ? facebookUrl(v.facebook) : null, label: "Facebook", Icon: FacebookIcon },
    { c: "web", href: v.website ? safeUrl(v.website) : null, label: "Website", sub: v.website ? v.website.replace(/^https?:\/\//, "").replace(/\/$/, "") : undefined, Icon: GlobeIcon },
    { c: "mail", href: v.email ? mailUrl(v.email) : null, label: "Email", sub: v.email ?? undefined, Icon: MailIcon },
  ];
  const shown = links.filter((l) => l.href);
  if (!shown.length) return null;

  return (
    <div className="vnd-contact">
      {shown.map(({ c, href, label, sub, Icon, main }) => (
        <a
          key={c}
          href={href!}
          target={c === "call" || c === "mail" ? undefined : "_blank"}
          rel="noopener noreferrer nofollow"
          className={`vnd-btn${main ? " vnd-btn-main" : ""}`}
          onClick={() => count(v.slug, c)}
        >
          <Icon width={20} height={20} />
          <span>
            <b>{label}</b>
            {sub && <small>{sub}</small>}
          </span>
        </a>
      ))}
    </div>
  );
}
