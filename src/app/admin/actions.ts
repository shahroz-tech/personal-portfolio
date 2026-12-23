"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import {
  clearAdminCookie,
  createSessionToken,
  invalidateAdminSessionCache,
  requireAdminSession,
  setAdminCookie,
} from "@/lib/auth";
import { invalidateCache } from "@/lib/server-cache";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { deleteFromStorage } from "@/lib/storage";
import { sendAdminReplyEmail } from "@/lib/mail";
import {
  loginSchema,
  noteSchema,
  projectSchema,
  siteSettingsSchema,
} from "@/lib/validation";
import {
  estimateReadMinutes,
  isValidSafeUrl,
  parseCsvList,
  slugify,
} from "@/lib/utils";

function revalidatePortfolio() {
  invalidateCache("data:");
  invalidateCache("admin:");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/projects/[slug]", "page");
  revalidatePath("/notes");
  revalidatePath("/notes/[slug]", "page");
  revalidatePath("/about");
  revalidatePath("/resume");
  revalidatePath("/contact");
  revalidatePath("/sitemap.xml");
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/admin/notes");
  revalidatePath("/admin/messages");
  revalidatePath("/admin/settings");
}

function assertDb() {
  if (!isDatabaseConfigured()) {
    throw new Error("Supabase PostgreSQL is not configured yet. Add DATABASE_URL and DIRECT_URL to .env first.");
  }
}

export async function loginAction(email: string, password: string): Promise<{ ok: boolean; error?: string }> {
  const hdrs = await headers();
  const ip = getClientIp(hdrs);
  const rl = checkRateLimit(`login:${ip}`, 8, 15 * 60 * 1000);
  if (!rl.allowed) {
    return { ok: false, error: `Too many login attempts. Wait ${rl.retryAfterSeconds}s.` };
  }

  const parsed = loginSchema.safeParse({ email, password });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid credentials." };
  }

  const normalizedEmail = parsed.data.email.toLowerCase().trim();

  if (isDatabaseConfigured()) {
    const user = await prisma.adminUser.findUnique({ where: { email: normalizedEmail } });
    if (!user) return { ok: false, error: "Invalid email or password." };
    const match = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!match) return { ok: false, error: "Invalid email or password." };

    const token = createSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      ver: user.sessionVersion,
    });
    await setAdminCookie(token);
    return { ok: true };
  }

  // Dev-only preview mode when Supabase isn't wired up yet (requires explicit env vars or fails closed)
  const envEmail = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const envPassword = process.env.ADMIN_PASSWORD || "";
  if (!envEmail || !envPassword) {
    return {
      ok: false,
      error: "Database not configured yet. Copy .env.example to .env and set Supabase or ADMIN_EMAIL / ADMIN_PASSWORD.",
    };
  }
  if (normalizedEmail !== envEmail || parsed.data.password !== envPassword) {
    return { ok: false, error: "Invalid email or password." };
  }

  const token = createSessionToken({
    sub: "env-dev-admin",
    email: envEmail,
    name: "Admin",
    ver: 1,
  });
  await setAdminCookie(token);
  return { ok: true };
}

export async function logoutAction() {
  await clearAdminCookie();
  redirect("/admin/login");
}

// ==================== PASSWORD CHANGE ====================
export async function changePasswordAction(currentPassword: string, newPassword: string) {
  const session = await requireAdminSession();
  assertDb();

  if (newPassword.length < 10) {
    return { ok: false, error: "New password must be at least 10 characters." };
  }

  const user = await prisma.adminUser.findUnique({ where: { id: session.sub } });
  if (!user) return { ok: false, error: "Admin user not found." };

  const match = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!match) return { ok: false, error: "Current password is incorrect." };

  const passwordHash = await bcrypt.hash(newPassword, 12);
  const updated = await prisma.adminUser.update({
    where: { id: user.id },
    data: { passwordHash, sessionVersion: { increment: 1 } },
  });

  // Re-issue cookie with incremented sessionVersion so other devices are signed out
  invalidateAdminSessionCache(updated.id);
  const token = createSessionToken({
    sub: updated.id,
    email: updated.email,
    name: updated.name,
    ver: updated.sessionVersion,
  });
  await setAdminCookie(token);
  return { ok: true };
}

// ==================== SITE SETTINGS & VISIBILITY ====================
export async function saveSiteSettingsAction(raw: unknown) {
  await requireAdminSession();
  assertDb();

  const parsed = siteSettingsSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid settings." };
  }
  const d = parsed.data;
  if (
    !isValidSafeUrl(d.githubUrl) ||
    !isValidSafeUrl(d.linkedinUrl) ||
    !isValidSafeUrl(d.fiverrUrl) ||
    !isValidSafeUrl(d.upworkUrl) ||
    !isValidSafeUrl(d.calUrl)
  ) {
    return { ok: false, error: "One or more URLs are invalid." };
  }

  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: { ...d },
    create: { id: "singleton", ...d },
  });

  revalidatePortfolio();
  return { ok: true };
}

