import { COMPANY, whatsappLink } from "@/lib/company";
import { siteUrl, type Mail } from "@/lib/email/send";

/**
 * The emails themselves.
 *
 * Email clients are a decade behind browsers, so this is the old way on
 * purpose: tables, inline styles, web-safe font stacks, no external CSS. The
 * look follows the site — wine ground, gold rule, cream card — and every
 * message has a plain-text twin for clients that show no HTML.
 */

const C = {
  wine: "#190409",
  card: "#FFFBF2",
  ink: "#2A1A12",
  muted: "#7A6656",
  gold: "#C9A227",
  goldLt: "#EBD79B",
  rule: "#E9DCC2",
};
const SERIF = "Georgia,'Times New Roman',serif";
const SANS = "'Helvetica Neue',Helvetica,Arial,sans-serif";

export const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function button(href: string, label: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:26px 0 6px"><tr><td style="border-radius:100px;background:${C.gold}">
<a href="${esc(href)}" style="display:inline-block;padding:13px 28px;font:600 15px ${SANS};color:#1A0A05;text-decoration:none;border-radius:100px">${esc(label)}</a>
</td></tr></table>`;
}

function layout(opts: { preheader: string; title: string; body: string; footer?: string }): string {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(opts.title)}</title></head>
<body style="margin:0;padding:0;background:${C.wine}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(opts.preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.wine}"><tr><td align="center" style="padding:32px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td align="center" style="padding:0 0 22px;font:400 26px ${SERIF};letter-spacing:2px;color:${C.goldLt}"><img src="${siteUrl()}/brand/logo-gold.png" width="200" height="41" alt="${esc(COMPANY.wordmark)}" style="display:block;border:0;width:200px;height:auto;font:400 26px ${SERIF};letter-spacing:2px;color:${C.goldLt}"></td></tr>
<tr><td style="background:${C.card};border-radius:18px;padding:34px 30px;border-top:3px solid ${C.gold}">
<h1 style="margin:0 0 16px;font:400 26px/1.25 ${SERIF};color:${C.ink}">${esc(opts.title)}</h1>
<div style="font:400 15px/1.65 ${SANS};color:${C.ink}">${opts.body}</div>
</td></tr>
<tr><td align="center" style="padding:22px 10px 0;font:400 12px/1.6 ${SANS};color:#B49A86">
${opts.footer ? opts.footer + "<br>" : ""}${esc(COMPANY.legalName)} (${esc(COMPANY.registrationNumber)}) · <a href="${siteUrl()}" style="color:${C.goldLt};text-decoration:none">${esc(COMPANY.site)}</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

const p = (s: string) => `<p style="margin:0 0 14px">${s}</p>`;
const small = (s: string) => `<p style="margin:14px 0 0;font-size:13px;color:${C.muted}">${s}</p>`;

/* ---------------------------------------------------------------- welcome */

export function welcomeEmail(to: string, name: string | null): Mail {
  const hi = name ? `Vanakkam ${esc(name)},` : "Vanakkam,";
  const url = siteUrl("/dashboard");
  return {
    to,
    subject: `Welcome to ${COMPANY.wordmark}`,
    html: layout({
      preheader: "Your account is ready. Here is how to send your first invitation.",
      title: "Your account is ready",
      body:
        p(hi) +
        p("Thank you for joining. Making an invitation takes a few minutes: pick the occasion, choose a design, add the details, and send one link on WhatsApp.") +
        p("Guests open it like a card, get directions in a tap, and reply without signing up. You see every reply in your dashboard, and a short summary in your inbox each evening at 9 pm.") +
        button(url, "Go to your dashboard") +
        small("If you did not create this account, you can ignore this email."),
    }),
    text: `${name ? `Vanakkam ${name},` : "Vanakkam,"}\n\nThank you for joining ${COMPANY.wordmark}. Making an invitation takes a few minutes: pick the occasion, choose a design, add the details, and send one link on WhatsApp.\n\nYour dashboard: ${url}\n\nIf you did not create this account, you can ignore this email.`,
  };
}

/* --------------------------------------------------------- password reset */

export function passwordResetEmail(to: string, link: string): Mail {
  return {
    to,
    subject: `Reset your ${COMPANY.wordmark} password`,
    html: layout({
      preheader: "Use this link within an hour to choose a new password.",
      title: "Reset your password",
      body:
        p("Someone asked to reset the password for this account. If it was you, choose a new password with the button below.") +
        button(link, "Choose a new password") +
        small("The link works once and expires in one hour. If you did not ask for this, ignore this email; your password stays the same."),
    }),
    text: `Someone asked to reset the password for your ${COMPANY.wordmark} account.\n\nChoose a new password (the link works once and expires in one hour):\n${link}\n\nIf you did not ask for this, ignore this email; your password stays the same.`,
  };
}

/* --------------------------------------------------------- invitation live */

export function invitationLiveEmail(to: string, opts: { hostNames: string; label: string; url: string; dashboardUrl: string }): Mail {
  const share = `https://wa.me/?text=${encodeURIComponent(`${opts.hostNames} — ${opts.label} ${opts.url}`)}`;
  return {
    to,
    subject: `Your invitation is live: ${opts.label}`,
    html: layout({
      preheader: "Share the link on WhatsApp. Replies will be summarised for you each evening.",
      title: "Your invitation is live",
      body:
        p(`<b>${esc(opts.hostNames)}</b> · ${esc(opts.label)}`) +
        p(`Guests can open it now at:<br><a href="${esc(opts.url)}" style="color:#8A1C1C">${esc(opts.url.replace(/^https?:\/\//, ""))}</a>`) +
        button(share, "Share on WhatsApp") +
        p("You can change any detail later, and the link stays the same. Each evening at 9 pm we will email you a summary of that day's replies.") +
        small(`See replies any time in <a href="${esc(opts.dashboardUrl)}" style="color:${C.muted}">your dashboard</a>.`),
    }),
    text: `Your invitation is live.\n\n${opts.hostNames} — ${opts.label}\n${opts.url}\n\nShare it on WhatsApp: ${share}\n\nYou can change any detail later; the link stays the same. Each evening at 9 pm we will email you a summary of that day's replies.\n\nYour dashboard: ${opts.dashboardUrl}`,
  };
}

