"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Copy, Eye, EyeOff, Plus, Trash2, Upload } from "lucide-react";
import { deleteNoteAction, deleteSubscriberAction, saveNoteAction, toggleNotePublishedAction } from "@/app/admin/actions";
import { MarkdownView } from "@/components/markdown-view";
import { useToast } from "@/components/toast-provider";
import type { NoteDTO } from "@/lib/types";

const EMPTY_NOTE = {
  title: "",
  slug: "",
  excerpt: "",
  contentMd: "## Introduction\n\nWrite your engineering note in Markdown...\n",
  coverUrl: "",
  tags: "Laravel, Architecture",
  published: true,
};

interface SubscriberItem {
  id: string;
  email: string;
  createdAt: string;
}

export function NotesManager({ notes, subscribers }: { notes: NoteDTO[]; subscribers: SubscriberItem[] }) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(notes[0]?.id ?? null);
  const [isNew, setIsNew] = useState(notes.length === 0);
  const [preview, setPreview] = useState<"edit" | "preview">("edit");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const active = !isNew ? notes.find((n) => n.id === selectedId) ?? null : null;
  const [form, setForm] = useState(() =>
    active
      ? {
          title: active.title,
          slug: active.slug,
          excerpt: active.excerpt,
          contentMd: active.contentMd,
          coverUrl: active.coverUrl,
          tags: active.tags.join(", "),
          published: active.published,
        }
      : { ...EMPTY_NOTE }
  );

  const loadNote = (n: NoteDTO) => {
    setIsNew(false);
    setSelectedId(n.id);
    setForm({
      title: n.title,
      slug: n.slug,
      excerpt: n.excerpt,
      contentMd: n.contentMd,
      coverUrl: n.coverUrl,
      tags: n.tags.join(", "),
      published: n.published,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveNoteAction(isNew ? null : selectedId, form);
      if (!res.ok) {
        toast(res.error || "Could not save note.", "error");
        return;
      }
      toast(isNew ? "Note created!" : "Note updated!");
      setIsNew(false);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Save failed.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("bucket", "note-covers");
      fd.append("file", file);
      fd.append("prefix", "notes");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Cover upload failed.", "error");
        return;
      }
      setForm((f) => ({ ...f, coverUrl: data.url }));
      toast("Cover uploaded — remember to click Save!");
    } catch {
      toast("Cover upload error.", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-mono text-accent">WRITING &amp; SUBSCRIBERS ({subscribers.length})</p>
          <h1 className="display-heading text-2xl sm:text-3xl font-bold mt-0.5">Engineering Notes</h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setIsNew(true);
            setSelectedId(null);
            setForm({ ...EMPTY_NOTE });
          }}
          className="px-4 py-2 text-xs font-mono font-semibold btn-accent flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" /> New Note
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2">
          {notes.map((n) => (
            <div key={n.id} className={`surface p-3 space-y-2 ${!isNew && selectedId === n.id ? "border-[var(--accent)]" : ""}`}>
              <button type="button" onClick={() => loadNote(n)} className="text-left w-full">
                <div className="text-sm font-semibold line-clamp-1">{n.title}</div>
                <div className="text-[11px] font-mono text-muted mt-0.5">
                  {n.published ? "Published" : "Draft"} · {n.views} views · {n.claps} claps
                </div>
              </button>
              <div className="flex items-center justify-between text-[11px] font-mono text-muted pt-1 border-t border-line">
                <button
                  type="button"
                  onClick={() => toggleNotePublishedAction(n.id, !n.published).then(() => router.refresh())}
                  className="inline-flex items-center gap-1 hover:text-[var(--fg)]"
                >
                  {n.published ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3 text-accent" />}
                  {n.published ? "Move to Draft" : "Publish"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirm({ title: `Delete "${n.title}"?`, description: "This cannot be undone.", confirmText: "Delete", danger: true });
                    if (!ok) return;
                    await deleteNoteAction(n.id);
                    toast("Note deleted.");
                    router.refresh();
                  }}
                  className="inline-flex items-center gap-1 hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSave} className="lg:col-span-8 surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
            <h2 className="font-semibold text-base">{isNew ? "New Note / Blog Post" : "Edit Note"}</h2>
            <label className="text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} />
              Published
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <label className="block space-y-1 sm:col-span-2">
              <span className="font-mono text-muted">TITLE *</span>
              <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-muted">SLUG (AUTO)</span>
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
            </label>
            <label className="block space-y-1">
              <span className="font-mono text-muted">TAGS (COMMA SEPARATED)</span>
              <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className="w-full px-3 py-2 surface-soft font-mono outline-none" />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="font-mono text-muted">EXCERPT *</span>
              <input required value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} className="w-full px-3 py-2 surface-soft outline-none" />
            </label>
            <div className="sm:col-span-2 flex flex-col sm:flex-row gap-2 items-stretch sm:items-end">
              <label className="flex-1 block space-y-1">
                <span className="font-mono text-muted">COVER IMAGE URL (OPTIONAL)</span>
                <input value={form.coverUrl} onChange={(e) => setForm({ ...form, coverUrl: e.target.value })} placeholder="https://..." className="w-full px-3 py-2 surface-soft font-mono outline-none" />
              </label>
              <label className="px-3.5 py-2 text-xs font-mono btn-ghost cursor-pointer inline-flex items-center justify-center gap-1.5 shrink-0">
                <Upload className="h-3.5 w-3.5" /> {uploading ? "Uploading..." : "Upload Cover"}
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverUpload} />
              </label>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-muted">MARKDOWN BODY *</span>
              <div className="flex gap-1">
                <button type="button" onClick={() => setPreview("edit")} className={`px-2 py-0.5 rounded ${preview === "edit" ? "bg-accent-soft text-accent" : "text-muted"}`}>Edit</button>
                <button type="button" onClick={() => setPreview("preview")} className={`px-2 py-0.5 rounded ${preview === "preview" ? "bg-accent-soft text-accent" : "text-muted"}`}>Preview</button>
              </div>
            </div>
            {preview === "edit" ? (
              <textarea required rows={11} value={form.contentMd} onChange={(e) => setForm({ ...form, contentMd: e.target.value })} className="w-full px-3 py-2 text-xs font-mono surface-soft outline-none" />
            ) : (
              <div className="surface-soft p-4 min-h-[240px]">
                <MarkdownView content={form.contentMd} />
              </div>
            )}
          </div>

          <button type="submit" disabled={saving} className="px-5 py-2.5 text-xs font-mono font-semibold btn-accent disabled:opacity-60">
            {saving ? "Saving..." : isNew ? "Create Note" : "Save Note"}
          </button>
        </form>
      </div>

      {/* Newsletter Subscribers List */}
      <div className="surface overflow-hidden">
        <div className="p-4 border-b border-line flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold text-sm">Newsletter Subscribers ({subscribers.length})</h2>
            <p className="text-xs font-mono text-muted mt-0.5">New subscribers receive an automated welcome email via Gmail SMTP / Resend.</p>
          </div>
          {subscribers.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const all = subscribers.map((s) => s.email).join(", ");
                navigator.clipboard?.writeText(all).catch(() => {});
                toast(`Copied ${subscribers.length} subscriber email${subscribers.length === 1 ? "" : "s"}`);
              }}
              className="px-3 py-1.5 text-xs font-mono btn-ghost inline-flex items-center gap-1.5"
            >
              <Copy className="h-3.5 w-3.5" /> Copy All Emails
            </button>
          )}
        </div>
        {subscribers.length === 0 ? (
          <div className="p-6 text-center text-xs font-mono text-muted">
            No subscribers yet.
          </div>
        ) : (
          <div className="divide-y divide-[var(--line)]">
            {subscribers.map((s) => (
              <div key={s.id} className="px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <div className="flex flex-wrap items-center gap-3 min-w-0">
                  <span className="text-[var(--fg)] font-medium truncate">{s.email}</span>
                  <span className="text-muted">
                    {new Date(s.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await confirm({
                      title: `Remove ${s.email}?`,
                      description: "Deletes this email from your newsletter subscriber list.",
                      confirmText: "Remove",
                      danger: true,
                    });
                    if (!ok) return;
                    await deleteSubscriberAction(s.id);
                    toast("Subscriber removed.");
                    router.refresh();
                  }}
                  className="text-muted hover:text-rose-400 inline-flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
