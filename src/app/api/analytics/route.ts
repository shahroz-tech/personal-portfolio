import { NextResponse } from "next/server";
import { analyticsEventSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { getDeviceAndBrowser, sanitizeReferrer } from "@/lib/utils";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, skipped: "db_not_configured" });
  }

  // Exclude logged-in admin sessions so owner edits never inflate analytics
  const admin = await getAdminSession();
  if (admin) {
    return NextResponse.json({ ok: true, skipped: "admin_session" });
  }

  const ua = request.headers.get("user-agent") || "";
  const { device, browser, isBot } = getDeviceAndBrowser(ua);
  if (isBot) {
    return NextResponse.json({ ok: true, skipped: "bot" });
  }

  const ip = getClientIp(request.headers);
  const rl = checkRateLimit(`analytics:${ip}`, 90, 60 * 1000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success || parsed.data.path.startsWith("/admin")) {
    return NextResponse.json({ ok: true, skipped: "ignored" });
  }

  const country = request.headers.get("x-vercel-ip-country") || "";
  const cityRaw = request.headers.get("x-vercel-ip-city") || "";
  const city = cityRaw ? decodeURIComponent(cityRaw) : "";
  const referrer = sanitizeReferrer(parsed.data.referrer || null);

  try {
    const existing = await prisma.pageViewEvent.findFirst({
      where: {
        sessionId: parsed.data.sessionId,
        path: parsed.data.path,
      },
      orderBy: { createdAt: "desc" },
    });

    if (existing && Date.now() - existing.createdAt.getTime() < 4 * 60 * 60 * 1000) {
      await prisma.pageViewEvent.update({
        where: { id: existing.id },
        data: {
          durationSeconds: Math.max(existing.durationSeconds, parsed.data.durationSeconds),
        },
      });
    } else {
      await prisma.pageViewEvent.create({
        data: {
          sessionId: parsed.data.sessionId,
          path: parsed.data.path,
          referrer,
          country,
          city,
          device,
          browser,
          durationSeconds: parsed.data.durationSeconds,
        },
      });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
