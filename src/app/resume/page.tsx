import { Download } from "lucide-react";
import { getExperiences, getNotes, getProjects, getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";
import { TrackedLink } from "@/components/tracked-link";
import { PrintButton } from "@/components/print-button";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Resume",
  description: "Printable resume and downloadable PDF for Muhammad Shahroz Shahzad.",
};

export default async function ResumePage() {
  const [settings, projects, notes, experiences] = await Promise.all([
    getSiteSettings(),
    getProjects(),
    getNotes(),
    getExperiences(),
  ]);

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-accent">Curriculum Vitae</p>
            <h1 className="display-heading text-3xl font-bold tracking-tight">Resume</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <PrintButton />
            <TrackedLink
              href={settings.resumePdfUrl || "/resume.pdf"}
              target="resume_download"
              meta="resume_page"
              download
              className="px-4 py-2 text-xs font-mono font-semibold btn-accent inline-flex items-center gap-1.5"
            >
              <Download className="h-3.5 w-3.5" /> Download PDF
            </TrackedLink>
          </div>
        </div>

        <article className="surface p-6 sm:p-10 space-y-6">
          <header className="border-b border-line pb-5 space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold">{settings.fullName}</h2>
            <p className="text-sm font-medium text-accent">{settings.roleLabel}</p>
            <p className="text-xs font-mono text-muted">
              {settings.location} · {settings.email} · {settings.phone}
            </p>
            <p className="text-xs font-mono text-muted">
              {settings.githubUrl} · {settings.linkedinUrl}
            </p>
          </header>

          <section className="space-y-1.5">
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent">Summary</h3>
            <p className="text-sm text-muted leading-relaxed">{settings.bio}</p>
          </section>

          <section className="space-y-4">
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent">Experience</h3>
            {experiences.map((exp) => (
              <div key={exp.id} className="space-y-1">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-semibold">
                    {exp.role}, {exp.company}
                  </span>
                  <span className="font-mono text-xs text-muted">{exp.periodLabel}</span>
                </div>
                <ul className="text-xs sm:text-sm text-muted list-disc pl-5 space-y-1">
                  {exp.highlights.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="space-y-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent">Selected Projects</h3>
            <div className="space-y-2.5">
              {projects.slice(0, 6).map((p) => (
                <div key={p.id} className="text-xs sm:text-sm">
                  <span className="font-semibold">{p.title}</span>{" "}
                  <span className="font-mono text-xs text-muted">| {p.techStack.join(", ")}</span>
                  <p className="text-muted text-xs mt-0.5">{p.summary}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-1">
            <h3 className="text-xs font-mono uppercase tracking-widest text-accent">Education</h3>
            <div className="flex flex-wrap justify-between gap-2 text-sm">
              <span className="font-semibold">Bachelor of Science in Software Engineering, University of Gujrat</span>
              <span className="font-mono text-xs text-muted">Nov 2021 – Jun 2025</span>
            </div>
            <p className="text-xs text-muted">Languages: English, Urdu</p>
          </section>
        </article>
      </div>
    </PublicShell>
  );
}
