import { Motion } from "@/components/site/Motion";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { COMPANY, PAY_WITH, whatsappLink } from "@/lib/company";
import { SiteBanner } from "@/components/site/SiteBanner";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { withFigures } from "@/lib/typography";
import { EVENT_TYPES, EVENT_TYPE_BLURBS, EVENT_TYPE_LABELS } from "@/lib/events";
import { allManifestsOrCoded } from "@/lib/templates/design-store";
import { EventIcon } from "@/components/site/EventIcon";
import { TodayPanchangam } from "@/components/site/TodayPanchangam";
import { BirthStarFinder } from "@/components/site/BirthStarFinder";
import "./landing.css";
import { HomeOpener } from "@/components/site/landing/HomeOpener";
import { Story } from "@/components/site/landing/Story";
import { PhoneFold } from "@/components/site/landing/PhoneFold";
import { DesignShowcase } from "@/components/site/DesignShowcase";
import { Arrow, Tick } from "@/components/site/Icons";
import { priceSen, priceLabel } from "@/lib/pricing";
import { freeUntilLabel, paidFromLabel } from "@/lib/launch";
import { kindOf } from "@/lib/templates/kinds";
import { Reveal } from "@/components/site/Reveal";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { VendorCard } from "@/components/site/VendorCard";
import { featuredVendors } from "@/lib/vendor-store";

/**
 * One price, one invitation. There are no public tiers — anything beyond a
 * single standard invitation is a conversation, not a checkout, so it lives
 * beside the price rather than as a bigger box next to it.
 */
const INCLUDED = [
  "Every design, flat or 3D, in every colour and lettering",
  "Unlimited RSVPs and a live headcount",
  "Gallery, timeline, countdown and background music",
  "WhatsApp sharing, and edits after you publish",
  "Guest list and budget, and a checklist for weddings",
];

/** What the answers about paying depend on, so they change on the day the offer ends. */
type Offer = { price: string | null; freeUntil: string | null; paidFrom: string | null };

const faqFor = ({ price, freeUntil, paidFrom }: Offer) => [
  {
    q: "Do I have to pay before I see my invitation?",
    a: "No. Choose a design, fill in your details and open the real invitation on your phone first. " +
      (freeUntil
        ? `Publishing is free until ${freeUntil}, one invitation for each account, and it stays free after that.${price && paidFrom ? ` From ${paidFrom} it is ${price} for one invitation.` : ""}`
        : "You only pay when you publish it for your guests."),
  },
  {
    q: "How can I pay?",
    a: `With ${PAY_WITH}. You pay once for each invitation, in ringgit, and there is no subscription.`,
  },
  {
    q: "Is everything really included in one price?",
    a: "Yes. Every design, flat or 3D, with music, gallery, schedule, countdown, gift details and unlimited RSVPs. There is no premium tier and nothing to add on.",
  },
  {
    q: "What is a 3D pop-up card?",
    a: "An invitation that opens like a paper pop-up card. The guest taps the seal, the front swings open and the scene stands up: a mandapam, a rose arch, a cradle. They can drag to look around it. It opens from the same WhatsApp link, with no app. A phone that cannot show 3D gets a picture of the open card instead.",
  },
  {
    q: "Can you design and build it for us?",
    a: "Yes. Message us on WhatsApp with your ceremony and ideas, and we build the whole invitation for you — including fully custom artwork if you want it. We quote you directly.",
  },
  {
    q: "Do you do invitations for temples, associations and NGOs?",
    a: "Yes. Community events, temple festivals and volunteer drives can have custom designs, registration forms and large guest lists. Talk to us on WhatsApp and we will plan it with you.",
  },
  {
    q: "Do guests need an account to RSVP?",
    a: "No. They open the link, type their name and tap reply. Nothing to download, nothing to sign up for.",
  },
  {
    q: "Can I change details after sending the invitation?",
    a: "Yes, and the link stays the same. Edit the venue or the time and every guest who opens it sees the new version — including the ones who opened it yesterday.",
  },
  {
    q: "What if I need more than one invitation?",
    a: "A wedding often wants one per ceremony, and some families want several occasions in a season. That is a custom quote — message us and we price it directly, rather than pushing you into a package.",
  },
  {
    q: "Is this only for weddings?",
    // "Mangalyam" here is the word, not the platform — it keeps its bare
    // form on purpose. The whole answer is about what the word means.
    a: "No. Mangalyam means auspicious, not wedding. Housewarmings, naming ceremonies, sixtieth birthdays, temple consecrations, home poojas and open houses all have their own designs.",
  },
  {
    q: "Can we use Tamil on the invitation?",
    a: "Not yet. English only at launch — Tamil is the next language we add, and it needs proper typesetting rather than a machine translation.",
  },
  {
    q: "How do guests receive it?",
    a: "A WhatsApp link with a preview card showing the names, the occasion and the date, in your design’s own colours. You can also copy the link or share it any other way.",
  },
];

