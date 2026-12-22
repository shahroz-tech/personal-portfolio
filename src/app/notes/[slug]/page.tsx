import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getNoteBySlug, getNotes, getProjects, getSiteSettings } from "@/lib/data";
import { getAdminSession } from "@/lib/auth";
import { PublicShell } from "@/components/public-shell";
import { ReadingProgress } from "@/components/reading-progress";
import { MarkdownView } from "@/components/markdown-view";
import { NoteReactions } from "@/components/note-reactions";
import { NewsletterBar } from "@/components/newsletter-bar";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const note = await getNoteBySlug(slug);
  if (!note) return { title: "Note Not Found" };
  return { title: note.title, description: note.excerpt };
}

export default async function NoteDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const admin = await getAdminSession();
  const [settings, note, projects, notes] = await Promise.all([
    getSiteSettings(),
    getNoteBySlug(slug, { includeDrafts: Boolean(admin) }),
    getProjects(),
    getNotes(),
  ]);

  if (!note) notFound();
  if (!settings.sectionVisibility.notesSection && !admin) notFound();

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: note.title,
    description: note.excerpt,
    datePublished: note.createdAt,
    author: { "@type": "Person", name: settings.fullName },
  };

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <ReadingProgress />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }} />
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Link href="/notes" className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Notes
        </Link>

        {!note.published && admin && (
          <div className="surface-soft px-4 py-2.5 text-xs font-mono" style={{ borderColor: "var(--warn)", color: "var(--warn)" }}>
            Admin Preview: This note is a DRAFT (hidden from public visitors).
          </div>
        )}

        <header className="space-y-3 border-b border-line pb-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted">
            <span className="text-accent">{note.tags.join(" · ")}</span>
            <span>·</span>
            <span>{new Date(note.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
            <span>·</span>
            <span>{note.readMinutes} min read</span>
          </div>
          <h1 className="display-heading text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            {note.title}
          </h1>
          <p className="text-base text-muted leading-relaxed">{note.excerpt}</p>
        </header>

        {note.coverUrl && (
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-line">
            <Image src={note.coverUrl} alt={note.title} fill sizes="(max-width: 768px) 100vw, 768px" className="object-cover" />
          </div>
        )}

        <div className="surface p-6 sm:p-8">
          <MarkdownView content={note.contentMd} />
          <NoteReactions slug={note.slug} initialViews={note.views} initialClaps={note.claps} />
        </div>

        {settings.sectionVisibility.newsletterBar && <NewsletterBar />}
      </article>
    </PublicShell>
  );
}
