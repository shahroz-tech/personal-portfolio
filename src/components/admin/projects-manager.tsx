"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, Star, Trash2, Upload } from "lucide-react";
import {
  deleteProjectAction,
  deleteScreenshotAction,
  reorderProjectAction,
  saveProjectAction,
  setCoverScreenshotAction,
  toggleProjectFieldAction,
} from "@/app/admin/actions";
import { MarkdownView } from "@/components/markdown-view";
import { useToast } from "@/components/toast-provider";
import type { ProjectDTO } from "@/lib/types";

const EMPTY_FORM = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  caseStudyMd: "## Overview\n\nDescribe the problem, architecture decisions, and outcome.\n",
  category: "laravel" as "laravel" | "mern" | "python" | "other",
  badge: "FULL-STACK",
  statusLabel: "Live",
  miniPreviewText: "",
  techStack: "Laravel, React, PostgreSQL",
  githubUrl: "",
  liveUrl: "",
  bentoSpan: "4" as "7" | "5" | "4",
  featured: true,
  enabled: true,
  sortOrder: 0,
};

export function ProjectsManager({ projects }: { projects: ProjectDTO[] }) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(projects[0]?.id ?? null);
  const [editingNew, setEditingNew] = useState(false);
  const [previewTab, setPreviewTab] = useState<"edit" | "preview">("edit");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [caption, setCaption] = useState("");

  const activeProject = !editingNew ? projects.find((p) => p.id === selectedId) ?? null : null;

  const [form, setForm] = useState(() =>
    activeProject
      ? {
          title: activeProject.title,
          slug: activeProject.slug,
          summary: activeProject.summary,
          description: activeProject.description,
          caseStudyMd: activeProject.caseStudyMd,
          category: (["laravel", "mern", "python", "other"].includes(activeProject.category)
            ? activeProject.category
            : "other") as "laravel" | "mern" | "python" | "other",
          badge: activeProject.badge,
          statusLabel: activeProject.statusLabel,
          miniPreviewText: activeProject.miniPreviewText,
          techStack: activeProject.techStack.join(", "),
          githubUrl: activeProject.githubUrl,
          liveUrl: activeProject.liveUrl,
          bentoSpan: (["7", "5", "4"].includes(activeProject.bentoSpan) ? activeProject.bentoSpan : "4") as "7" | "5" | "4",
          featured: activeProject.featured,
          enabled: activeProject.enabled,
          sortOrder: activeProject.sortOrder,
        }
      : { ...EMPTY_FORM, sortOrder: projects.length }
  );

  const loadProject = (p: ProjectDTO) => {
    setEditingNew(false);
    setSelectedId(p.id);
    setForm({
      title: p.title,
      slug: p.slug,
      summary: p.summary,
      description: p.description,
      caseStudyMd: p.caseStudyMd,
      category: (["laravel", "mern", "python", "other"].includes(p.category) ? p.category : "other") as "laravel" | "mern" | "python" | "other",
      badge: p.badge,
      statusLabel: p.statusLabel,
      miniPreviewText: p.miniPreviewText,
      techStack: p.techStack.join(", "),
      githubUrl: p.githubUrl,
      liveUrl: p.liveUrl,
      bentoSpan: (["7", "5", "4"].includes(p.bentoSpan) ? p.bentoSpan : "4") as "7" | "5" | "4",
      featured: p.featured,
      enabled: p.enabled,
      sortOrder: p.sortOrder,
    });
  };

  const startNew = () => {
    setEditingNew(true);
    setSelectedId(null);
    setForm({ ...EMPTY_FORM, sortOrder: projects.length });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveProjectAction(editingNew ? null : selectedId, form);
      if (!res.ok) {
        toast(res.error || "Could not save project.", "error");
        return;
      }
      toast(editingNew ? "Project created!" : "Project updated!");
      setEditingNew(false);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save project.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (id: string, field: "enabled" | "featured", val: boolean) => {
    try {
      await toggleProjectFieldAction(id, field, val);
      toast(field === "enabled" ? (val ? "Project enabled publicly" : "Project hidden from public site") : val ? "Featured on Home" : "Removed from Featured");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Action failed.", "error");
    }
  };

  const handleDelete = async (p: ProjectDTO) => {
    const ok = await confirm({
      title: `Delete "${p.title}"?`,
      description: "This removes the project and all of its uploaded screenshots permanently.",
      confirmText: "Delete Project",
      danger: true,
    });
    if (!ok) return;
    try {
      await deleteProjectAction(p.id);
      toast("Project deleted.");
      if (selectedId === p.id) startNew();
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  };

  const handleScreenshotUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!activeProject || !e.target.files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(e.target.files)) {
        const fd = new FormData();
        fd.append("bucket", "project-screenshots");
        fd.append("file", file);
        fd.append("projectId", activeProject.id);
        fd.append("prefix", activeProject.slug);
        fd.append("caption", caption);
        fd.append("alt", caption || `${activeProject.title} screenshot`);

        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error || "Upload failed.", "error");
          break;
        }
      }
      setCaption("");
      toast("Screenshots uploaded!");
      router.refresh();
    } catch {
      toast("Upload network error.", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-mono text-accent">CONTENT &amp; MEDIA</p>
          <h1 className="display-heading text-2xl sm:text-3xl font-bold mt-0.5">Projects &amp; Screenshots</h1>
        </div>
        <button type="button" onClick={startNew} className="px-4 py-2 text-xs font-mono font-semibold btn-accent flex items-center gap-1.5">
          <Plus className="h-3.5 w-3.5" /> New Project
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Project List Sidebar */}
        <div className="lg:col-span-4 space-y-2">
          {projects.map((p, idx) => {
            const active = !editingNew && p.id === selectedId;
            return (
              <div
                key={p.id}
                className={`surface p-3 space-y-2 transition-colors ${active ? "border-[var(--accent)]" : ""}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <button type="button" onClick={() => loadProject(p)} className="text-left flex-1 min-w-0">
                    <div className="text-sm font-semibold truncate">{p.title}</div>
                    <div className="text-[11px] font-mono text-muted">
                      {p.category} · {p.screenshots.length} imgs · {p.enabled ? "Visible" : "Hidden"}
                    </div>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      title={p.enabled ? "Hide from public site" : "Enable on public site"}
                      onClick={() => handleToggle(p.id, "enabled", !p.enabled)}
                      className="p-1.5 rounded hover:bg-[var(--bg-soft)]"
                    >
                      {p.enabled ? <Eye className="h-3.5 w-3.5 text-accent" /> : <EyeOff className="h-3.5 w-3.5 text-muted" />}
                    </button>
                    <button
                      type="button"
                      title={p.featured ? "Unfeature from Home" : "Feature on Home"}
                      onClick={() => handleToggle(p.id, "featured", !p.featured)}
                      className="p-1.5 rounded hover:bg-[var(--bg-soft)]"
                    >
                      <Star className={`h-3.5 w-3.5 ${p.featured ? "text-accent fill-[var(--accent)]" : "text-muted"}`} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-muted pt-1 border-t border-line">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderProjectAction(p.id, "up").then(() => router.refresh())}
                      className="p-1 hover:text-[var(--fg)] disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === projects.length - 1}
                      onClick={() => reorderProjectAction(p.id, "down").then(() => router.refresh())}
                      className="p-1 hover:text-[var(--fg)] disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="inline-flex items-center gap-1 hover:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Editor + Screenshot Uploader */}
        <div className="lg:col-span-8 space-y-5">
          <form onSubmit={handleSave} className="surface p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
              <h2 className="font-semibold text-base">
                {editingNew ? "Create New Project" : `Edit: ${activeProject?.title ?? "Project"}`}
              </h2>
              <div className="flex gap-2 text-xs font-mono">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />
                  Enabled
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
                  Featured
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="block space-y-1">
                <span className="font-mono text-muted">TITLE *</span>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-muted">SLUG (AUTO IF BLANK)</span>
                <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-muted">CATEGORY</span>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as "laravel" | "mern" | "python" | "other" })} className="w-full px-3 py-2 surface-soft font-mono outline-none">
                  <option value="laravel">Laravel</option>
                  <option value="mern">MERN / React</option>
                  <option value="python">Python Flask</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-muted">BENTO CARD WIDTH</span>
                <select value={form.bentoSpan} onChange={(e) => setForm({ ...form, bentoSpan: e.target.value as "7" | "5" | "4" })} className="w-full px-3 py-2 surface-soft font-mono outline-none">
                  <option value="4">Standard (1/3)</option>
                  <option value="5">Medium (5/12)</option>
                  <option value="7">Wide Feature (7/12)</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-muted">BADGE</span>
                <input value={form.badge} onChange={(e) => setForm({ ...form, badge: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-muted">STATUS LABEL</span>
                <input value={form.statusLabel} onChange={(e) => setForm({ ...form, statusLabel: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="font-mono text-muted">TECH STACK (COMMA SEPARATED)</span>
                <input value={form.techStack} onChange={(e) => setForm({ ...form, techStack: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-muted">GITHUB URL</span>
                <input value={form.githubUrl} onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="block space-y-1">
                <span className="font-mono text-muted">LIVE DEMO URL</span>
                <input value={form.liveUrl} onChange={(e) => setForm({ ...form, liveUrl: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="font-mono text-muted">MINI ARCHITECTURE PREVIEW TEXT (SHOWN WHEN NO SCREENSHOTS)</span>
                <input value={form.miniPreviewText} onChange={(e) => setForm({ ...form, miniPreviewText: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="font-mono text-muted">SHORT SUMMARY *</span>
                <input required value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
              </label>
              <label className="block space-y-1 sm:col-span-2">
                <span className="font-mono text-muted">DESCRIPTION *</span>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
              </label>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-muted">CASE STUDY MARKDOWN</span>
                <div className="flex gap-1">
                  <button type="button" onClick={() => setPreviewTab("edit")} className={`px-2 py-0.5 rounded ${previewTab === "edit" ? "bg-accent-soft text-accent" : "text-muted"}`}>Edit</button>
                  <button type="button" onClick={() => setPreviewTab("preview")} className={`px-2 py-0.5 rounded ${previewTab === "preview" ? "bg-accent-soft text-accent" : "text-muted"}`}>Preview</button>
                </div>
              </div>
              {previewTab === "edit" ? (
                <textarea rows={7} value={form.caseStudyMd} onChange={(e) => setForm({ ...form, caseStudyMd: e.target.value })} className="w-full px-3 py-2 text-xs font-mono surface-soft outline-none" />
              ) : (
                <div className="surface-soft p-4 min-h-[160px]">
                  <MarkdownView content={form.caseStudyMd} />
                </div>
              )}
            </div>

            <button type="submit" disabled={saving} className="px-5 py-2.5 text-xs font-mono font-semibold btn-accent disabled:opacity-60">
              {saving ? "Saving..." : editingNew ? "Create Project" : "Save Project Changes"}
            </button>
          </form>

          {/* Per-Project Supabase Storage Screenshot Uploader */}
          {activeProject && (
            <div className="surface p-5 sm:p-6 space-y-4">
              <div>
                <h3 className="font-semibold text-base">Screenshots for {activeProject.title}</h3>
                <p className="text-xs text-muted mt-0.5">
                  Uploads directly to Supabase Storage (<code>project-screenshots</code> bucket). PNG/JPG/WebP/GIF up to 5 MB each.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Optional caption for uploaded image(s)..."
                  className="flex-1 px-3 py-2 text-xs surface-soft outline-none"
                />
                <label className="px-4 py-2 text-xs font-mono font-semibold btn-accent cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload Screenshot(s)"}
                  <input type="file" accept="image/*" multiple className="hidden" disabled={uploading} onChange={handleScreenshotUpload} />
                </label>
              </div>

              {activeProject.screenshots.length === 0 ? (
                <div className="surface-soft p-6 text-center text-xs font-mono text-muted">
                  No screenshots yet — showing bespoke generated architecture visual on the public site.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeProject.screenshots.map((shot) => (
                    <div key={shot.id} className="surface-soft p-2 space-y-2 text-[11px] font-mono">
                      <div className="relative aspect-video overflow-hidden rounded border border-line">
                        <Image src={shot.url} alt={shot.alt || activeProject.title} fill sizes="240px" className="object-cover" />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setCoverScreenshotAction(activeProject.id, shot.id).then(() => router.refresh())}
                          className={shot.isCover ? "text-accent font-semibold" : "text-muted hover:text-[var(--fg)]"}
                        >
                          {shot.isCover ? "★ Cover" : "Set cover"}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const ok = await confirm({ title: "Remove screenshot?", description: "Deletes this image from Supabase Storage.", confirmText: "Delete", danger: true });
                            if (!ok) return;
                            await deleteScreenshotAction(shot.id);
                            toast("Screenshot deleted.");
                            router.refresh();
                          }}
                          className="text-muted hover:text-rose-400"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
