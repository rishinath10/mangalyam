import Link from "next/link";
import { COMPANY, PAY_WITH } from "@/lib/company";
import { Lock } from "@/components/site/Icons";
import { Logo } from "@/components/site/Logo";
import { withFigures } from "@/lib/typography";

// Occasions, not wedding ceremonies: the product covers seven kinds of event.
const OCCASIONS = [
  "Weddings",
  "Housewarmings",
  "Naming Ceremonies",
  "60th Birthdays",
  "Temple Consecrations",
  "Home Poojas",
];

export function SiteFooter() {
  return (
    <footer className="tone-dark border-t border-[var(--edge)]">
      <div className="foot foot--short">
        <div className="about">
          <Link href="/#top" className="nav-brand">
            <Logo tone="gold" height={30} className="foot-logo" />
            <span className="tg">Celebrations that last a lifetime</span>
          </Link>
          <p>
            E-invitations for Malaysian Indian families — weddings, naming
            ceremonies, housewarmings, temple consecrations and the community
            celebrations in between.
          </p>
        </div>

        <div className="foot-occ">
          <h4>Occasions</h4>
          <ul>
            {OCCASIONS.map((c) => (
              <li key={c}><Link href="/#ceremonies">{c}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h4>{COMPANY.brand}</h4>
          <ul>
            <li><Link href="/#designs">All designs</Link></li>
            <li><Link href="/#designs-3d">3D pop-up cards</Link></li>
            <li><Link href="/#how">How it works</Link></li>
            <li><Link href="/#pricing">Pricing</Link></li>
            <li><Link href="/vendors">Vendors</Link></li>
            <li><Link href="/#faq">FAQ</Link></li>
            <li><Link href="/create">Create an invitation</Link></li>
            <li><Link href="/login">Sign in</Link></li>
          </ul>
        </div>

        <div>
          <h4>Legal</h4>
          <ul>
            <li><Link href="/terms">Terms of Service</Link></li>
            <li><Link href="/privacy">Privacy Policy</Link></li>
            <li><Link href="/refunds">Refund Policy</Link></li>
            <li><a href={`mailto:${COMPANY.email}`}>Contact us</a></li>
          </ul>
        </div>
      </div>

      {/* Plain facts, not badges: every page is served over HTTPS, and payment
          is taken on Stripe's own page, so no card number ever reaches us. */}
      <div className="foot-safe">
        <div>
          <Lock />
          <p>
            <b>Secure website and payment</b>
            Your connection is encrypted. You pay on Stripe&rsquo;s secure page by {PAY_WITH}, and we never see
            your card or bank details.
          </p>
        </div>
      </div>

      <div className="foot-btm">
        <div>
          <span>© <span className="num">{new Date().getFullYear()}</span> {COMPANY.brand}</span>
          <span className="r">Made in Malaysia</span>
        </div>
        {/* Quiet, and at the very bottom: a customer is buying an invitation,
            not the company behind it. It still has to be findable and exact —
            the registration number is what makes the trader identifiable. */}
        <p className="foot-entity">
          {COMPANY.brand} is a brand of {COMPANY.legalName} (
          {withFigures(COMPANY.registrationNumber)}).
        </p>
      </div>
    </footer>
  );
}
