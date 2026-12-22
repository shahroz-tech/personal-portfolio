import Link from "next/link";
import { getExperiences, getNotes, getNowUpdates, getProjects, getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";
import { ThemePortrait } from "@/components/theme-portrait";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About",
  description: "Background, engineering principles, experience timeline, and skills.",
};

const SKILL_GROUPS = [
  { label: "Languages", items: ["TypeScript", "JavaScript", "PHP", "Python", "Java", "C#", "SQL", "HTML5", "CSS3"] },
  { label: "Frontend", items: ["Next.js", "React.js", "Tailwind CSS", "Blade"] },
  { label: "Backend & APIs", items: ["Laravel 12", "Node.js", "Express.js", "Python Flask", "REST APIs", "RBAC", "Multi-Tenant SaaS"] },
  { label: "Data & DevOps", items: ["PostgreSQL (Supabase)", "MySQL", "MongoDB", "Redis", "Laravel Horizon", "Docker", "GitLab CI/CD", "Vercel"] },
  { label: "Integrations", items: ["Stripe", "Socket.io", "Pusher", "AI / LLM APIs", "Third-Party APIs"] },
];

export default async function AboutPage() {
  const [settings, projects, notes, experiences, nowUpdates] = await Promise.all([
    getSiteSettings(),
    getProjects(),
    getNotes(),
    getExperiences(),
    getNowUpdates(),
  ]);

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-mono uppercase tracking-widest text-accent">About</p>
            <h1 className="display-heading text-4xl sm:text-5xl font-bold tracking-tight">{settings.fullName}</h1>
            <p className="text-base text-muted leading-relaxed">{settings.bio}</p>
            <p className="text-sm text-muted leading-relaxed">
              With a B.S. in Software Engineering from the University of Gujrat (2021–2025), I focus heavily on clean OOP design patterns (Services, Repositories, Actions), multi-tenant data isolation, async queues with Redis &amp; Horizon, and end-to-end delivery across SQL, NoSQL, and modern React/Next.js interfaces.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/resume" className="px-4 py-2 text-xs font-mono font-semibold btn-accent">
                View Resume
              </Link>
              <Link href="/contact" className="px-4 py-2 text-xs font-mono btn-ghost">
                Get in Touch
              </Link>
            </div>
          </div>
          {settings.sectionVisibility.heroPortrait && (
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <ThemePortrait fullName={settings.fullName} />
            </div>
          )}
        </div>

        {/* Skills Grid */}
        <section className="space-y-4">
          <h2 className="display-heading text-2xl font-bold">Technical Stack</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {SKILL_GROUPS.map((group) => (
              <div key={group.label} className="surface p-5 space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-accent">{group.label}</h3>
                <div className="flex flex-wrap gap-1.5 text-xs font-mono">
                  {group.items.map((item) => (
                    <span key={item} className="px-2 py-1 surface-soft">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Experience Timeline */}
        {settings.sectionVisibility.experienceSection && (
          <section className="space-y-4">
            <h2 className="display-heading text-2xl font-bold">Experience</h2>
            <div className="space-y-4">
              {experiences.map((exp) => (
                <div key={exp.id} className="surface p-6 space-y-2.5">
                  <div className="flex flex-wrap justify-between gap-2 text-xs font-mono">
                    <span className="text-accent">{exp.badge || "Role"}</span>
                    <span className="text-muted">{exp.periodLabel}</span>
                  </div>
                  <h3 className="text-lg font-semibold">
                    {exp.role} — {exp.company}
                  </h3>
                  <ul className="text-sm text-muted list-disc pl-5 space-y-1.5">
                    {exp.highlights.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Education & Languages */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {settings.sectionVisibility.educationCard && (
            <div className="surface p-6 space-y-2">
              <div className="text-xs font-mono text-accent">EDUCATION</div>
              <h3 className="font-semibold text-base">B.S. Software Engineering</h3>
              <p className="text-sm text-muted">University of Gujrat, Pakistan · Nov 2021 – Jun 2025</p>
              <p className="text-xs text-muted">Core: OOP, Data Structures &amp; Algorithms, Design Patterns, Final Year Project: PakLabor</p>
            </div>
          )}
          <div className="surface p-6 space-y-2">
            <div className="text-xs font-mono text-accent">LANGUAGES &amp; LOCATION</div>
            <h3 className="font-semibold text-base">{settings.location} ({settings.timezone})</h3>
            <p className="text-sm text-muted">English · Urdu</p>
          </div>
        </div>

        {settings.sectionVisibility.nowFeed && nowUpdates.length > 0 && (
          <section className="surface p-6 space-y-4">
            <h2 className="text-lg font-bold">Now / Changelog</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {nowUpdates.map((u) => (
                <div key={u.id} className="surface-soft p-4 space-y-1.5">
                  <div className="font-mono text-accent">{u.dateLabel}</div>
                  <div className="font-semibold text-sm">{u.title}</div>
                  <p className="text-muted leading-relaxed">{u.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </PublicShell>
  );
}
