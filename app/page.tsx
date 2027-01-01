import { Motion } from "@/components/site/Motion";
import { WhatsAppButton } from "@/components/site/WhatsAppButton";
import { COMPANY, PAY_WITH, whatsappLink } from "@/lib/company";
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
import "./landing.css";
import { HomeOpener } from "@/components/site/landing/HomeOpener";
import { DesignMarquee, HeroPhone } from "@/components/site/landing/HeroPhone";
import { LiveCountdown } from "@/components/site/landing/LiveCountdown";
import { PhoneFold } from "@/components/site/landing/PhoneFold";
import { ScrollStory } from "@/components/site/landing/ScrollStory";
import { DesignShowcase } from "@/components/site/DesignShowcase";
import { Arrow, Tick } from "@/components/site/Icons";
import { priceSen, priceLabel } from "@/lib/pricing";
import { freeUntilLabel, paidFromLabel } from "@/lib/launch";
import { kindOf, openingCount } from "@/lib/templates/kinds";
import { Particles } from "@/components/site/Particles";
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

/**
 * Counted, not asserted. This used to be a hardcoded 108 that multiplied
 * families by wedding ceremonies — arithmetic the pivot invalidated and
 * nobody would have noticed. It now counts what a customer actually chooses
 * between: for each design, its own palette times the lettering shortlist,
 * times the ways that design can open. Add a design or retune a palette and the headline
 * follows on its own.
 */
function distinctLooks(designs: TemplateManifest[]): number {
  return designs.reduce((n, d) => n + d.accents.length * d.fontPairings.length * openingCount(d), 0);
}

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

/** Three steps from the real wedding checklist, for the same picture. */
const STEPS_SHOWN = [
  { t: "Book the hall or temple", done: true },
  { t: "Order the thali to the family’s own design", done: true },
  { t: "Order the garlands (maalai) and jasmine", done: false },
];

