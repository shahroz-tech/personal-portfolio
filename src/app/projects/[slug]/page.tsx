import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { GithubIcon } from "@/components/social-icons";
import { getNotes, getProjectBySlug, getProjects, getSiteSettings } from "@/lib/data";
import { getAdminSession } from "@/lib/auth";
import { PublicShell } from "@/components/public-shell";
import { ScreenshotGallery } from "@/components/screenshot-gallery";
import { MarkdownView } from "@/components/markdown-view";
import { ApiPlayground } from "@/components/api-playground";
import { TrackedLink } from "@/components/tracked-link";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project Not Found" };
  return { title: project.title, description: project.summary };
}

export default async function ProjectDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const admin = await getAdminSession();
  const [settings, project, projects, notes] = await Promise.all([
    getSiteSettings(),
    getProjectBySlug(slug, { includeDisabled: Boolean(admin) }),
    getProjects(),
    getNotes(),
  ]);

  if (!project) notFound();
  if (!settings.sectionVisibility.projectsSection && !admin) notFound();

  const idx = projects.findIndex((p) => p.slug === project.slug);
  const prev = idx > 0 ? projects[idx - 1] : null;
  const next = idx >= 0 && idx < projects.length - 1 ? projects[idx + 1] : null;

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <article className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <Link href="/projects" className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>

        {!project.enabled && admin && (
          <div className="surface-soft px-4 py-2.5 text-xs font-mono" style={{ borderColor: "var(--warn)", color: "var(--warn)" }}>
            Admin Preview: This project is currently DISABLED (hidden from public visitors).
          </div>
        )}

        <header className="space-y-4 border-b border-line pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
            <span className="px-2.5 py-1 surface-soft">{project.badge}</span>
            <span className="text-accent">● {project.statusLabel}</span>
          </div>
          <h1 className="display-heading text-3xl sm:text-5xl font-bold tracking-tight">{project.title}</h1>
          <p className="text-base sm:text-lg text-muted leading-relaxed max-w-3xl">{project.description}</p>

          <div className="flex flex-wrap gap-2 pt-2">
            {project.techStack.map((tag) => (
              <span key={tag} className="px-2.5 py-1 text-xs font-mono surface-soft">
                {tag}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {project.githubUrl && (
              <TrackedLink
                href={project.githubUrl}
                target="github"
                meta={project.slug}
                external
                className="px-4 py-2 text-xs font-mono font-semibold btn-accent inline-flex items-center gap-1.5"
              >
                <GithubIcon className="h-3.5 w-3.5" /> Source Code
              </TrackedLink>
            )}
            {project.liveUrl && (
              <TrackedLink
                href={project.liveUrl}
                target="live_demo"
                meta={project.slug}
                external
                className="px-4 py-2 text-xs font-mono btn-ghost inline-flex items-center gap-1.5"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Live Demo
              </TrackedLink>
            )}
          </div>
        </header>

        {project.screenshots.length > 0 ? (
          <section className="space-y-3">
            <h2 className="text-xs font-mono uppercase tracking-widest text-muted">Project Screenshots</h2>
            <ScreenshotGallery screenshots={project.screenshots} projectTitle={project.title} />
          </section>
        ) : (
          <div className="dot-bg surface p-6 font-mono text-xs space-y-2">
            <div className="text-muted">ARCHITECTURE PREVIEW</div>
            <div className="text-accent text-sm">{project.miniPreviewText || project.techStack.join(" · ")}</div>
            <div className="text-muted text-[11px]">
              Upload screenshots anytime from Admin Studio → Projects &amp; Screenshots to display a gallery here.
            </div>
          </div>
        )}

        <div className="surface p-6 sm:p-8">
          <MarkdownView content={project.caseStudyMd || project.description} />
        </div>

        {(prev || next) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-line">
            {prev ? (
              <Link href={`/projects/${prev.slug}`} className="surface p-4 hover:border-[var(--accent)] transition-colors">
                <div className="text-[11px] font-mono text-muted flex items-center gap-1">
                  <ArrowLeft className="h-3 w-3" /> Previous
                </div>
                <div className="font-semibold text-sm mt-1">{prev.title}</div>
              </Link>
            ) : (
              <div />
            )}
            {next && (
              <Link href={`/projects/${next.slug}`} className="surface p-4 text-right hover:border-[var(--accent)] transition-colors">
                <div className="text-[11px] font-mono text-muted inline-flex items-center gap-1">
                  Next <ArrowRight className="h-3 w-3" />
                </div>
                <div className="font-semibold text-sm mt-1">{next.title}</div>
              </Link>
            )}
          </div>
        )}
      </article>

      {settings.sectionVisibility.apiPlayground && project.apiPlayground && (
        <div className="mt-6">
          <ApiPlayground items={[project.apiPlayground]} />
        </div>
      )}
    </PublicShell>
  );
}