/* --------------------------------------------------- the free offer ends */

export type UnfinishedInvitation = {
  hostNames: string;
  label: string;
  editUrl: string;
  /** "a date", "a venue": what it still needs before it can be published. */
  missing: string[];
};

/** Sent once, before the free offer ends, to a host whose invitation is still a draft. */
export function offerReminderEmail(
  to: string,
  opts: { name: string | null; invitations: UnfinishedInvitation[]; freeUntil: string; paidFrom: string; price: string | null },
): Mail {
  const { name, invitations, freeUntil, paidFrom, price } = opts;
  const one = invitations.length === 1;
  const [first] = invitations;
  const lastDay = freeUntil.replace(/ \d{4}$/, "");
  const needs = (i: UnfinishedInvitation) =>
    i.missing.length ? `It still needs ${i.missing.join(" and ")}.` : "Everything is filled in. It only needs publishing.";
  const after = `From ${paidFrom}, publishing ${price ? `costs ${price}` : "is paid"}.`;
  const help = whatsappLink("Hi Mangalyam, I need help to publish my invitation.");
  const intro = one
    ? `Your ${first.label} invitation for ${first.hostNames} is saved, but it is not published yet, so your guests cannot open it.`
    : `You have ${invitations.length} invitations saved that are not published yet, so your guests cannot open them.`;
  const offer = `Publish ${one ? "" : "one "}by ${freeUntil} and it is free, with everything included. It stays live after that too. ${after}`;
  const limit = one
    ? "Each account gets one free invitation, for one event."
    : "Each account gets one free invitation, for one event, so publish the one you need most.";

  return {
    to,
    subject: `Publish your invitation free by ${lastDay}`,
    html: layout({
      preheader: one ? `${first.hostNames}: your invitation is saved but not live yet.` : "Your invitations are saved but not live yet.",
      title: one ? "Your invitation is almost ready" : "Your invitations are almost ready",
      body:
        p(name ? `Vanakkam ${esc(name)},` : "Vanakkam,") +
        p(esc(intro)) +
        p(`<b>${esc(offer)}</b>`) +
        p(esc(limit)) +
        (one
          ? p(esc(needs(first))) + button(first.editUrl, first.missing.length ? "Finish my invitation" : "Publish my invitation")
          : invitations
              .map(
                (i) =>
                  `<div style="border-top:1px solid ${C.rule};padding:16px 0 4px"><b>${esc(i.hostNames)}</b> · ${esc(i.label)}<br><span style="color:${C.muted}">${esc(needs(i))}</span><br><a href="${esc(i.editUrl)}" style="color:#8A6A0F;font-weight:600">Open it</a></div>`,
              )
              .join("")) +
        p(`<span style="display:block;margin-top:18px">To publish, open your invitation, tap <b>Share</b>, then <b>Publish</b>. You can still change the details afterwards.</span>`) +
        p(`Need help? <a href="${esc(help)}" style="color:#8A6A0F;font-weight:600">Message us on WhatsApp</a> or reply to this email.`) +
        small("This is the only reminder we will send about this offer. If you no longer need the invitation, you can ignore it."),
    }),
    text: [
      name ? `Vanakkam ${name},` : "Vanakkam,",
      intro,
      offer,
      limit,
      ...invitations.map((i) => `${i.hostNames}, ${i.label}. ${needs(i)}\n${i.editUrl}`),
      "To publish, open your invitation, tap Share, then Publish. You can still change the details afterwards.",
      `Need help? Message us on WhatsApp: ${help}\nOr reply to this email.`,
      "This is the only reminder we will send about this offer. If you no longer need the invitation, you can ignore it.",
    ].join("\n\n"),
  };
}