/** "Two", "Twenty-two" — a gallery heading counts in words, not figures. */
const ONES = [
  "No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
  "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen",
];
const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const countWord = (n: number) =>
  ONES[n] ?? (n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10].toLowerCase()}` : "") : String(n));

/**
 * Custom quotes arrive over WhatsApp, which is where this audience actually
 * replies. Set NEXT_PUBLIC_CONTACT_WHATSAPP to a number in international form
 * without symbols (e.g. 60123456789); the mailto is the fallback so the button
 * is never dead.
 */
const ORG_HREF = whatsappLink("Hi Mangalyam, we're an organisation / NGO and would like invitations or a registration page for our event.");
const CUSTOM_HREF = whatsappLink("Hi Mangalyam, I'd like you to design and build our invitation for us.");

function priceSenOrNull(): number | null {
  try {
    return priceSen();
  } catch {
    return null;
  }
}

/** What Google reads about us: who we are, what we sell, and the FAQ. */
function structuredData(sen: number | null, faq: ReturnType<typeof faqFor>) {
  const url = `https://${COMPANY.site}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${url}/#org`,
        name: COMPANY.brand,
        legalName: COMPANY.legalName,
        url,
        email: COMPANY.email,
        areaServed: "MY",
        contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: `https://wa.me/${COMPANY.whatsapp}`, availableLanguage: ["English", "Tamil", "Malay"] },
      },
      {
        "@type": "Product",
        name: "Mangalyam e-invitation",
        description: "A digital invitation for Malaysian Indian weddings and celebrations, shared on WhatsApp, with RSVPs, gallery, music and gift details included.",
        brand: { "@id": `${url}/#org` },
        ...(sen
          ? { offers: { "@type": "Offer", price: (sen / 100).toFixed(2), priceCurrency: "MYR", availability: "https://schema.org/InStock", url: `${url}/create` } }
          : {}),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
}

