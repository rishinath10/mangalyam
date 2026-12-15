import { Motion } from "@/components/site/Motion";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { COMPANY, whatsappLink } from "@/lib/company";
import { SiteBanner } from "@/components/site/SiteBanner";
import { Mascot } from "@/components/mascot/Mascot";
import Image from "next/image";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { withFigures } from "@/lib/typography";
import { CEREMONY_LABELS } from "@/lib/ceremonies";
import { EVENT_TYPES, EVENT_TYPE_BLURBS, EVENT_TYPE_LABELS } from "@/lib/events";
import { allManifestsOrCoded } from "@/lib/templates/design-store";
import type { TemplateManifest } from "@/lib/templates/types";
import { EventIcon } from "@/components/site/EventIcon";
import { TodayPanchangam } from "@/components/site/TodayPanchangam";
import { BirthStarFinder } from "@/components/site/BirthStarFinder";
import { DesignCard } from "@/components/site/DesignCard";
import { DesignShowcase } from "@/components/site/DesignShowcase";
import { Arrow, Tick } from "@/components/site/Icons";
import { priceSen, priceLabel } from "@/lib/pricing";
import { freeUntilLabel, paidFromLabel } from "@/lib/launch";
import { OPENING_STYLES } from "@/lib/validation";
import { Particles } from "@/components/site/Particles";
import { Reveal } from "@/components/site/Reveal";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { VendorCard } from "@/components/site/VendorCard";
import { featuredVendors } from "@/lib/vendor-store";

const STEPS = [
  {
    n: "01",
    h: "Tell us who is celebrating",
    p: "The names, the occasion, where and when. The invitation assembles itself beside you as you answer, so you always see what you are making.",
  },
  {
    n: "02",
    h: "Pick a design, make it yours",
    p: "Add your photograph, choose an accent colour and a lettering pairing, write the words in your own voice. The layout stays as it was drawn.",
  },
  {
    n: "03",
    h: "Send it, and let guests reply",
    p: "One link, straight into WhatsApp. Guests RSVP themselves and your headcount updates as they answer.",
  },
];

/**
 * One price, one invitation. There are no public tiers — anything beyond a
 * single standard invitation is a conversation, not a checkout, so it lives
 * beside the price rather than as a bigger box next to it.
 */
const INCLUDED = [
  "Every design, every accent and lettering pairing",
  "Unlimited RSVPs and a live headcount",
  "Gallery, timeline, countdown and background music",
  "WhatsApp sharing, and edits after you publish",
];

const FAQ = [
  {
    q: "Do I have to pay before I see my invitation?",
    a: "No. Choose a design, fill in your details and open the real invitation on your phone first. You only pay when you publish it for your guests.",
  },
  {
    q: "Is everything really included in one price?",
    a: "Yes. Every design, music, gallery, schedule, countdown, gift details and unlimited RSVPs are in the one price. There is no premium tier and nothing to add on.",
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
    a: "A WhatsApp link with a preview card showing the names, the occasion and your cover photograph. You can also copy the link or share it any other way.",
  },
];

/**
 * Counted, not asserted. This used to be a hardcoded 108 that multiplied
 * families by wedding ceremonies — arithmetic the pivot invalidated and
 * nobody would have noticed. It now counts what a customer actually chooses
 * between: for each design, its own palette times the lettering shortlist,
 * times the openings. Add a design or retune a palette and the headline
 * follows on its own.
 */
function distinctLooks(designs: TemplateManifest[]): number {
  return (
    designs.reduce((n, d) => n + d.accents.length * d.fontPairings.length, 0) *
    OPENING_STYLES.length
  );
}

/** "Two", "Three" — a gallery heading counts in words, not figures. */
const COUNT_WORDS = [
  "No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve",
];
const countWord = (n: number) => COUNT_WORDS[n] ?? String(n);

/**
 * Custom quotes arrive over WhatsApp, which is where this audience actually
 * replies. Set NEXT_PUBLIC_CONTACT_WHATSAPP to a number in international form
 * without symbols (e.g. 60123456789); the mailto is the fallback so the button
 * is never dead.
 */
