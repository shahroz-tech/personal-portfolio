import { notFound } from "next/navigation";
import { getNotes, getProjects, getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";
import { ProjectsGrid } from "@/components/projects-grid";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Projects",
  description: "Full-stack, Laravel, Python Flask API, MERN, and Next.js engineering projects.",
};

export default async function ProjectsPage() {
  const [settings, projects, notes] = await Promise.all([getSiteSettings(), getProjects(), getNotes()]);
  if (!settings.sectionVisibility.projectsSection) notFound();

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-widest text-accent">Case Studies &amp; Builds</p>
          <h1 className="display-heading text-4xl sm:text-5xl font-bold tracking-tight">Projects</h1>
          <p className="text-sm sm:text-base text-muted">
            Production backends, real-time systems, modular e-commerce platforms, and full-stack web apps.
          </p>
        </div>
        <ProjectsGrid projects={projects} />
      </div>
    </PublicShell>
  );
}
