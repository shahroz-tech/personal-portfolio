import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function isValidSafeUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" || parsed.protocol === "mailto:" || parsed.protocol === "tel:";
  } catch {
    return false;
  }
}

export function estimateReadMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 190));
}

export function parseCsvList(input: string | string[]): string[] {
  if (Array.isArray(input)) {
    return input.map((s) => s.trim()).filter(Boolean);
  }
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function csvEscape(value: unknown): string {
  const str = String(value ?? "");
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function getDeviceAndBrowser(userAgent: string): { device: string; browser: string; isBot: boolean } {
  const ua = userAgent.toLowerCase();
  const botPattern = /(bot|crawler|spider|slurp|lighthouse|headless|pingdom|uptime|curl|wget|python-requests|vercel-screenshot)/i;
  const isBot = botPattern.test(ua);

  let device = "Desktop";
  if (/ipad|tablet/.test(ua)) device = "Tablet";
  else if (/mobile|iphone|android/.test(ua)) device = "Mobile";

  let browser = "Browser";
  if (/edg\//.test(ua)) browser = "Edge";
  else if (/chrome\//.test(ua) && !/chromium/.test(ua)) browser = "Chrome";
  else if (/firefox\//.test(ua)) browser = "Firefox";
  else if (/safari\//.test(ua) && !/chrome/.test(ua)) browser = "Safari";
  else if (/opr\//.test(ua)) browser = "Opera";

  return { device, browser, isBot };
}

export function sanitizeReferrer(ref: string | null): string {
  if (!ref) return "Direct";
  try {
    const parsed = new URL(ref);
    return parsed.hostname.replace(/^www\./, "") || "Direct";
  } catch {
    return "Direct";
  }
}