// ==================== PROJECTS ====================
export async function saveProjectAction(id: string | null, raw: unknown) {
  await requireAdminSession();
  assertDb();

  const parsed = projectSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid project fields." };
  }
  const d = parsed.data;
  if (!isValidSafeUrl(d.githubUrl) || !isValidSafeUrl(d.liveUrl)) {
    return { ok: false, error: "GitHub or Live URL is invalid." };
  }

  const slug = slugify(d.slug || d.title) || `project-${Date.now()}`;
  const data = {
    slug,
    title: d.title,
    summary: d.summary,
    description: d.description,
    caseStudyMd: d.caseStudyMd,
    category: d.category,
    badge: d.badge,
    statusLabel: d.statusLabel,
    miniPreviewText: d.miniPreviewText,
    techStack: parseCsvList(d.techStack),
    githubUrl: d.githubUrl,
    liveUrl: d.liveUrl,
    bentoSpan: d.bentoSpan,
    featured: d.featured,
    enabled: d.enabled,
    sortOrder: d.sortOrder,
    apiPlayground: d.apiPlayground === undefined ? undefined : d.apiPlayground ?? undefined,
  };

  try {
    if (id) {
      await prisma.project.update({ where: { id }, data });
    } else {
      await prisma.project.create({ data });
    }
    revalidatePortfolio();
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not save project.";
    return { ok: false, error: msg.includes("Unique constraint") ? "Slug already exists." : msg };
  }
}

export async function toggleProjectFieldAction(id: string, field: "enabled" | "featured", value: boolean) {
  await requireAdminSession();
  assertDb();

  await prisma.project.update({
    where: { id },
    data: field === "enabled" ? { enabled: value } : { featured: value },
  });
  revalidatePortfolio();
  return { ok: true };
}

export async function reorderProjectAction(id: string, direction: "up" | "down") {
  await requireAdminSession();
  assertDb();

  const list = await prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] });
  const idx = list.findIndex((p) => p.id === id);
  const swapIdx = direction === "up" ? idx - 1 : idx + 1;
  if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return { ok: true };

  const a = list[idx];
  const b = list[swapIdx];
  await prisma.$transaction([
    prisma.project.update({ where: { id: a.id }, data: { sortOrder: swapIdx } }),
    prisma.project.update({ where: { id: b.id }, data: { sortOrder: idx } }),
  ]);
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteProjectAction(id: string) {
  await requireAdminSession();
  assertDb();

  const shots = await prisma.projectScreenshot.findMany({ where: { projectId: id } });
  for (const s of shots) {
    if (s.storagePath) await deleteFromStorage("project-screenshots", s.storagePath);
  }
  await prisma.project.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

export async function setCoverScreenshotAction(projectId: string, screenshotId: string) {
  await requireAdminSession();
  assertDb();

  await prisma.$transaction([
    prisma.projectScreenshot.updateMany({ where: { projectId }, data: { isCover: false } }),
    prisma.projectScreenshot.update({ where: { id: screenshotId }, data: { isCover: true } }),
  ]);
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteScreenshotAction(screenshotId: string) {
  await requireAdminSession();
  assertDb();

  const shot = await prisma.projectScreenshot.findUnique({ where: { id: screenshotId } });
  if (!shot) return { ok: false, error: "Screenshot not found." };
  if (shot.storagePath) await deleteFromStorage("project-screenshots", shot.storagePath);
  await prisma.projectScreenshot.delete({ where: { id: screenshotId } });

  if (shot.isCover) {
    const next = await prisma.projectScreenshot.findFirst({
      where: { projectId: shot.projectId },
      orderBy: { sortOrder: "asc" },
    });
    if (next) {
      await prisma.projectScreenshot.update({ where: { id: next.id }, data: { isCover: true } });
    }
  }
  revalidatePortfolio();
  return { ok: true };
}

// ==================== NOTES ====================
export async function saveNoteAction(id: string | null, raw: unknown) {
  await requireAdminSession();
  assertDb();

  const parsed = noteSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || "Invalid note fields." };
  }
  const d = parsed.data;
  const slug = slugify(d.slug || d.title) || `note-${Date.now()}`;
  const data = {
    slug,
    title: d.title,
    excerpt: d.excerpt,
    contentMd: d.contentMd,
    coverUrl: d.coverUrl,
    tags: parseCsvList(d.tags),
    readMinutes: estimateReadMinutes(d.contentMd),
    published: d.published,
  };

  try {
    if (id) await prisma.note.update({ where: { id }, data });
    else await prisma.note.create({ data });
    revalidatePortfolio();
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Could not save note.";
    return { ok: false, error: msg.includes("Unique constraint") ? "Slug already exists." : msg };
  }
}

