import crypto from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { prisma, isDatabaseConfigured } from "./prisma";
import { cached, invalidateCache } from "./server-cache";

export const ADMIN_COOKIE_NAME = "portfolio_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionPayload {
  sub: string;
  email: string;
  name: string;
  ver: number;
  exp: number;
}

function getSecret(): string {
  const secret = process.env.SESSION_SECRET || "";
  if (secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set (min 16 characters) in production.");
  }
  return "dev-only-ephemeral-secret-replace-in-env-local";
}

function sign(data: string): string {
  return crypto.createHmac("sha256", getSecret()).update(data).digest("base64url");
}

export function createSessionToken(payload: Omit<SessionPayload, "exp">): string {
  const full: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const body = Buffer.from(JSON.stringify(full), "utf8").toString("base64url");
  const sig = sign(body);
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  let expected: string;
  try {
    expected = sign(body);
  } catch {
    return null;
  }

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (!parsed.sub || !parsed.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function invalidateAdminSessionCache(userId?: string): void {
  invalidateCache(userId ? `auth:${userId}` : "auth:");
}

/**
 * Deduplicated per request via React cache() and backed by a 60s in-memory
 * sessionVersion cache (immediately revoked on password change).
 * Avoids a 1.3s+ remote DB round trip on every admin sidebar click.
 */
export const getAdminSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const payload = verifySessionToken(token);
  if (!payload) return null;

  if (isDatabaseConfigured()) {
    try {
      const user = await cached(`auth:${payload.sub}`, 60_000, () =>
        prisma.adminUser.findUnique({
          where: { id: payload.sub },
          select: { id: true, email: true, name: true, sessionVersion: true },
        })
      );
      if (!user || user.sessionVersion !== payload.ver) return null;
      return { ...payload, email: user.email, name: user.name };
    } catch {
      return null;
    }
  }

  return payload;
});

export async function requireAdminSession(): Promise<SessionPayload> {
  const session = await getAdminSession();
  if (!session) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}

export async function setAdminCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
