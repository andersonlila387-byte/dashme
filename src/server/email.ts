import { BRAND } from "@/lib/brand";
import { mailHtml, mailText, type Mail } from "./email-template";

export const appUrl = () =>
  (process.env.APP_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, "");

export async function sendEmail(to: string, mail: Mail) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass } = process.env;
  if (!host) {
    if (process.env.VERCEL) throw new Error("SMTP_HOST is not set for this deployment.");
    if (!process.env.QUIET_EMAIL) console.log(`\n--- email to ${to} ---\n${mail.subject}\n\n${mailText(mail)}\n---\n`);
    return;
  }
  const { createTransport } = await import("nodemailer");
  const port = Number(process.env.SMTP_PORT || 465);
  const smtp = createTransport({ host, port, secure: port === 465, requireTLS: port !== 465, auth: user ? { user, pass } : undefined, connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 15_000 });
  await smtp.sendMail({ from: process.env.EMAIL_FROM || `${BRAND} <${user}>`, to, subject: mail.subject, text: mailText(mail), html: mailHtml(mail) });
}

/* The emails. None names a sender, amount or message, so a lock screen can't spoil or leak it. */
const settings = "You're getting this because you saved your inbox with this email.";
type CodeFor = "save" | "restore" | "admin";
export const mails = {
  code: (purpose: CodeFor, code: string): Mail => ({
    subject: `${code} is your ${BRAND} code`, preview: "It works for 15 minutes.", code,
    heading: { save: "Save your inbox", restore: "Open your inbox", admin: "Sign in to admin" }[purpose],
    lines: [{ save: "Enter this code to save your inbox to this email.", restore: "Enter this code to open your inbox on this phone.", admin: "Enter this code to open the admin dashboard." }[purpose]],
    small: "It works for 15 minutes. Never share it with anyone. If you didn't ask for it, you can ignore this email." }),
  greeting: (): Mail => ({ subject: "Someone sent you a surprise", preview: "It's wrapped and waiting for you.", heading: "You have a new surprise",
    lines: ["Someone wrote to you. It's wrapped and waiting in your inbox."], button: { label: "Open it", url: `${appUrl()}/inbox` }, small: `${settings} You can turn these off in your profile.` }),
  gift: (): Mail => ({ subject: "A gift has been sent to you", preview: "Open your inbox to see who it's from.", heading: "A gift is on its way to you",
    lines: ["Someone says they've just sent you a gift. Open your inbox to see who it's from, then check your bank or phone balance."], button: { label: "See my gift", url: `${appUrl()}/inbox` }, small: settings }),
  thanks: (): Mail => ({ subject: "Your gift arrived", preview: "They've confirmed they got it.", heading: "Your gift arrived!",
    lines: ["The person you gifted has confirmed they got it. Thank you for making someone's day."], button: { label: "Send another wish", url: `${appUrl()}/home` }, small: settings }),
};
export const codeEmail = (to: string, purpose: CodeFor, code: string) => sendEmail(to, mails.code(purpose, code));
export const greetingEmail = (to: string) => sendEmail(to, mails.greeting());
export const giftEmail = (to: string) => sendEmail(to, mails.gift());
export const thanksEmail = (to: string) => sendEmail(to, mails.thanks());
