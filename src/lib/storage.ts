import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export type StorageBucket = "project-screenshots" | "note-covers" | "resumes";

const ALLOWED_IMAGE_MIME = new Map<string, string>([
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

const ALLOWED_PDF_MIME = new Map<string, string>([
  ["application/pdf", "pdf"],
]);

export function isSupabaseStorageConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return (
    url.startsWith("https://") &&
    !url.includes("YOUR_REF") &&
    key.length > 20 &&
    !key.startsWith("eyJ...")
  );
}

function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error("Supabase Storage is not configured. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to .env.");
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function validateUploadFile(file: File, bucket: StorageBucket): { ext: string } {
  const isPdf = bucket === "resumes";
  const maxBytes = isPdf ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
  if (!file || file.size === 0) {
    throw new Error("Uploaded file is empty.");
  }
  if (file.size > maxBytes) {
    throw new Error(`File exceeds maximum size (${isPdf ? "10 MB" : "5 MB"}).`);
  }
  const map = isPdf ? ALLOWED_PDF_MIME : ALLOWED_IMAGE_MIME;
  const ext = map.get(file.type);
  if (!ext) {
    throw new Error(
      isPdf
        ? "Only PDF files are allowed for resumes."
        : "Only PNG, JPG, WebP, or GIF images are allowed."
    );
  }
  return { ext };
}

export async function uploadToStorage(
  bucket: StorageBucket,
  file: File,
  prefix: string
): Promise<{ url: string; storagePath: string }> {
  const { ext } = validateUploadFile(file, bucket);
  const safePrefix = prefix.replace(/[^a-z0-9-_]/gi, "").slice(0, 48) || "asset";
  const filename = `${safePrefix}/${crypto.randomUUID()}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getAdminSupabase();
  const { error } = await supabase.storage.from(bucket).upload(filename, buffer, {
    contentType: file.type,
    cacheControl: "31536000",
    upsert: false,
  });

  if (error) {
    throw new Error(`Storage upload failed: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filename);
  return { url: data.publicUrl, storagePath: filename };
}

export async function deleteFromStorage(bucket: StorageBucket, storagePath: string): Promise<void> {
  if (!storagePath || !isSupabaseStorageConfigured()) return;
  try {
    const supabase = getAdminSupabase();
    await supabase.storage.from(bucket).remove([storagePath]);
  } catch (err) {
    console.warn("Storage delete warning:", err);
  }
}
