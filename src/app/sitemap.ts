import type { MetadataRoute } from "next";
import { getNotes, getProjects, getSiteSettings } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [settings, projects, notes] = await Promise.all([getSiteSettings(), getProjects(), getNotes()]);
  const vis = settings.sectionVisibility;

  const entries: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), priority: 1 },
    { url: `${baseUrl}/about`, lastModified: new Date(), priority: 0.8 },
    { url: `${baseUrl}/resume`, lastModified: new Date(), priority: 0.8 },
    { url: `${baseUrl}/privacy`, lastModified: new Date(), priority: 0.3 },
  ];

  if (vis.contactSection) {
    entries.push({ url: `${baseUrl}/contact`, lastModified: new Date(), priority: 0.8 });
  }
  if (vis.projectsSection) {
    entries.push({ url: `${baseUrl}/projects`, lastModified: new Date(), priority: 0.9 });
    for (const p of projects) {
      entries.push({ url: `${baseUrl}/projects/${p.slug}`, lastModified: new Date(), priority: 0.8 });
    }
  }
  if (vis.notesSection) {
    entries.push({ url: `${baseUrl}/notes`, lastModified: new Date(), priority: 0.8 });
    for (const n of notes) {
      entries.push({ url: `${baseUrl}/notes/${n.slug}`, lastModified: new Date(n.createdAt), priority: 0.7 });
    }
  }

  return entries;
}
