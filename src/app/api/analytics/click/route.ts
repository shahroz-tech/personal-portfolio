import { NextResponse } from "next/server";
import { clickEventSchema } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const admin = await getAdminSession();
  if (admin) {
    return NextResponse.json({ ok: true, skipped: "admin" });
  }

  const ip = getClientIp(request.headers);
  if (!checkRateLimit(`click:${ip}`, 40, 60 * 1000).allowed) {
    return NextResponse.json({ ok: false }, { status: 429 });
  }

  try {
    const parsed = clickEventSchema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });

    await prisma.clickEvent.create({
      data: {
        target: parsed.data.target,
        meta: parsed.data.meta || "",
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
