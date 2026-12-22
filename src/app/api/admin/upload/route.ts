import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getAdminSession } from "@/lib/auth";
import { invalidateCache } from "@/lib/server-cache";
import { isSupabaseStorageConfigured, uploadToStorage, type StorageBucket } from "@/lib/storage";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

const VALID_BUCKETS = new Set<StorageBucket>(["project-screenshots", "note-covers", "resumes"]);

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseStorageConfigured()) {
    return NextResponse.json(
      { error: "Supabase Storage is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env." },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const bucketRaw = String(formData.get("bucket") || "project-screenshots") as StorageBucket;
    if (!VALID_BUCKETS.has(bucketRaw)) {
      return NextResponse.json({ error: "Invalid upload bucket." }, { status: 400 });
    }

    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file." }, { status: 400 });
    }

    const prefix = String(formData.get("prefix") || "general");
    const projectId = String(formData.get("projectId") || "");
    const caption = String(formData.get("caption") || "").slice(0, 160);
    const alt = String(formData.get("alt") || "").slice(0, 160);

    const { url, storagePath } = await uploadToStorage(bucketRaw, file, prefix);

    // If uploading a screenshot linked to a project, persist row immediately
    if (bucketRaw === "project-screenshots" && projectId && isDatabaseConfigured()) {
      const count = await prisma.projectScreenshot.count({ where: { projectId } });
      const shot = await prisma.projectScreenshot.create({
        data: {
          projectId,
          url,
          storagePath,
          caption,
          alt: alt || caption || file.name,
          isCover: count === 0,
          sortOrder: count,
        },
      });
      revalidatePath("/");
      revalidatePath("/projects");
      revalidatePath("/projects/[slug]", "page");
      revalidatePath("/admin/projects");
      invalidateCache("data:projects:");
      return NextResponse.json({ ok: true, url, storagePath, screenshot: shot });
    }

    // If uploading a Resume PDF, update SiteSettings directly
    if (bucketRaw === "resumes" && isDatabaseConfigured()) {
      await prisma.siteSettings.update({
        where: { id: "singleton" },
        data: { resumePdfUrl: url },
      });
      revalidatePath("/");
      revalidatePath("/resume");
      revalidatePath("/admin/settings");
      invalidateCache("data:settings");
    }

    return NextResponse.json({ ok: true, url, storagePath });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
