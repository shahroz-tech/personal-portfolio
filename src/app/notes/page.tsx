import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Heart } from "lucide-react";
import { getNotes, getProjects, getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";
import { NewsletterBar } from "@/components/newsletter-bar";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Engineering Notes",
  description: "Technical write-ups on Laravel, multi-tenant RBAC, Python Flask APIs, Next.js, and Redis.",
};

export default async function NotesPage() {
  const [settings, projects, notes] = await Promise.all([getSiteSettings(), getProjects(), getNotes()]);
  if (!settings.sectionVisibility.notesSection) notFound();

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-14 space-y-10">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-widest text-accent">Technical Writing</p>
          <h1 className="display-heading text-4xl sm:text-5xl font-bold tracking-tight">Notes</h1>
          <p className="text-sm sm:text-base text-muted">
            Practical lessons from building scalable backends, multi-tenant SaaS architectures, and fast full-stack apps.
          </p>
        </div>

        <div className="space-y-4">
          {notes.map((note) => (
            <Link
              key={note.id}
              href={`/notes/${note.slug}`}
              className="card-beam surface p-5 sm:p-6 flex flex-col sm:flex-row gap-5 group"
            >
              <div className="beam" />
              {note.coverUrl && (
                <div className="relative w-full sm:w-44 aspect-video shrink-0 overflow-hidden rounded-lg border border-line">
                  <Image src={note.coverUrl} alt={note.title} fill sizes="200px" className="object-cover" />
                </div>
              )}
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-muted">
                  <span className="text-accent">{note.tags.join(" · ")}</span>
                  <span>·</span>
                  <span>{new Date(note.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}</span>
                  <span>·</span>
                  <span>{note.readMinutes} min read</span>
                </div>
                <h2 className="display-heading text-xl font-bold group-hover:text-accent transition-colors">
                  {note.title}
                </h2>
                <p className="text-sm text-muted leading-relaxed">{note.excerpt}</p>
                <div className="flex items-center gap-4 pt-1 text-[11px] font-mono text-muted">
                  <span className="inline-flex items-center gap-1">
                    <Heart className="h-3 w-3 text-accent" /> {note.claps}
                  </span>
                  <span>{note.views} views</span>
                </div>
              </div>
            </Link>
          ))}
          {notes.length === 0 && (
            <div className="surface p-10 text-center text-sm font-mono text-muted">
              No published notes yet. Publish your first note from Admin Studio.
            </div>
          )}
        </div>

        {settings.sectionVisibility.newsletterBar && <NewsletterBar />}
      </div>
    </PublicShell>
  );
}