const ORG_HREF = whatsappLink("Hi Mangalyam, we're an organisation / NGO and would like invitations or a registration page for our event.");
const CUSTOM_HREF = whatsappLink("Hi Mangalyam, I'd like you to design and build our invitation for us.");

/** What sets us apart, said plainly. */
const WHY = [
  {
    k: "See it before you pay",
    t: "Build your whole invitation, open it on your phone, show your family. You only pay when you are ready to publish.",
  },
  {
    k: "Everything included",
    t: "Music, gallery, schedule, countdown, gift details, unlimited RSVPs. One price, no premium tier holding the good parts back.",
  },
  {
    k: "Made for our ceremonies",
    t: "Muhurtham, Nalangu, Valaikappu, naming ceremonies, sixtieth birthdays, Griha Pravesham — designs and wording that know the difference.",
  },
  {
    k: "Painted, not templated",
    t: "A small set of hand-painted designs in kumkum, temple gold and Kanchipuram silk, instead of hundreds of look-alikes.",
  },
];

function priceSenOrNull(): number | null {
  try {
    return priceSen();
  } catch {
    return null;
  }
}

/** What Google reads about us: who we are, what we sell, and the FAQ. */
function structuredData(sen: number | null) {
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
        mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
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
  // Three covers for the hero: a dark one between two light ones reads as a
  // range rather than as three of the same thing.
  const painted = designs.filter((d) => d.art?.scene);
  const pick = (id: string) => painted.find((d) => d.templateId === id);
  const heroCards = [pick("thamarai-01"), pick("kalyana-mandapam-01"), pick("mayil-01")]
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  if (heroCards.length < 3) heroCards.splice(0, heroCards.length, ...painted.slice(0, 3));

  // The sample invitation in the showcase is always a couple of months away,
  // so its countdown is running. Decided here so server and browser agree.
  const sampleDate = new Date(Date.now() + 64 * 86_400_000).toISOString().slice(0, 10);
  return (
    <>
      <Particles />
      <Reveal />
      <Motion />
      <script
        type="application/ld+json"
        // Escaped so a "<" in any text can never close the script tag early.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(priceSenOrNull())).replace(/</g, "\\u003c") }}
      />
      <SiteBanner />
      <SiteNav signedIn={signedIn} />
      <WhatsAppButton />

      <div className="page-shell" id="main" tabIndex={-1}>
        {/* ---------- hero ---------- */}
        <header className="tone-dark hero" id="top">
          <div className="wrap hero-in">
            <div className="hero-copy">
              {freeUntil && (
                <p className="hero-flag">
                  <i aria-hidden="true" />
                  Free until {freeUntil}
                </p>
              )}
              <h1 data-split>
                An e-invitation for
                <em>every event you hold</em>
              </h1>
              <p className="hero-lede">
                Weddings, naming ceremonies, housewarmings, temple consecrations and
                open houses. One link, sent on WhatsApp, that opens like a card and
                counts its own replies.
              </p>
              <p className="hero-promise">Design it free. Pay only when you&rsquo;re happy.</p>
              <div className="hero-cta">
                <Link className="btn btn-gold" href="/create">
                  Create your invitation <Arrow />
                </Link>
                <Link className="hero-more" href="#designs">
                  See it open
                </Link>
              </div>
              <ul className="hero-trust" aria-label="Why families choose Mangalyam">
                <li>Try before you pay</li>
                <li>{price && !freeUntil ? `${price}, everything included` : "Everything included"}</li>
                <li>No subscription</li>
                <li>Live in minutes</li>
              </ul>
              <Mascot
                pose="namaste"
                swap="wave"
                height={190}
                className="hero-guide"
              />
            </div>

            {/* Three of the real covers, fanned like cards in a hand. Decorative
                here — the section below is where they can be opened. */}
            <div className="hero-fan" aria-hidden="true">
              {heroCards.map((design, i) => (
                <span key={design.templateId} className="hero-card" data-pos={i}>
                  <DesignCard
                    design={design}
                    coupleLine={design.eventTypes.includes("wedding") ? "Ashwin & Kalyani" : "The Kumar Family"}
                    ceremonyLabel={
                      design.eventTypes.includes("wedding")
                        ? "Muhurtham"
                        : EVENT_TYPE_LABELS[design.eventTypes.find((t) => t !== "custom") ?? "custom"]
                    }
                  />
                </span>
              ))}
            </div>
          </div>

          {/* The thing a family checks before fixing a date. */}
          <div className="wrap hero-aus">
            <TodayPanchangam />
          </div>
        </header>

        {/* ---------- designs ---------- */}
        <section className="sec tone-dark" id="designs">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              <p className="kick">Choose your card</p>
              <h2 data-split>{countWord(designs.length)} designs, painted not decorated</h2>
              <p>
                Pick one and open it. Every design recolours to the day — a muhurtham
                in kumkum, a housewarming in mango-leaf green, a sixtieth in plum —{" "}
                {withFigures(String(distinctLooks(designs)))} distinct looks between
                them, before you add a photograph.
              </p>
            </div>
            {/* Painted families lead; anything without a painting follows. */}
            <DesignShowcase
              designs={[...designs].sort(
                (x, y) => Number(Boolean(y.art?.scene)) - Number(Boolean(x.art?.scene)),
              )}
              sampleDate={sampleDate}
            />
          </div>
        </section>

        {/* ---------- why ---------- */}
        <section className="sec tone-cream" id="why">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              <p className="kick">Why Mangalyam</p>
              <h2 data-split>Made for the way our families celebrate</h2>
            </div>
            <div className="why-grid">
              {WHY.map((w, i) => (
                <div key={w.k} className="t t--lift rv why-card">
                  <span className="why-n num">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{w.k}</h3>
                  <p>{w.t}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- ceremonies ---------- */}
        <section className="sec tone-cream" id="ceremonies">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              <p className="kick">Every event, not only weddings</p>
              <h2 data-split>From weddings to temple ceremonies</h2>
              <p>
                A naming ceremony is not a wedding and a Deepavali open house is
                neither, so none of them share an invitation. Each occasion gets its
                own words, its own colour, its own link and its own headcount.
              </p>
            </div>
            <div className="bento cer-grid">
              {EVENT_TYPES.map((type, i) => (
                <Link
                  key={type}
                  href={`/create?occasion=${type}`}
                  className="t t--lift rv c4 cer-tile"
                  data-delay={i * 40}
                >
                  <EventIcon eventType={type} className="cer-ic" />
                  <div>
                    <b>{withFigures(EVENT_TYPE_LABELS[type])}</b>
                    <span>{EVENT_TYPE_BLURBS[type]}</span>
                  </div>
                </Link>
              ))}
            </div>
            {/* The wedding case is the reason the product exists, and it is the
                one occasion that is really several. Said here rather than by
                making the whole page about weddings again. */}
            <p className="rv" style={{ textAlign: "center", marginTop: "1.6rem", color: "var(--ink-2)", fontSize: "var(--t-sm)" }}>
              A wedding is a season, not a day — {CEREMONY_LABELS.mehendi},{" "}
              {CEREMONY_LABELS.muhurtham}, {CEREMONY_LABELS.nalangu} and{" "}
              {CEREMONY_LABELS.reception}. Each can have its own invitation and its own
              guest list.{" "}
              <Link href="#pricing" className="inline-link">
                Ask us for a quote
              </Link>
              .
            </p>
          </div>
        </section>

        {/* ---------- how ---------- */}
        <section className="sec tone-dark" id="how">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              <p className="kick">How it works</p>
              <h2 data-split>Answer six questions. Send the link.</h2>
            </div>
            <div className="bento">
              {STEPS.map((s, i) => (
                <div key={s.n} className="t t--lift rv c4 step" data-delay={i * 90}>
                  <span className="no">{withFigures(s.n)}</span>
                  <h3>{s.h}</h3>
                  <p>{s.p}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- story ---------- */}
        {/* ---------- featured vendors ---------- */}
        {vendors.length > 0 && (
          <section className="sec tone-cream" id="vendors">
            <div className="wrap">
              <div className="head mid rv" style={{ marginBottom: "clamp(1.6rem,3vw,2.4rem)" }}>
                <p className="kick">Featured vendors</p>
                <h2 data-split>The people who make the day</h2>
                <p>
                  Planners, décor, photographers, caterers and more who know how our families
                  celebrate. Message them directly.
                </p>
              </div>
              <div className="vnd-strip rv">
                {vendors.map((v) => (
                  <VendorCard key={v.id} vendor={v} />
                ))}
              </div>
              <p style={{ textAlign: "center", marginTop: "1.8rem" }}>
                <Link href="/vendors" className="btn btn-line">
                  See all vendors <Arrow />
                </Link>
              </p>
            </div>
          </section>
        )}

        <section className="sec tone-cream" id="story">
          <div className="wrap bento">
            <div className="t t--img t--lift rv c5 r2" style={{ minHeight: 400, position: "relative" }}>
              <Image
                src="/img/story-mandapam.webp"
                alt="A South Indian wedding mandapam at dusk, hung with jasmine and rose garlands and lit by brass lamps"
                fill
                sizes="(max-width: 1000px) 100vw, 40vw"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className="t t--lit t--center rv c7" data-delay="100">
              <p className="kick">
                Our story<span className="dash" />
              </p>
              <h2 data-split style={{ fontSize: "var(--t-2xl)", marginTop: ".9rem" }}>
                Rooted in Culture,
                <br />
                Designed for Today
              </h2>
              <p className="muted" style={{ marginTop: "1.1rem", maxWidth: "46ch" }}>
                Most invitation tools were built for one date and one venue. Ours was
                not. It was built around the pooja that starts before dawn, the open
                house that runs all afternoon, and the aunty who needs the address in a
                font she can actually read.
              </p>
            </div>
            <div className="t t--2 rv c4 pillars" data-delay="160">
              <div>
                <span className="n">{withFigures("01")}</span>
                <div>
                  <b>Made for Malaysian Indian families</b>
                  <span>Griha Pravesham and Sashtiapthapoorthi are presets, not afterthoughts.</span>
                </div>
              </div>
              <div>
                <span className="n">{withFigures("02")}</span>
                <div>
                  <b>Built for the phone in their hand</b>
                  <span>Compressed, fast, readable on venue wifi.</span>
                </div>
              </div>
              <div>
                <span className="n">{withFigures("03")}</span>
                <div>
                  <b>Yours after you publish</b>
                  <span>Change a venue at midnight. The link never changes.</span>
                </div>
              </div>
            </div>
            <div className="t t--2 rv c3 quote-tile" data-delay="220">
              <q>Where every occasion has a voice of its own</q>
              <span className="rule" />
              <p className="steps">
                Invite
                <br />
                Celebrate
                <br />
                Remember
              </p>
            </div>
          </div>
        </section>

        {/* ---------- birth star ---------- */}
        <section className="sec tone-dark" id="stars">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              <p className="kick">Before the invitations</p>
              <h2 data-split>Every celebration is timed by the stars</h2>
              <p>
                A naming ceremony is held on the baby&rsquo;s star. A sixtieth is
                celebrated when the birth star returns. Find yours here, drawn as
                the constellation it belongs to.
              </p>
            </div>
            <BirthStarFinder />
          </div>
        </section>

        {/* ---------- pricing ---------- */}
        <section className="sec tone-cream" id="pricing">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              {freeUntil ? (
                <>
                  <p className="kick">Our opening gift</p>
                  <h2 data-split>Free until {withFigures(freeUntil)}.</h2>
                  <p>
                    Publish your invitation before then and it is yours — it stays
                    live after the offer ends, with everything included. No card
                    asked for, no subscription.
                  </p>
                </>
              ) : (
                <>
                  <p className="kick">One invitation, one payment</p>
                  <h2 data-split>Pay once. No subscription.</h2>
                  <p>
                    One price for one invitation, and everything is in it. No tiers to
                    compare, nothing held back for a bigger plan.
                  </p>
                </>
              )}
            </div>

            <Mascot
              pose="card"
              height={170}
              className="price-guide rv"
            />
            <div className="bento">
              <div className="t t--2 t--lit rv c4 price-card">
                <p className="kick">Self-serve</p>
                {/* priceLabel() returns null until PRICE_STANDARD_SEN is set, so
                    the page stays honest before launch instead of inventing a
                    figure or crashing on a missing variable. */}
                {freeUntil ? (
                  <>
                    <b className="price-fig num">Free</b>
                    <p className="inc">
                      one invitation, yours to keep
                      {price && paidFrom && <> · {price} all in from {withFigures(paidFrom)}</>}
                    </p>
                  </>
                ) : (
                  <>
                    {price ? (
                      <b className="price-fig num" data-countup>{price}</b>
                    ) : (
                      <b className="price-fig num price-tbc">Price to be confirmed</b>
                    )}
                    <p className="inc">one invitation, everything included</p>
                  </>
                )}
                <ul>
                  {INCLUDED.map((item) => (
                    <li key={item}>
                      <Tick />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <Link className="btn btn-gold" href="/create">
                  Create your invitation <Arrow />
                </Link>
              </div>

              <div className="t t--lift rv c4 quote-card">
                <p className="kick">Organisations &amp; NGOs</p>
                <h3>Temples, associations, community events</h3>
                <p className="muted">
                  Custom designs in your colours, registration forms for volunteers and
                  members, and large guest lists handled properly.
                </p>
                <b className="quote-fig">Custom quote</b>
                <a className="btn btn-line" href={ORG_HREF} target="_blank" rel="noopener noreferrer">
                  Talk to us on WhatsApp <Arrow />
                </a>
              </div>

              <div className="t t--lift rv c4 quote-card">
                <p className="kick">Done for you</p>
                <h3>We design and build everything</h3>
                <p className="muted">
                  Fully custom artwork, an invitation for every ceremony, or features
                  made for your day. Tell us what you are planning.
                </p>
                <b className="quote-fig">Custom quote</b>
                <a className="btn btn-line" href={CUSTOM_HREF} target="_blank" rel="noopener noreferrer">
                  Talk to us on WhatsApp <Arrow />
                </a>
                <p className="dim" style={{ fontSize: "var(--t-xs)", marginTop: ".8rem" }}>
                  Usually answered the same day.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- faq ---------- */}
        <section className="sec tone-dark" id="faq">
          <div className="wrap bento">
            <div className="t t--center rv c5">
              <p className="kick">Questions</p>
              <h2 data-split style={{ fontSize: "var(--t-2xl)", marginTop: ".9rem" }}>Before you start</h2>
              <p className="muted" style={{ marginTop: ".9rem" }}>
                Anything else, ask us — a person answers.
              </p>
            </div>
            <div className="t t--2 rv c7 faq" data-delay="100">
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- closer ---------- */}
        <section className="sec tone-dark" style={{ paddingBottom: 0 }}>
          <div className="wrap">
            <div className="t t--flush t--img rv c12 closer">
              <Image
                src="/img/closer-mandapam.webp"
                alt="A garlanded mandapam lit by rows of brass lamps, reflected in a polished marble floor"
                fill
                sizes="100vw"
                style={{ objectFit: "cover" }}
              />
              <div className="ov">
                <div>
                  <h2 data-split>
                    Send your next event as{" "}
                    <em style={{ fontStyle: "italic", color: "var(--gold-lt)" }}>
                      one beautiful link
                    </em>
                  </h2>
                  <p>
                    Wedding, naming ceremony, housewarming, temple consecration or an
                    open house — build it free, see it working on your own phone, and
                    {freeUntil
                      ? ` publish it free until ${freeUntil}.`
                      : " pay only when you are ready to send it."}
                  </p>
                  <Link className="btn btn-gold" href="/create">
                    Create your invitation <Arrow />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <SiteFooter designs={designs} />
      </div>
    </>
  );
}
