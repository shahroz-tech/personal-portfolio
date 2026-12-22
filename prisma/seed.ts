import { Prisma, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_SECTION_VISIBILITY, DEFAULT_EXPERIENCES, DEFAULT_NOTES, DEFAULT_NOW_UPDATES, DEFAULT_PROJECTS } from "../src/lib/default-data";

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "shahrozshahzad17@gmail.com").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMeToAStrongPassword!2026";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "Muhammad Shahroz Shahzad",
      passwordHash,
    },
  });

  await prisma.siteSettings.upsert({
    where: { id: "singleton" },
    update: {},
    create: {
      id: "singleton",
      sectionVisibility: DEFAULT_SECTION_VISIBILITY as unknown as Prisma.InputJsonValue,
    },
  });

  for (const [idx, p] of DEFAULT_PROJECTS.entries()) {
    await prisma.project.upsert({
      where: { slug: p.slug },
      update: {},
      create: {
        slug: p.slug,
        title: p.title,
        summary: p.summary,
        description: p.description,
        caseStudyMd: p.caseStudyMd,
        category: p.category,
        badge: p.badge,
        statusLabel: p.statusLabel,
        miniPreviewText: p.miniPreviewText,
        techStack: p.techStack,
        githubUrl: p.githubUrl,
        liveUrl: p.liveUrl,
        apiPlayground: p.apiPlayground ? (p.apiPlayground as unknown as Prisma.InputJsonValue) : undefined,
        bentoSpan: p.bentoSpan,
        featured: p.featured,
        enabled: p.enabled,
        sortOrder: idx,
      },
    });
  }

  for (const n of DEFAULT_NOTES) {
    await prisma.note.upsert({
      where: { slug: n.slug },
      update: {},
      create: {
        slug: n.slug,
        title: n.title,
        excerpt: n.excerpt,
        contentMd: n.contentMd,
        tags: n.tags,
        readMinutes: n.readMinutes,
        published: n.published,
        views: n.views,
        claps: n.claps,
      },
    });
  }

  const expCount = await prisma.experience.count();
  if (expCount === 0) {
    for (const [idx, e] of DEFAULT_EXPERIENCES.entries()) {
      await prisma.experience.create({
        data: { ...e, sortOrder: idx },
      });
    }
  }

  const nowCount = await prisma.nowUpdate.count();
  if (nowCount === 0) {
    for (const [idx, u] of DEFAULT_NOW_UPDATES.entries()) {
      await prisma.nowUpdate.create({
        data: { ...u, sortOrder: idx },
      });
    }
  }

  console.log(`Seed complete for ${adminEmail}`);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