/** The sample guest list shown in the My Wedding section. Made-up people. */
const GUESTS = [
  { n: "Ravi Uncle", side: "Bride’s side", s: "Coming", c: 4 },
  { n: "Meena Aunty", side: "Bride’s side", s: "Coming", c: 3 },
  { n: "Mr. Subramaniam", side: "Groom’s side", s: "No reply yet", c: 2 },
  { n: "Suresh & family", side: "Groom’s side", s: "Coming", c: 5 },
];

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
  // The hero's phone opens the middle one; the other two stand behind it.
  const painted = designs.filter((d) => d.art?.scene);
  const pick = (id: string) => painted.find((d) => d.templateId === id);
  const heroCards = [pick("thamarai-01"), pick("kalyana-mandapam-01"), pick("mayil-01")]
    .filter((d): d is NonNullable<typeof d> => Boolean(d));
  if (heroCards.length < 3) heroCards.splice(0, heroCards.length, ...painted.slice(0, 3));
  const [sideA, heroMain, sideB] = heroCards;
  const popups = painted.filter((d) => kindOf(d) === "popup");
  const passing = [...popups, ...painted.filter((d) => kindOf(d) === "flat")];
  const showcase = [...designs].sort(
    (x, y) => Number(Boolean(y.art?.scene)) - Number(Boolean(x.art?.scene)),
  );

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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData(priceSenOrNull(), FAQ)).replace(/</g, "\\u003c") }}
      />
      <HomeOpener />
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
                <em className="gilt">every event you hold</em>
              </h1>
              <p className="hero-lede">
                Malaysia&rsquo;s Indian invitation maker with a wedding planner inside.
                Choose a flat card or a 3D one that pops up as it opens, send one link
                on WhatsApp, and the replies count themselves.
              </p>
              <p className="hero-promise">
                {freeUntil ? "Design it free. Publish it free, too." : <>Design it first. Pay only when you&rsquo;re happy.</>}
              </p>
              <div className="hero-cta">
                <Link className="btn btn-gold" href="/create">
                  Create your invitation <Arrow />
                </Link>
                <Link className="hero-more" href={popups.length ? "#designs-3d" : "#designs"}>
                  {popups.length ? "See the 3D cards" : "See it open"}
                </Link>
              </div>
              <ul className="hero-trust" aria-label="Why families choose Mangalyam">
                <li>{freeUntil ? "No payment needed" : "Try before you pay"}</li>
                <li>{price && !freeUntil ? `${price}, everything included` : "Everything included"}</li>
                <li>No subscription</li>
                <li>Live in minutes</li>
              </ul>
            </div>

            {heroMain && <HeroPhone main={heroMain} sides={[sideA, sideB].filter((d): d is TemplateManifest => Boolean(d))} />}
          </div>

          {/* The thing a family checks before fixing a date. */}
          <div className="wrap hero-aus">
            <TodayPanchangam />
          </div>
        </header>

        {/* ---------- every design, passing by ---------- */}
        {painted.length > 3 && <DesignMarquee designs={passing} />}

        {/* ---------- designs ---------- */}
        <section className="sec tone-cream lp" id="designs">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              <p className="kick">Choose your card</p>
              <h2 data-split>{countWord(designs.length)} designs{popups.length > 0 && <>, <em className="gilt">flat and 3D</em></>}</h2>
              <p>
                Pick one and open it, just as your guests will. Every design recolours to
                the day, from kumkum for a muhurtham to mango-leaf green for a housewarming.
              </p>
            </div>
            {/* Painted families lead; anything without a painting follows. */}
            <DesignShowcase
              designs={showcase}
              sampleDate={sampleDate}
            />
          </div>
        </section>

        {/* ---------- how: the phone that stays while you scroll ---------- */}
        <section className="tone-cream lp" id="how">
          <ScrollStory designs={heroCards} />
        </section>

        {/* ---------- what is in it ---------- */}
        <section className="sec tone-cream lp" id="why">
          <div className="wrap">
            <div className="head mid rv">
              <p className="kick">Everything included</p>
              <h2 data-split>Made for the way <em className="gilt">our families celebrate</em></h2>
            </div>
            <div className="lp-bento">
              <div className="lp-b lp-b--wide lp-b--dark tone-dark rv">
                <div className="lp-b-pic lp-pops" aria-hidden="true">
                  {["Ravi Uncle is coming · 4", "Meena Aunty is coming · 3", "Suresh & family are coming · 5"].map((r, i) => (
                    <span key={r} style={{ "--i": i } as React.CSSProperties}><i>✓</i>{r}</span>
                  ))}
                </div>
                <h3>Replies that count themselves</h3>
                <p>Guests answer in one tap, with no app and no account. You see the head count as it grows.</p>
              </div>
              <div className="lp-b rv">
                <div className="lp-b-pic"><LiveCountdown to={sampleDate} /></div>
                <h3>A countdown to the muhurtham</h3>
                <p>With a button that saves the date to their calendar.</p>
              </div>
              <div className="lp-b rv">
                <div className="lp-b-pic lp-music" aria-hidden="true">
                  <span className="lp-disc" />
                  <span className="lp-bars">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}</span>
                </div>
                <h3>Music as it opens</h3>
                <p>It starts when the guest taps the seal.</p>
              </div>
              <div className="lp-b lp-b--wide rv">
                <div className="lp-b-pic lp-looks" aria-hidden="true">
                  {["#8E1B2E", "#C9A227", "#1E6B4A", "#0D6480", "#6B2A5B"].map((c, i) => (
                    <i key={c} style={{ background: c, "--i": i } as React.CSSProperties} />
                  ))}
                  <b>{withFigures(String(distinctLooks(designs)))}</b>
                  <small>looks to choose from</small>
                </div>
                <h3>Painted, not templated</h3>
                <p>Hand-painted designs in kumkum, temple gold and Kanchipuram silk. Every one recolours to your day.</p>
              </div>
              {popups.length > 2 && (
                <div className="lp-b lp-b--row lp-pop rv">
                  <div className="lp-pop-say">
                    <p className="kick">New</p>
                    <h3>3D cards that stand up</h3>
                    <p>
                      Tap the seal and the scene rises from the page, like a paper pop-up card.
                      Your guests can drag to look around it. Included in the same price.
                    </p>
                    <Link className="btn btn-line" href="#designs-3d">See the 3D cards <Arrow /></Link>
                  </div>
                  <div className="lp-pop-pics" aria-hidden="true">
                    {popups.slice(0, 5).map((d) => (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img key={d.templateId} src={d.art?.sceneThumb ?? d.art?.scene} alt="" loading="lazy" decoding="async" width={360} height={640} />
                    ))}
                  </div>
                </div>
              )}
              <div className="lp-b lp-b--row rv">
                <h3>And the rest of it</h3>
                <ul>
                  {["Photo gallery", "Schedule for the day", "Map and directions", "Gift details", "Wishes from guests", "Edit after you send", "Unlimited replies"].map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- ceremonies ---------- */}
        <section className="sec tone-cream lp" id="ceremonies">
          <div className="wrap">
            <div className="head rv">
              <p className="kick">Every event, not only weddings</p>
              <h2 data-split>From weddings to <em className="gilt">temple ceremonies</em></h2>
            </div>
          </div>
          <div className="lp-row" tabIndex={0} role="group" aria-label="Occasions">
            {EVENT_TYPES.map((type) => (
              <Link key={type} href={`/create?occasion=${type}`} className="lp-occ">
                <EventIcon eventType={type} className="cer-ic" />
                <b>{withFigures(EVENT_TYPE_LABELS[type])}</b>
                <span>{EVENT_TYPE_BLURBS[type]}</span>
                <i aria-hidden="true">Start <Arrow /></i>
              </Link>
            ))}
          </div>
          <div className="wrap">
            {/* The one occasion that is really several. */}
            <p className="lp-note">
              A wedding is a season, not a day: {CEREMONY_LABELS.mehendi},{" "}
              {CEREMONY_LABELS.muhurtham}, {CEREMONY_LABELS.nalangu} and{" "}
              {CEREMONY_LABELS.reception} can each have their own invitation.{" "}
              <Link href="#pricing" className="inline-link">Ask us for a quote</Link>.
            </p>
          </div>
        </section>

        {/* ---------- my wedding ---------- */}
        <section className="sec tone-cream lp" id="planner">
          <div className="wrap">
            <div className="lp-panel tone-dark lp-plan rv">
              <div>
                <p className="kick">Your wedding planner</p>
                <h2 data-split>Guests, budget and checklist, <em className="gilt">sorted</em></h2>
                <p>
                  It comes with your invitation. Add both sides of the family and see who
                  has not replied yet, write down what each vendor costs and what you have
                  paid, and follow a wedding checklist from booking the hall to the day
                  itself.
                </p>
                <ul className="lp-ticks">
                  <li><Tick /><span>Replies are matched to your list for you</span></li>
                  <li><Tick /><span>Every deposit and balance, with the date it is due</span></li>
                  <li><Tick /><span>Wedding steps in Tamil custom, dated from your muhurtham</span></li>
                  <li><Tick /><span>Private to you, and to family you share it with</span></li>
                </ul>
                <Link className="btn btn-gold" href="/create">Start with an invitation <Arrow /></Link>
              </div>
              <div className="lp-list tone-cream" aria-hidden="true">
                <div className="lp-list-top">
                  <span><b className="num">14</b>Invited</span>
                  <span><b className="num">12</b>Coming</span>
                  <span><b className="num">2</b>No reply yet</span>
                </div>
                {GUESTS.slice(0, 3).map((g) => (
                  <div key={g.n} className="lp-g">
                    <i>{g.n[0]}</i>
                    <span><b>{g.n}</b><small>{g.side} · {g.c} people</small></span>
                    <em data-yes={g.s === "Coming" ? "" : undefined}>{g.s}</em>
                  </div>
                ))}
                <p className="lp-todo-head">Budget</p>
                <div className="lp-money">
                  <span><b>RM 12,500</b> paid of RM 40,000</span>
                  <span className="lp-money-bar"><i /></span>
                </div>
                <p className="lp-todo-head">Wedding checklist</p>
                {STEPS_SHOWN.map((s) => (
                  <div key={s.t} className="lp-todo" data-done={s.done || undefined}>
                    <i><Tick /></i>
                    <span>{s.t}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- featured vendors ---------- */}
        {vendors.length > 0 && (
          <section className="sec tone-cream lp" id="vendors">
            <div className="wrap">
              <div className="head mid rv" style={{ marginBottom: "clamp(1.6rem,3vw,2.4rem)" }}>
                <p className="kick">Featured vendors</p>
                <h2 data-split>The people who <em className="gilt">make the day</em></h2>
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

        {/* ---------- birth star ---------- */}
        <section className="sec tone-cream lp" id="stars">
          <div className="wrap lp-panel tone-dark">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              <p className="kick">Before the invitations</p>
              <h2 data-split>Every celebration is <em className="gilt">timed by the stars</em></h2>
              <p>
                A naming ceremony is held on the baby&rsquo;s star. A sixtieth is
                celebrated when the birth star returns. Find yours here, drawn as
                the constellation it belongs to.
              </p>
            </div>
            <PhoneFold label="Find my star">
              <BirthStarFinder />
            </PhoneFold>
          </div>
        </section>

        {/* ---------- pricing ---------- */}
        <section className="sec tone-cream lp" id="pricing">
          <div className="wrap">
            <div className="head mid rv" style={{ marginBottom: "clamp(1.8rem,3.5vw,2.8rem)" }}>
              {freeUntil ? (
                <>
                  <p className="kick">Our opening gift</p>
                  <h2 data-split>Free until {withFigures(freeUntil)}.</h2>
                  <p>
                    One free invitation for each account, for one event. Publish it
                    before then and it stays live after the offer ends, with
                    everything included. No bank card
                    needed, no subscription.
                  </p>
                </>
              ) : (
                <>
                  <p className="kick">One invitation, one payment</p>
                  <h2 data-split>Pay once. <em className="gilt">No subscription.</em></h2>
                  <p>
                    One price for one invitation, and everything is in it. Pay with {PAY_WITH}.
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
                      <b className="price-fig num gilt" data-countup>{price}</b>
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
                {!freeUntil && <p className="dim price-pay">{PAY_WITH}</p>}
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

        {/* ---------- story ---------- */}
        <section className="sec tone-cream lp" id="story">
          <div className="wrap lp-story">
            <div className="lp-story-img rv">
              <Image
                src="/img/story-mandapam.webp"
                alt="A South Indian wedding mandapam at dusk, hung with jasmine and rose garlands and lit by brass lamps"
                fill
                sizes="(max-width: 860px) 100vw, 50vw"
                style={{ objectFit: "cover" }}
              />
            </div>
            <div className="rv">
              <p className="kick">Our story</p>
              <h2 data-split>Rooted in Culture, <em className="gilt">Designed for Today</em></h2>
              <p>
                Most invitation tools were built for one date and one venue. Ours was
                built around the pooja that starts before dawn, the open house that
                runs all afternoon, and the aunty who needs the address in a font she
                can actually read.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- faq ---------- */}
        <section className="sec tone-cream lp" id="faq">
          <div className="wrap lp-faq">
            <div className="rv">
              <p className="kick">Questions</p>
              <h2 data-split>Before <em className="gilt">you start</em></h2>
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
        <section className="sec tone-dark lp">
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
                    <em className="gilt">
                      one beautiful link
                    </em>
                  </h2>
                  <p>
                    Wedding, naming ceremony, housewarming, temple consecration or an
                    open house: build it, see it working on your own phone, and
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

        <SiteFooter />
      </div>
    </>
  );
}
