import nodemailer, { type Transporter } from "nodemailer";
import { COMPANY } from "@/lib/company";

/**
 * Outgoing email, over plain SMTP.
 *
 * SMTP rather than one provider's SDK, so the service is a setting and not a
 * code change: Brevo today (smtp-relay.brevo.com), Resend or anything else
 * tomorrow by editing four environment variables in Coolify.
 *
 *   SMTP_HOST   default smtp-relay.brevo.com
 *   SMTP_PORT   default 587 (STARTTLS)
 *   SMTP_USER   the account's SMTP login
 *   SMTP_PASS   the SMTP key (never the account password)
 *   EMAIL_FROM  e.g. "Mangalyam <hello@mangalyam.my>"
 *
 * Email is never allowed to break the thing that triggered it. Without the
 * settings, or when the provider is down, sending logs and returns false; a
 * signup still succeeds and an invitation still publishes.
 */

export interface Mail {
  to: string;
  subject: string;
  html: string;
  text: string;
}

let transporter: Transporter | null | undefined;

/** The outcome of the most recent send, for the admin's email health check. */
export type LastSend = { ok: boolean; at: string; subject: string; error?: string };
let lastSend: LastSend | null = null;
export function lastSendResult(): LastSend | null {
  return lastSend;
}

/** Asks the mail server whether it accepts our login. Never throws. */
export async function verifyEmail(): Promise<{ ok: boolean; error?: string }> {
  const t = getTransporter();
  if (!t) return { ok: false, error: "SMTP_USER and SMTP_PASS are not set" };
  try {
    await Promise.race([
      t.verify(),
      new Promise((_, reject) => setTimeout(() => reject(new Error("no answer from the mail server in 8 seconds")), 8000)),
    ]);
    return { ok: true };
  } catch (err) {
    return { ok: false, error: (err as Error).message };
  }
}

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    transporter = null;
    return null;
  }
  const port = Number(process.env.SMTP_PORT ?? 587);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "smtp-relay.brevo.com",
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

export function emailConfigured(): boolean {
  return getTransporter() !== null;
}

export function fromAddress(): string {
  return process.env.EMAIL_FROM ?? `${COMPANY.wordmark} <hello@${COMPANY.site}>`;
}

export async function sendMail(mail: Mail): Promise<boolean> {
  const t = getTransporter();
  if (!t) {
    console.info(`[email] not configured; skipped "${mail.subject}"`);
    return false;
  }
  try {
    await t.sendMail({
      from: fromAddress(),
      replyTo: process.env.EMAIL_REPLY_TO ?? undefined,
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    lastSend = { ok: true, at: new Date().toISOString(), subject: mail.subject };
    return true;
  } catch (err) {
    lastSend = { ok: false, at: new Date().toISOString(), subject: mail.subject, error: (err as Error).message };
    // The address is left out of the log on purpose.
    console.error(`[email] failed to send "${mail.subject}":`, (err as Error).message);
    return false;
  }
}

/** Fire and forget: for emails that must never delay or fail a response. */
export function sendInBackground(mail: Promise<Mail | null>): void {
  void mail.then((m) => (m ? sendMail(m) : false)).catch((err) => {
    console.error("[email] could not prepare message:", (err as Error).message);
  });
}

export function siteUrl(path = ""): string {
  const base = (process.env.NEXT_PUBLIC_APP_URL ?? `https://${COMPANY.site}`).replace(/\/$/, "");
  return base + path;
}
