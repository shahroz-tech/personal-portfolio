import { prisma, isDatabaseConfigured } from "./prisma";
import { cached } from "./server-cache";
import {
  DEFAULT_CERTIFICATIONS,
  DEFAULT_EXPERIENCES,
  DEFAULT_NOTES,
  DEFAULT_NOW_UPDATES,
  DEFAULT_PROJECTS,
  DEFAULT_SECTION_VISIBILITY,
  DEFAULT_SETTINGS,
  DEFAULT_TESTIMONIALS,
} from "./default-data";
import type {
  ApiPlaygroundConfig,
  CertificationDTO,
  DesignStyle,
  ExperienceDTO,
  NoteDTO,
  NowUpdateDTO,
  ProjectDTO,
  SectionVisibility,
  SiteSettingsDTO,
  TestimonialDTO,
  ThemeMode,
} from "./types";

const DATA_TTL_MS = 60_000;

function mergeVisibility(raw: unknown): SectionVisibility {
  const obj = (raw && typeof raw === "object" ? raw : {}) as Partial<SectionVisibility>;
  return { ...DEFAULT_SECTION_VISIBILITY, ...obj };
}

function mapProject(row: {
  id: string;
  slug: string;
  title: string;
  summary: string;
  description: string;
  caseStudyMd: string;
  category: string;
  badge: string;
  statusLabel: string;
  miniPreviewText: string;
  techStack: string[];
  githubUrl: string;
  liveUrl: string;
  apiPlayground: unknown;
  bentoSpan: string;
  featured: boolean;
  enabled: boolean;
  sortOrder: number;
  screenshots: {
    id: string;
    projectId: string;
    url: string;
    storagePath: string;
    alt: string;
    caption: string;
    isCover: boolean;
    sortOrder: number;
  }[];
}): ProjectDTO {
  return {
    ...row,
    apiPlayground: (row.apiPlayground as ApiPlaygroundConfig | null) ?? null,
    screenshots: row.screenshots,
  };
}

export async function getSiteSettings(): Promise<SiteSettingsDTO> {
  if (!isDatabaseConfigured()) return DEFAULT_SETTINGS;
  try {
    return await cached("data:settings", DATA_TTL_MS, async () => {
      const row = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
      if (!row) return DEFAULT_SETTINGS;
      return {
        ...row,
        defaultDesign: (["hybrid", "mono", "swiss", "glass"].includes(row.defaultDesign)
          ? row.defaultDesign
          : "hybrid") as DesignStyle,
        defaultTheme: (row.defaultTheme === "light" ? "light" : "dark") as ThemeMode,
        sectionVisibility: mergeVisibility(row.sectionVisibility),
      };
    });
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getProjects(opts?: { includeDisabled?: boolean }): Promise<ProjectDTO[]> {
  const includeDisabled = Boolean(opts?.includeDisabled);
  if (!isDatabaseConfigured()) {
    return includeDisabled ? DEFAULT_PROJECTS : DEFAULT_PROJECTS.filter((p) => p.enabled);
  }
  try {
    const all = await cached("data:projects:all", DATA_TTL_MS, async () => {
      const rows = await prisma.project.findMany({
        orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
        include: { screenshots: { orderBy: [{ isCover: "desc" }, { sortOrder: "asc" }, { createdAt: "asc" }] } },
      });
      return rows.map(mapProject);
    });
    return includeDisabled ? all : all.filter((p) => p.enabled);
  } catch {
    return includeDisabled ? DEFAULT_PROJECTS : DEFAULT_PROJECTS.filter((p) => p.enabled);
  }
}

export async function getProjectBySlug(slug: string, opts?: { includeDisabled?: boolean }): Promise<ProjectDTO | null> {
  const list = await getProjects({ includeDisabled: opts?.includeDisabled });
  return list.find((p) => p.slug === slug) ?? null;
}

export async function getNotes(opts?: { includeDrafts?: boolean }): Promise<NoteDTO[]> {
  const includeDrafts = Boolean(opts?.includeDrafts);
  if (!isDatabaseConfigured()) {
    return includeDrafts ? DEFAULT_NOTES : DEFAULT_NOTES.filter((n) => n.published);
  }
  try {
    const all = await cached("data:notes:all", DATA_TTL_MS, async () => {
      const rows = await prisma.note.findMany({ orderBy: { createdAt: "desc" } });
      return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() }));
    });
    return includeDrafts ? all : all.filter((n) => n.published);
  } catch {
    return includeDrafts ? DEFAULT_NOTES : DEFAULT_NOTES.filter((n) => n.published);
  }
}

export async function getNoteBySlug(slug: string, opts?: { includeDrafts?: boolean }): Promise<NoteDTO | null> {
  const list = await getNotes({ includeDrafts: opts?.includeDrafts });
  return list.find((n) => n.slug === slug) ?? null;
}

export async function getExperiences(opts?: { includeHidden?: boolean }): Promise<ExperienceDTO[]> {
  const includeHidden = Boolean(opts?.includeHidden);
  if (!isDatabaseConfigured()) {
    return includeHidden ? DEFAULT_EXPERIENCES : DEFAULT_EXPERIENCES.filter((e) => e.visible);
  }
  try {
    const all = await cached("data:experiences:all", DATA_TTL_MS, () =>
      prisma.experience.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] })
    );
    return includeHidden ? all : all.filter((e) => e.visible);
  } catch {
    return includeHidden ? DEFAULT_EXPERIENCES : DEFAULT_EXPERIENCES.filter((e) => e.visible);
  }
}

export async function getNowUpdates(opts?: { includeHidden?: boolean }): Promise<NowUpdateDTO[]> {
  const includeHidden = Boolean(opts?.includeHidden);
  if (!isDatabaseConfigured()) {
    return includeHidden ? DEFAULT_NOW_UPDATES : DEFAULT_NOW_UPDATES.filter((u) => u.visible);
  }
  try {
    const all = await cached("data:nowUpdates:all", DATA_TTL_MS, () =>
      prisma.nowUpdate.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] })
    );
    return includeHidden ? all : all.filter((u) => u.visible);
  } catch {
    return includeHidden ? DEFAULT_NOW_UPDATES : DEFAULT_NOW_UPDATES.filter((u) => u.visible);
  }
}

export async function getTestimonials(opts?: { includeHidden?: boolean }): Promise<TestimonialDTO[]> {
  const includeHidden = Boolean(opts?.includeHidden);
  if (!isDatabaseConfigured()) {
    return includeHidden ? DEFAULT_TESTIMONIALS : DEFAULT_TESTIMONIALS.filter((t) => t.visible);
  }
  try {
    const all = await cached("data:testimonials:all", DATA_TTL_MS, () =>
      prisma.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] })
    );
    return includeHidden ? all : all.filter((t) => t.visible);
  } catch {
    return DEFAULT_TESTIMONIALS;
  }
}

export async function getCertifications(opts?: { includeHidden?: boolean }): Promise<CertificationDTO[]> {
  const includeHidden = Boolean(opts?.includeHidden);
  if (!isDatabaseConfigured()) {
    return includeHidden ? DEFAULT_CERTIFICATIONS : DEFAULT_CERTIFICATIONS.filter((c) => c.visible);
  }
  try {
    const all = await cached("data:certifications:all", DATA_TTL_MS, () =>
      prisma.certification.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }] })
    );
    return includeHidden ? all : all.filter((c) => c.visible);
  } catch {
    return DEFAULT_CERTIFICATIONS;
  }
}