export async function toggleNotePublishedAction(id: string, published: boolean) {
  await requireAdminSession();
  assertDb();
  await prisma.note.update({ where: { id }, data: { published } });
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteNoteAction(id: string) {
  await requireAdminSession();
  assertDb();
  await prisma.note.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteSubscriberAction(id: string) {
  await requireAdminSession();
  assertDb();
  await prisma.subscriber.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

// ==================== MESSAGES ====================
export async function updateMessageStatusAction(id: string, status: "unread" | "read" | "replied" | "archived") {
  await requireAdminSession();
  assertDb();
  await prisma.contactMessage.update({ where: { id }, data: { status } });
  revalidatePortfolio();
  return { ok: true };
}

export async function replyMessageAction(id: string, replyText: string) {
  await requireAdminSession();
  assertDb();

  const trimmed = replyText.trim();
  if (trimmed.length < 3) return { ok: false, error: "Reply text is too short." };

  const msg = await prisma.contactMessage.findUnique({ where: { id } });
  if (!msg) return { ok: false, error: "Message not found." };

  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  const mailRes = await sendAdminReplyEmail({
    to: msg.email,
    recipientName: msg.name,
    originalSubject: msg.subject,
    replyText: trimmed,
    ownerEmail: settings?.email || "shahrozshahzad17@gmail.com",
  });

  await prisma.contactMessage.update({
    where: { id },
    data: { status: "replied", replyText: trimmed, repliedAt: new Date() },
  });

  revalidatePortfolio();
  return { ok: true, mailSent: mailRes.sent, mailError: mailRes.error };
}

export async function deleteMessageAction(id: string) {
  await requireAdminSession();
  assertDb();
  await prisma.contactMessage.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

// ==================== EXPERIENCE / NOW / TESTIMONIALS / CERTIFICATIONS ====================
export async function saveExperienceAction(
  id: string | null,
  payload: { role: string; company: string; location: string; periodLabel: string; badge: string; highlights: string; visible: boolean }
) {
  await requireAdminSession();
  assertDb();
  const data = {
    role: payload.role.trim(),
    company: payload.company.trim(),
    location: payload.location.trim(),
    periodLabel: payload.periodLabel.trim(),
    badge: payload.badge.trim(),
    highlights: payload.highlights.split("\n").map((l) => l.trim()).filter(Boolean),
    visible: payload.visible,
  };
  if (id) await prisma.experience.update({ where: { id }, data });
  else await prisma.experience.create({ data });
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteExperienceAction(id: string) {
  await requireAdminSession();
  assertDb();
  await prisma.experience.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

export async function saveNowUpdateAction(payload: { dateLabel: string; title: string; description: string; isCurrent: boolean }) {
  await requireAdminSession();
  assertDb();
  await prisma.nowUpdate.create({ data: { ...payload, visible: true } });
  revalidatePortfolio();
  return { ok: true };
}

export async function toggleNowUpdateAction(id: string, visible: boolean) {
  await requireAdminSession();
  assertDb();
  await prisma.nowUpdate.update({ where: { id }, data: { visible } });
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteNowUpdateAction(id: string) {
  await requireAdminSession();
  assertDb();
  await prisma.nowUpdate.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

export async function saveTestimonialAction(payload: { name: string; role: string; company: string; quote: string }) {
  await requireAdminSession();
  assertDb();
  await prisma.testimonial.create({ data: { ...payload, visible: true } });
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteTestimonialAction(id: string) {
  await requireAdminSession();
  assertDb();
  await prisma.testimonial.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

export async function saveCertificationAction(
  payload: { title: string; issuer: string; yearLabel: string; credentialUrl: string },
  id?: string | null
) {
  await requireAdminSession();
  assertDb();
  if (!isValidSafeUrl(payload.credentialUrl)) return { ok: false, error: "Invalid credential URL." };
  if (id) {
    await prisma.certification.update({ where: { id }, data: { ...payload } });
  } else {
    await prisma.certification.create({ data: { ...payload, visible: true } });
  }
  revalidatePortfolio();
  return { ok: true };
}

export async function deleteCertificationAction(id: string) {
  await requireAdminSession();
  assertDb();
  await prisma.certification.delete({ where: { id } });
  revalidatePortfolio();
  return { ok: true };
}

// ==================== ANALYTICS ====================
export async function deleteSessionAction(sessionId: string) {
  await requireAdminSession();
  assertDb();
  const cleanId = sessionId.trim();
  if (!cleanId) return { ok: false, error: "Invalid session ID." };
  await prisma.pageViewEvent.deleteMany({ where: { sessionId: cleanId } });
  revalidatePortfolio();
  return { ok: true };
}

export async function resetAnalyticsAction() {
  await requireAdminSession();
  assertDb();
  await prisma.$transaction([
    prisma.pageViewEvent.deleteMany(),
    prisma.clickEvent.deleteMany(),
  ]);
  revalidatePortfolio();
  return { ok: true };
}