/** Told once to a customer who has more events than the free offer covers. Nothing changes for them. */
export function extraEventsEmail(
  to: string,
  opts: { name: string | null; events: number; freeUntil: string; paidFrom: string; price: string | null },
): Mail {
  const help = whatsappLink("Hi Mangalyam, I have a question about my invitations.");
  const thanks = `Thank you for using ${COMPANY.wordmark} for ${opts.events} events. We wanted to explain how our opening offer works.`;
  const rule = "The offer is one free invitation for each account, for one event.";
  const safe = "Everything you have already published stays live, and you will not be charged for it.";
  const next = `If you still have another invitation to publish, please do it by ${opts.freeUntil}. From ${opts.paidFrom}, each further event ${opts.price ? `is ${opts.price}` : "is paid"}.`;
  const url = siteUrl("/dashboard");
  return {
    to,
    subject: `About your ${COMPANY.wordmark} invitations`,
    html: layout({
      preheader: "Everything you have published stays live, at no charge.",
      title: "About your invitations",
      body:
        p(opts.name ? `Vanakkam ${esc(opts.name)},` : "Vanakkam,") +
        p(esc(thanks)) +
        p(esc(rule)) +
        p(`<b>${esc(safe)}</b>`) +
        p(esc(next)) +
        button(url, "See my events") +
        p(`<span style="display:block;margin-top:18px">Any questions? <a href="${esc(help)}" style="color:#8A6A0F;font-weight:600">Message us on WhatsApp</a> or reply to this email.</span>`),
    }),
    text: [opts.name ? `Vanakkam ${opts.name},` : "Vanakkam,", thanks, rule, safe, next, `Your events: ${url}`, `Any questions? Message us on WhatsApp: ${help}\nOr reply to this email.`].join("\n\n"),
  };
}

/* ------------------------------------------------------- daily RSVP digest */

export interface DigestInvitation {
  hostNames: string;
  label: string;
  dashboardUrl: string;
  replies: { guestName: string; attending: boolean; guestCount: number; meal: string | null; message: string | null }[];
  totalComing: number;
}

