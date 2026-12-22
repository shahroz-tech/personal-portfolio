import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { invalidateCache } from "@/lib/server-cache";

const LIKED_COOKIE = "portfolio_note_likes";

async function getLikedSet(): Promise<Set<string>> {
  const store = await cookies();
  const raw = store.get(LIKED_COOKIE)?.value || "";
  if (!raw) return new Set();
  return new Set(
    raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 100)
  );
}

function setLikedCookie(res: NextResponse, liked: Set<string>) {
  res.cookies.set(LIKED_COOKIE, Array.from(liked).slice(0, 100).join(","), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
}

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

  let type: "view" | "clap" | "unclap" = "view";
  try {
    const body = (await request.json()) as { type?: string };
    if (body.type === "clap") type = "clap";
    else if (body.type === "unclap") type = "unclap";
  } catch {}

  try {
    if (type === "view") {
      const updated = await prisma.note.update({
        where: { slug },
        data: { views: { increment: 1 } },
        select: { views: true, claps: true },
      });
      invalidateCache("data:notes:");
      const liked = await getLikedSet();
      return NextResponse.json({ ...updated, hasLiked: liked.has(slug) });
    }

    const liked = await getLikedSet();
    const alreadyLiked = liked.has(slug);

    if (type === "clap") {
      if (alreadyLiked) {
        const current = await prisma.note.findUnique({
          where: { slug },
          select: { views: true, claps: true },
        });
        if (!current) return NextResponse.json({ error: "Note not found" }, { status: 404 });
        return NextResponse.json({ ...current, hasLiked: true, alreadyLiked: true });
      }
      const updated = await prisma.note.update({
        where: { slug },
        data: { claps: { increment: 1 } },
        select: { views: true, claps: true },
      });
      liked.add(slug);
      invalidateCache("data:notes:");
      const res = NextResponse.json({ ...updated, hasLiked: true });
      setLikedCookie(res, liked);
      return res;
    }

    // type === "unclap"
    if (!alreadyLiked) {
      const current = await prisma.note.findUnique({
        where: { slug },
        select: { views: true, claps: true },
      });
      if (!current) return NextResponse.json({ error: "Note not found" }, { status: 404 });
      return NextResponse.json({ ...current, hasLiked: false });
    }

    const existing = await prisma.note.findUnique({
      where: { slug },
      select: { id: true, claps: true, views: true },
    });
    if (!existing) return NextResponse.json({ error: "Note not found" }, { status: 404 });

    const nextClaps = Math.max(0, existing.claps - 1);
    const updated = await prisma.note.update({
      where: { id: existing.id },
      data: { claps: nextClaps },
      select: { views: true, claps: true },
    });
    liked.delete(slug);
    invalidateCache("data:notes:");
    const res = NextResponse.json({ ...updated, hasLiked: false });
    setLikedCookie(res, liked);
    return res;
  } catch {
    return NextResponse.json({ error: "Note not found" }, { status: 404 });
  }
}
