import { NextResponse } from "next/server";
import { subscribeSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { invalidateCache } from "@/lib/server-cache";
import { getSiteSettings } from "@/lib/data";
import { sendSubscriberWelcomeEmail } from "@/lib/mail";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`subscribe:${ip}`, 8, 10 * 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many requests. Please wait a bit." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = subscribeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || "Invalid email." }, { status: 400 });
  }

  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({ ok: true, message: "Subscribed!" });
  }

  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, message: "Preview mode: connect Supabase to save subscribers." });
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const existing = await prisma.subscriber.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ ok: true, alreadySubscribed: true, message: "You're already subscribed!" });
    }

    await prisma.subscriber.create({ data: { email } });
    invalidateCache("admin:subscribers");
    invalidateCache("admin:subscriberCount");

    const settings = await getSiteSettings();
    const mail = await sendSubscriberWelcomeEmail(email, settings.email);

    return NextResponse.json({
      ok: true,
      welcomeSent: mail.sent,
      message: mail.sent
        ? "Subscribed! A welcome email has been sent to your inbox."
        : "Subscribed to new engineering notes!",
    });
  } catch {
    return NextResponse.json({ error: "Could not save subscription right now." }, { status: 500 });
  }
}