export default async function HomePage() {
  const session = await auth();
  const price = priceLabel();
  const freeUntil = freeUntilLabel();
  const paidFrom = paidFromLabel();
  const signedIn = Boolean(session?.user);
  const FAQ = faqFor({ price, freeUntil, paidFrom });

  // Everything a customer can actually choose, designs added from the admin
  // side included — a gallery that advertises only what is written in code
  // goes stale the first time a design is added through the screen built for
  // exactly that.
  //
  // This read is why the page must stay dynamic. It already is, because
  // `auth()` above reads cookies, and it has to remain so: there is no
  // DATABASE_URL during the Docker build, so anything Next tries to
  // prerender here would fail the deploy rather than the request.
  const designs = (await allManifestsOrCoded()).filter((d) => d.built);
  // Hidden entirely until at least one vendor is featured: an empty strip
  // on the home page reads as a business nobody works with.
  const vendors = await featuredVendors(8);
  // The phone at the top shows the first; the other two lean in beside it.
  const pick = (id: string) => designs.find((d) => d.templateId === id && d.art?.scene);
  const shown = [pick("kalyana-mandapam-01"), pick("thamarai-01"), pick("mayil-01")].flatMap((d) => d ?? []);
  const heroCards = shown.length === 3 ? shown : designs.filter((d) => d.art?.scene).slice(0, 3);
  const popups = designs.filter((d) => kindOf(d) === "popup");
  const showcase = [...designs].sort(
    (x, y) => Number(Boolean(y.art?.scene)) - Number(Boolean(x.art?.scene)),
  );

  // The sample invitation in the showcase is always a couple of months away,
  // so its countdown is running. Decided here so server and browser agree.
  const sampleDate = new Date(Date.now() + 64 * 86_400_000).toISOString().slice(0, 10);
  return (
    <>
      <Reveal />
      <Motion />
      <script
        type="application/ld+json"
        // Escaped so a "<" in any text can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(priceSenOrNull(), FAQ)).replace(/</g, "\\u003c") }}
      />
      <HomeOpener />
      <SiteBanner />
      <SiteNav signedIn={signedIn} theme="light" over />
      <WhatsAppButton />

      <div className="page-shell" id="main" tabIndex={-1}>
        {/* ---------- the headline, and the phone that tells the rest ---------- */}
        <Story designs={heroCards}>
          <h1>Indian invitations, with a wedding planner inside</h1>
          <p>Choose a design, send one link, and keep your guests, budget and checklist in one place.</p>
          <div className="story-cta">
            <Link className="btn btn-gold" href="/create">Create your invitation</Link>
            <Link className="lp-link" href="#designs">See the designs</Link>
          </div>
          <small>
            {freeUntil ? (
              <>Free until {withFigures(freeUntil)}. No payment needed.</>
            ) : (
              <>{price && <>{withFigures(price)} once. </>}{PAY_WITH}.</>
            )}
          </small>
        </Story>

        {/* ---------- designs ---------- */}
        <section className="sec tone-cream lp" id="designs">
          <div className="wrap">
            <div className="head rv">
              <h2 data-split>{`${countWord(designs.length)} designs${popups.length > 0 ? ", flat and 3D" : ""}`}</h2>
              <p>Open any of them here, just as your guests will.</p>
            </div>
            {/* Painted families lead; anything without a painting follows. */}
            <DesignShowcase
              designs={showcase}
              sampleDate={sampleDate}
            />
          </div>
        </section>

        {/* ---------- pricing ---------- */}
        <section className="sec tone-cream lp" id="pricing">
          <div className="wrap">
            <div className="lp-price rv">
              <div>
                <h2>{freeUntil ? <>Free until {withFigures(freeUntil)}</> : "One invitation, one payment"}</h2>
                {/* priceLabel() returns null until PRICE_STANDARD_SEN is set, so
                    the page stays honest before launch instead of inventing a
                    figure or crashing on a missing variable. */}
                {freeUntil ? (
                  <>
                    <b className="lp-fig num">Free</b>
                    <p>
                      One free invitation for each account. Publish it before then and it
                      stays live.{price && paidFrom && <> {price} all in from {withFigures(paidFrom)}.</>}
                    </p>
                  </>
                ) : (
                  <>
                    {price ? <b className="lp-fig num" data-countup>{price}</b> : <b className="lp-fig lp-fig--tbc">Price to be confirmed</b>}
                    <p>Pay with {PAY_WITH}. No subscription.</p>
                  </>
                )}
              </div>
              <div>
                <ul className="lp-ticks">
                  {INCLUDED.map((item) => (
                    <li key={item}><Tick /><span>{item}</span></li>
                  ))}
                </ul>
                <Link className="btn btn-gold" href="/create">Create your invitation</Link>
              </div>
            </div>

            <div className="lp-quotes rv">
              <a href={CUSTOM_HREF} target="_blank" rel="noopener noreferrer">
                <h3>We design it for you</h3>
                <p>Custom artwork, or an invitation for every ceremony.</p>
                <span>Ask for a quote <Arrow /></span>
              </a>
              <a href={ORG_HREF} target="_blank" rel="noopener noreferrer">
                <h3>Temples and associations</h3>
                <p>Your colours, registration forms and large guest lists.</p>
                <span>Ask for a quote <Arrow /></span>
              </a>
            </div>
          </div>
        </section>

        {/* ---------- featured vendors ---------- */}
        {vendors.length > 0 && (
          <section className="sec tone-cream lp" id="vendors">
            <div className="wrap">
              <div className="head lp-head-row rv">
                <h2 data-split>The people who make the day</h2>
                <Link href="/vendors" className="lp-link">See all vendors</Link>
              </div>
              <div className="vnd-strip rv">
                {vendors.map((v) => (
                  <VendorCard key={v.id} vendor={v} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ---------- occasions ---------- */}
        <section className="sec tone-cream lp" id="ceremonies">
          <div className="wrap">
            <div className="head rv"><h2 data-split>For every celebration</h2></div>
            <ul className="lp-occs rv">
              {EVENT_TYPES.map((type) => (
                <li key={type}>
                  <Link href={`/create?occasion=${type}`}>
                    <EventIcon eventType={type} className="lp-occ-ic" />
                    <span><b>{withFigures(EVENT_TYPE_LABELS[type])}</b><small>{EVENT_TYPE_BLURBS[type]}</small></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- birth star ---------- */}
        <section className="sec tone-cream lp" id="stars">
          <div className="wrap">
            <div className="head rv">
              <h2 data-split>Every celebration is timed by the stars</h2>
              <p>
                A naming ceremony is held on the baby&rsquo;s star. A sixtieth is
                celebrated when the birth star returns. Find yours here.
              </p>
            </div>
            {/* The thing a family checks before fixing a date. */}
            <div className="lp-today"><TodayPanchangam /></div>
            <PhoneFold label="Find my star">
              <BirthStarFinder />
            </PhoneFold>
          </div>
        </section>

        {/* ---------- faq ---------- */}
        <section className="sec tone-cream lp" id="faq">
          <div className="wrap lp-faq">
            <div className="rv">
              <h2 data-split>Before you start</h2>
              <p className="muted" style={{ marginTop: ".9rem" }}>
                Anything else, <a className="inline-link" href={whatsappLink("Hi Mangalyam, I have a question.")} target="_blank" rel="noopener noreferrer">ask us on WhatsApp</a>. A person answers.
              </p>
            </div>
            <div className="faq rv">
              {FAQ.slice(0, 5).map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
              <details className="lp-more">
                <summary>{FAQ.length - 5} more questions</summary>
                {FAQ.slice(5).map((f) => (
                  <details key={f.q}>
                    <summary>{f.q}</summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </details>
            </div>
          </div>
        </section>

        {/* ---------- closer ---------- */}
        <section className="tone-dark lp lp-end">
          <Image src="/img/story-mandapam.webp" alt="" fill sizes="100vw" />
          <div className="wrap rv">
            <h2 data-split>Send your next celebration as one beautiful link</h2>
            <p>
              See it on your own phone first
              {freeUntil ? `, and publish it free until ${freeUntil}.` : `. Pay only when you are ready to send it.`}
            </p>
            <Link className="btn btn-gold" href="/create">Create your invitation</Link>
          </div>
        </section>

        <SiteFooter />
      </div>
    </>
  );
}
