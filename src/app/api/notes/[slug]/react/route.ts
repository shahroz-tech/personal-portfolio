import { NextResponse } from "next/server";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { invalidateCache } from "@/lib/server-cache";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const ip = getClientIp(request.headers);
  if (!checkRateLimit(`react:${ip}`, 30, 60 * 1000).allowed) {
    return NextResponse.json({ error: "Too fast" }, { status: 429 });
  }

  let type = "view";
  try {
    const body = (await request.json()) as { type?: string };
    type = body.type === "clap" ? "clap" : "view";
  } catch {}

  try {
    const updated = await prisma.note.update({
      where: { slug },
      data: type === "clap" ? { claps: { increment: 1 } } : { views: { increment: 1 } },
      select: { views: true, claps: true },
    });
    invalidateCache("data:notes:");
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }
}