export function rsvpDigestEmail(to: string, name: string | null, items: DigestInvitation[], unsubscribeUrl: string): Mail {
  const all = items.flatMap((i) => i.replies);
  const coming = all.filter((r) => r.attending);
  const heads = coming.reduce((n, r) => n + r.guestCount, 0);
  const notComing = all.length - coming.length;
  const headline = `${all.length} new ${all.length === 1 ? "reply" : "replies"}: ${coming.length} coming (${heads} ${heads === 1 ? "guest" : "guests"})${notComing ? `, ${notComing} can't make it` : ""}`;

  const block = (i: DigestInvitation) => {
    const rows = i.replies
      .map((r) => {
        const detail = r.attending
          ? `Coming · ${r.guestCount} ${r.guestCount === 1 ? "guest" : "guests"}${r.meal ? ` · ${esc(r.meal)}` : ""}`
          : "Can't make it";
        return `<tr><td style="padding:10px 0;border-top:1px solid ${C.rule}">
<b style="font-weight:600">${esc(r.guestName)}</b><br><span style="font-size:13px;color:${r.attending ? "#2F6B47" : C.muted}">${detail}</span>
${r.message ? `<div style="margin-top:4px;font:italic 14px/1.5 ${SERIF};color:${C.muted}">“${esc(r.message)}”</div>` : ""}</td></tr>`;
      })
      .join("");
    return `<div style="margin:22px 0 0">
<div style="font:400 19px ${SERIF};color:${C.ink}">${esc(i.hostNames)}</div>
<div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.gold};margin:2px 0 8px">${esc(i.label)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>
<div style="margin-top:10px;font-size:13px;color:${C.muted}">${i.totalComing} ${i.totalComing === 1 ? "guest" : "guests"} coming so far · <a href="${esc(i.dashboardUrl)}" style="color:#8A1C1C">See all replies</a></div>
</div>`;
  };

  const textBlock = (i: DigestInvitation) =>
    `${i.hostNames} — ${i.label}\n` +
    i.replies
      .map((r) => `- ${r.guestName}: ${r.attending ? `coming, ${r.guestCount} ${r.guestCount === 1 ? "guest" : "guests"}${r.meal ? `, ${r.meal}` : ""}` : "can't make it"}${r.message ? ` — "${r.message}"` : ""}`)
      .join("\n") +
    `\n${i.totalComing} coming so far. All replies: ${i.dashboardUrl}`;

  return {
    to,
    subject: headline,
    html: layout({
      preheader: "Who replied to your invitation today.",
      title: "Today's replies",
      body: p(name ? `Vanakkam ${esc(name)}, here is who replied.` : "Here is who replied.") + p(`<b>${esc(headline)}</b>`) + items.map(block).join(""),
      footer: `You get this once a day, only when there are new replies. <a href="${esc(unsubscribeUrl)}" style="color:${C.goldLt}">Stop these summaries</a>`,
    }),
    text: `${headline}\n\n${items.map(textBlock).join("\n\n")}\n\nYou get this once a day, only when there are new replies. Stop these summaries: ${unsubscribeUrl}`,
  };
}

/* --------------------------------------------------------- payment receipt */

