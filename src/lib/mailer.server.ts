// Server-only: the church mailbox (one.com), shared by the contact and
// testimony forms.
import nodemailer from "nodemailer";

/** The church address, or null when the mailbox isn't set up. */
export function churchMailbox(): string | null {
  const address = process.env.CHURCH_EMAIL_ADDRESS;
  return address && process.env.CHURCH_EMAIL_PASSWORD ? address : null;
}

export function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "send.one.com",
    port: Number(process.env.SMTP_PORT) || 465,
    secure: true, // SSL
    auth: {
      user: process.env.CHURCH_EMAIL_ADDRESS,
      pass: process.env.CHURCH_EMAIL_PASSWORD,
    },
    tls: {
      rejectUnauthorized: process.env.NODE_ENV !== "development",
    },
    // Give up before the host stops the function, so the visitor gets an answer.
    connectionTimeout: 8_000,
    greetingTimeout: 8_000,
    socketTimeout: 8_000,
  });
}

/** Escape user input before it goes into email HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
