import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { invalidateCache } from "@/lib/server-cache";
import { getSiteSettings } from "@/lib/data";
import { sendContactDualEmails } from "@/lib/mail";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: `Too many messages. Please wait ${rl.retryAfterSeconds}s and try again.` },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid input." }, { status: 400 });
  }

  // Honeypot silently succeeds without emailing or storing spam
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, saved: false, ownerMailSent: false, visitorMailSent: false });
  }

  const settings = await getSiteSettings();
  let saved = false;

  if (isDatabaseConfigured()) {
    try {
      await prisma.contactMessage.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone || "",
          subject: parsed.data.subject,
          message: parsed.data.message,
          status: "unread",
        },
      });
      saved = true;
      invalidateCache("admin:messages");
      invalidateCache("admin:unreadCount");
      invalidateCache("admin:analytics");
    } catch (err) {
      console.error("Failed to save contact message:", err);
    }
  }

  const mailResult = await sendContactDualEmails({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    subject: parsed.data.subject,
    message: parsed.data.message,
    ownerEmail: settings.email,
    ownerPhone: settings.phone,
  });

  return NextResponse.json({
    ok: true,
    saved,
    ownerMailSent: mailResult.ownerMail.sent,
    visitorMailSent: mailResult.visitorMail.sent,
    provider: mailResult.ownerMail.provider,
  });
}
