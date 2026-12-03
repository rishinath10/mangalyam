import { settingFresh } from "@/lib/settings";

/**
 * The owner's announcement strip, set in Admin → Settings. Renders nothing
 * unless it is switched on and has text. A link, when given, makes the whole
 * strip tappable; only same-site paths and https links are followed.
 */
export async function SiteBanner() {
  const banner = await settingFresh("banner").catch(() => undefined);
  if (!banner?.enabled || !banner.text) return null;
  const href = banner.link && (/^\/(?!\/)/.test(banner.link) || /^https:\/\//.test(banner.link)) ? banner.link : null;
  const inner = (
    <>
      <span>{banner.text}</span>
      {href && <span aria-hidden="true"> →</span>}
    </>
  );
  return (
    <div className={`site-banner site-banner-${banner.tone}`} role="region" aria-label="Announcement">
      {href ? <a href={href}>{inner}</a> : <p>{inner}</p>}
    </div>
  );
}