export function paymentReceiptEmail(
  to: string,
  opts: { name: string | null; hostNames: string; amount: string; date: string; reference: string | null; receiptNo: string; dashboardUrl: string },
): Mail {
  const row = (k: string, v: string) =>
    `<tr><td style="padding:8px 0;border-top:1px solid ${C.rule};color:${C.muted}">${esc(k)}</td><td align="right" style="padding:8px 0;border-top:1px solid ${C.rule}">${esc(v)}</td></tr>`;
  return {
    to,
    subject: `Receipt for your ${COMPANY.wordmark} invitation`,
    html: layout({
      preheader: `Payment received: ${opts.amount}.`,
      title: "Payment received",
      body:
        p(opts.name ? `Thank you, ${esc(opts.name)}.` : "Thank you.") +
        p("Your payment went through and your invitation is unlocked.") +
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 4px;font-size:14px">
${row("Receipt no.", opts.receiptNo)}${row("Date", opts.date)}${row("For", `Invitation · ${opts.hostNames}`)}${opts.reference ? row("Payment ref.", opts.reference) : ""}
<tr><td style="padding:10px 0;border-top:2px solid ${C.gold};font-weight:600">Total paid</td><td align="right" style="padding:10px 0;border-top:2px solid ${C.gold};font-weight:600">${esc(opts.amount)}</td></tr></table>` +
        button(opts.dashboardUrl, "Go to your dashboard") +
        small(`Issued by ${esc(COMPANY.legalName)} (${esc(COMPANY.registrationNumber)}), ${esc(COMPANY.country)}. Keep this email as your receipt.`),
    }),
    text: `Payment received. Thank you.\n\nReceipt no.: ${opts.receiptNo}\nDate: ${opts.date}\nFor: Invitation · ${opts.hostNames}\n${opts.reference ? `Payment ref.: ${opts.reference}\n` : ""}Total paid: ${opts.amount}\n\nIssued by ${COMPANY.legalName} (${COMPANY.registrationNumber}), ${COMPANY.country}.\nYour dashboard: ${opts.dashboardUrl}`,
  };
}

/* ----------------------------------------------------------------- refund */

export function refundEmail(
  to: string,
  opts: { name: string | null; hostNames: string; amount: string; receiptNo: string; dashboardUrl: string },
): Mail {
  return {
    to,
    subject: `Your ${COMPANY.wordmark} refund is on its way`,
    html: layout({
      preheader: `We have refunded ${opts.amount}.`,
      title: "Refund on its way",
      body:
        p(opts.name ? `Hello ${esc(opts.name)},` : "Hello,") +
        p(`We have refunded <b>${esc(opts.amount)}</b> for the invitation for ${esc(opts.hostNames)} (receipt ${esc(opts.receiptNo)}).`) +
        p("It goes back to the card or account you paid with. Banks usually take 5 to 10 working days to show it.") +
        p("The invitation has been taken offline. Your draft is still in your dashboard if you ever want it again.") +
        button(opts.dashboardUrl, "Go to your dashboard") +
        small(`Questions? Just reply to this email. ${esc(COMPANY.legalName)} (${esc(COMPANY.registrationNumber)}), ${esc(COMPANY.country)}.`),
    }),
    text: `Hello${opts.name ? ` ${opts.name}` : ""},\n\nWe have refunded ${opts.amount} for the invitation for ${opts.hostNames} (receipt ${opts.receiptNo}). It goes back to the card or account you paid with; banks usually take 5 to 10 working days to show it.\n\nThe invitation has been taken offline. Your draft is still in your dashboard: ${opts.dashboardUrl}\n\n${COMPANY.legalName} (${COMPANY.registrationNumber}), ${COMPANY.country}.`,
  };
}

/* ------------------------------------------------- planner reminders */

export interface PlannerReminder {
  hostNames: string;
  payments: { title: string; vendor: string | null; amount: string; when: string }[];
  steps: { title: string; when: string }[];
  budgetUrl: string;
  checklistUrl: string;
}

export function plannerReminderEmail(to: string, name: string | null, r: PlannerReminder, stopUrl: string): Mail {
  const pay = r.payments[0];
  const subject = pay
    ? `To pay ${pay.when}: ${pay.title}, ${pay.amount}${r.payments.length > 1 ? ` and ${r.payments.length - 1} more` : ""}`
    : `This week for ${r.hostNames}: ${r.steps[0].title}`;
  const line = (title: string, sub: string, right = "") =>
    `<tr><td style="padding:10px 0;border-top:1px solid ${C.rule}"><b style="font-weight:600">${esc(title)}</b><br><span style="font-size:13px;color:${C.muted}">${esc(sub)}</span></td><td align="right" valign="top" style="padding:10px 0;border-top:1px solid ${C.rule};white-space:nowrap">${esc(right)}</td></tr>`;
  const block = (title: string, rows: string, url: string, label: string) =>
    `<div style="margin:20px 0 0"><div style="font:400 19px ${SERIF};color:${C.ink};margin:0 0 8px">${title}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table>${button(url, label)}</div>`;
  return {
    to,
    subject,
    html: layout({
      preheader: pay ? "A payment you wrote down is coming up." : "The next steps on your wedding checklist.",
      title: r.hostNames,
      body:
        p(name ? `Vanakkam ${esc(name)}, here is what is coming up.` : "Here is what is coming up.") +
        (r.payments.length
          ? block("To pay", r.payments.map((x) => line(x.title, [x.vendor, `Due ${x.when}`].filter(Boolean).join(" · "), x.amount)).join(""), r.budgetUrl, "Open my budget")
          : "") +
        (r.steps.length ? block("To do this week", r.steps.map((x) => line(x.title, x.when)).join(""), r.checklistUrl, "Open my checklist") : ""),
      footer: `You asked for these reminders. <a href="${esc(stopUrl)}" style="color:${C.goldLt}">Stop them</a>`,
    }),
    text: [
      name ? `Vanakkam ${name}, here is what is coming up for ${r.hostNames}.` : `Here is what is coming up for ${r.hostNames}.`,
      r.payments.length ? `To pay:\n${r.payments.map((x) => `- ${x.title}${x.vendor ? ` (${x.vendor})` : ""}: ${x.amount}, due ${x.when}`).join("\n")}\n${r.budgetUrl}` : "",
      r.steps.length ? `To do this week:\n${r.steps.map((x) => `- ${x.title}, ${x.when}`).join("\n")}\n${r.checklistUrl}` : "",
      `You asked for these reminders. Stop them: ${stopUrl}`,
    ].filter(Boolean).join("\n\n"),
  };
}
