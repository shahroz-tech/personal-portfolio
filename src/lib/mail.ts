import nodemailer from "nodemailer";
import { Resend } from "resend";
import { escapeHtml } from "./utils";

interface SendMailParams {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

export function getMailStatus(): { configured: boolean; provider: "smtp" | "resend" | "none" } {
  const provider = (process.env.MAIL_PROVIDER || "smtp").toLowerCase();
  if (provider === "resend" && process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL) {
    return { configured: true, provider: "resend" };
  }
  const user = process.env.GMAIL_USER || "";
  const pass = process.env.GMAIL_APP_PASSWORD || "";
  if (user && pass && !pass.includes("xxxx")) {
    return { configured: true, provider: "smtp" };
  }
  return { configured: false, provider: "none" };
}

async function sendMail(params: SendMailParams): Promise<{ sent: boolean; provider: string; error?: string }> {
  const status = getMailStatus();
  const fromName = process.env.MAIL_FROM_NAME || "Muhammad Shahroz Shahzad";

  if (!status.configured) {
    return { sent: false, provider: "none", error: "Mail credentials not configured in .env yet." };
  }

  try {
    if (status.provider === "resend") {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from = `${fromName} <${process.env.RESEND_FROM_EMAIL}>`;
      const { error } = await resend.emails.send({
        from,
        to: [params.to],
        subject: params.subject,
        html: params.html,
        text: params.text,
        replyTo: params.replyTo,
      });
      if (error) return { sent: false, provider: "resend", error: error.message };
      return { sent: true, provider: "resend" };
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"${fromName}" <${process.env.GMAIL_USER}>`,
      to: params.to,
      subject: params.subject,
      html: params.html,
      text: params.text,
      replyTo: params.replyTo,
    });
    return { sent: true, provider: "smtp" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Unknown email error";
    console.error("Mail send error:", msg);
    return { sent: false, provider: status.provider, error: msg };
  }
}

export async function sendContactDualEmails(input: {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  ownerEmail: string;
  ownerPhone: string;
}): Promise<{ ownerMail: { sent: boolean; provider: string; error?: string }; visitorMail: { sent: boolean; provider: string; error?: string } }> {
  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safePhone = escapeHtml(input.phone || "Not provided");
  const safeSubject = escapeHtml(input.subject);
  const safeMessage = escapeHtml(input.message).replace(/\n/g, "<br/>");
  const safeOwnerPhone = escapeHtml(input.ownerPhone);

  const ownerHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #f3f6f9; border: 1px solid #222a35; border-radius: 12px; padding: 24px;">
      <p style="font-size: 12px; color: #3ecf8e; font-family: monospace; margin: 0 0 8px;">NEW PORTFOLIO INQUIRY</p>
      <h2 style="margin: 0 0 16px; font-size: 20px;">${safeSubject}</h2>
      <div style="background: #131922; border: 1px solid #222a35; border-radius: 8px; padding: 14px; font-size: 13px; margin-bottom: 16px;">
        <p style="margin: 4px 0;"><strong>From:</strong> ${safeName}</p>
        <p style="margin: 4px 0;"><strong>Email:</strong> ${safeEmail}</p>
        <p style="margin: 4px 0;"><strong>Phone:</strong> ${safePhone}</p>
      </div>
      <div style="font-size: 14px; line-height: 1.65; color: #d8e0ea; white-space: normal;">${safeMessage}</div>
      <p style="font-size: 12px; color: #8b98a8; margin-top: 22px; border-top: 1px solid #222a35; padding-top: 12px;">
        Hit Reply to respond directly to ${safeEmail}. This message is also saved in your /admin/messages inbox.
      </p>
    </div>
  `;

  const visitorHtml = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #f3f6f9; border: 1px solid #222a35; border-radius: 12px; padding: 24px;">
      <p style="font-size: 12px; color: #3ecf8e; font-family: monospace; margin: 0 0 8px;">MESSAGE RECEIVED</p>
      <h2 style="margin: 0 0 12px; font-size: 20px;">Thanks for reaching out, ${safeName}.</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #c7d1dc;">
        I have received your message regarding <strong>${safeSubject}</strong> and will reply within 24 hours.
      </p>
      <div style="background: #131922; border: 1px solid #222a35; border-radius: 8px; padding: 14px; font-size: 13px; color: #9fb0c2; margin: 18px 0;">
        <p style="margin: 0 0 6px; font-family: monospace; font-size: 11px; color: #3ecf8e;">COPY OF YOUR MESSAGE</p>
        ${safeMessage}
      </div>
      <p style="font-size: 13px; color: #c7d1dc; margin: 0;">
        Best regards,<br/>
        <strong>Muhammad Shahroz Shahzad</strong><br/>
        <span style="color: #8b98a8; font-size: 12px;">Software Engineer · Phone / WhatsApp: ${safeOwnerPhone}</span>
      </p>
    </div>
  `;

  const ownerTarget = process.env.OWNER_NOTIFY_EMAIL || input.ownerEmail;

  const [ownerMail, visitorMail] = await Promise.all([
    sendMail({
      to: ownerTarget,
      subject: `[Portfolio] ${input.subject} — from ${input.name}`,
      html: ownerHtml,
      text: `New inquiry from ${input.name} (${input.email}, Phone: ${input.phone || "N/A"})\n\nSubject: ${input.subject}\n\n${input.message}`,
      replyTo: input.email,
    }),
    sendMail({
      to: input.email,
      subject: `Received: ${input.subject} — Muhammad Shahroz Shahzad`,
      html: visitorHtml,
      text: `Hi ${input.name},\n\nThanks for reaching out! I received your message regarding "${input.subject}" and will reply within 24 hours.\n\nYour message:\n${input.message}\n\nBest regards,\nMuhammad Shahroz Shahzad\n${input.ownerPhone}`,
      replyTo: ownerTarget,
    }),
  ]);

  return { ownerMail, visitorMail };
}

export async function sendAdminReplyEmail(input: {
  to: string;
  recipientName: string;
  originalSubject: string;
  replyText: string;
  ownerEmail: string;
}): Promise<{ sent: boolean; provider: string; error?: string }> {
  const safeName = escapeHtml(input.recipientName);
  const safeSubject = escapeHtml(input.originalSubject);
  const safeReply = escapeHtml(input.replyText).replace(/\n/g, "<br/>");

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #f3f6f9; border: 1px solid #222a35; border-radius: 12px; padding: 24px;">
      <p style="font-size: 12px; color: #3ecf8e; font-family: monospace; margin: 0 0 8px;">RE: ${safeSubject}</p>
      <p style="font-size: 14px; line-height: 1.6;">Hi ${safeName},</p>
      <div style="font-size: 14px; line-height: 1.65; color: #d8e0ea; margin: 14px 0;">${safeReply}</div>
      <p style="font-size: 13px; color: #8b98a8; margin-top: 20px; border-top: 1px solid #222a35; padding-top: 12px;">
        — Muhammad Shahroz Shahzad
      </p>
    </div>
  `;

  return sendMail({
    to: input.to,
    subject: `Re: ${input.originalSubject}`,
    html,
    text: `Hi ${input.recipientName},\n\n${input.replyText}\n\n— Muhammad Shahroz Shahzad`,
    replyTo: process.env.OWNER_NOTIFY_EMAIL || input.ownerEmail,
  });
}

export async function sendSubscriberWelcomeEmail(email: string, ownerEmail: string) {
  const safeEmail = escapeHtml(email);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mshahroz.vercel.app";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; background: #0d1117; color: #f3f6f9; border: 1px solid #222a35; border-radius: 12px; padding: 24px;">
      <p style="font-size: 12px; color: #3ecf8e; font-family: monospace; margin: 0 0 8px;">SUBSCRIPTION CONFIRMED</p>
      <h2 style="margin: 0 0 12px; font-size: 20px;">Welcome to Engineering Notes</h2>
      <p style="font-size: 14px; line-height: 1.6; color: #c7d1dc;">
        Thanks for subscribing with <strong>${safeEmail}</strong>. You&apos;ll receive occasional practical notes on Laravel, Next.js, Python Flask APIs, PostgreSQL, and Redis — zero spam.
      </p>
      <p style="margin: 20px 0 0;">
        <a href="${escapeHtml(siteUrl)}/notes" style="display: inline-block; background: #3ecf8e; color: #041910; font-weight: 600; text-decoration: none; padding: 10px 18px; border-radius: 8px; font-size: 13px;">Browse Notes</a>
      </p>
      <p style="font-size: 12px; color: #8b98a8; margin-top: 22px; border-top: 1px solid #222a35; padding-top: 12px;">
        — Muhammad Shahroz Shahzad
      </p>
    </div>
  `;

  return sendMail({
    to: email,
    subject: "Welcome to Muhammad Shahroz Shahzad's Engineering Notes",
    html,
    text: `Thanks for subscribing with ${email}!\n\nYou'll receive occasional notes on Laravel, Next.js, Python Flask APIs, PostgreSQL, and Redis.\n\nBrowse notes: ${siteUrl}/notes\n\n— Muhammad Shahroz Shahzad`,
    replyTo: process.env.OWNER_NOTIFY_EMAIL || ownerEmail,
  });
}
