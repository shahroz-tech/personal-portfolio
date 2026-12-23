import Link from "next/link";
import { ArrowRight, ArrowUpRight, Download, Heart, Phone, Quote, Award } from "lucide-react";
import {
  getCertifications,
  getExperiences,
  getNotes,
  getNowUpdates,
  getProjects,
  getSiteSettings,
  getTestimonials,
} from "@/lib/data";
import { getGitHubPulse } from "@/lib/github";
import { TECH_STACK_MARQUEE } from "@/lib/default-data";
import { PublicShell } from "@/components/public-shell";
import { ThemePortrait } from "@/components/theme-portrait";
import { LiveClock } from "@/components/live-clock";
import { GitHubPulse } from "@/components/github-pulse";
import { ProjectsGrid } from "@/components/projects-grid";
import { ApiPlayground } from "@/components/api-playground";
import { NewsletterBar } from "@/components/newsletter-bar";
import { ContactForm } from "@/components/contact-form";
import { CopyButton } from "@/components/copy-button";
import { FiverrIcon, UpworkIcon } from "@/components/social-icons";
import { TrackedLink } from "@/components/tracked-link";
import { MotionReveal } from "@/components/motion-reveal";
import type { ApiPlaygroundConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, projects, notes, experiences, nowUpdates, testimonials, certifications] =
    await Promise.all([
      getSiteSettings(),
      getProjects(),
      getNotes(),
      getExperiences(),
      getNowUpdates(),
      getTestimonials(),
      getCertifications(),
    ]);

  const vis = settings.sectionVisibility;
  const ghPulse = vis.githubPulse ? await getGitHubPulse(settings.githubUsername) : null;
  const featuredProjects = projects.filter((p) => p.featured);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects;
  const playgroundItems = projects
    .map((p) => p.apiPlayground)
    .filter((item): item is ApiPlaygroundConfig => Boolean(item));

  // Structured data (JSON-LD Person + WebSite schema for Google Search & site name)
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mshahroz.vercel.app";
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: settings.fullName,
      jobTitle: settings.roleLabel,
      email: `mailto:${settings.email}`,
      telephone: settings.phone,
      url: siteUrl,
      sameAs: [settings.githubUrl, settings.linkedinUrl, settings.fiverrUrl, settings.upworkUrl].filter(Boolean),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: settings.fullName,
      alternateName: settings.domainLabel,
      url: siteUrl,
    },
  ];

  const hasRightHero = vis.heroPortrait || vis.heroJsonCard;

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. HERO */}
      <section className="relative border-b border-line">
        <div className="grid-bg absolute inset-0 opacity-35 pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className={`${hasRightHero ? "lg:col-span-7" : "lg:col-span-10"} space-y-6`}>
              <MotionReveal>
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full surface">
                    <span
                      className="h-2 w-2 rounded-full pulse-dot"
                      style={{ background: settings.availabilityActive ? "var(--accent)" : "var(--muted)" }}
                    />
                    <span>{settings.availabilityText}</span>
                  </span>
                  <LiveClock timezone={settings.timezone} location={settings.location} />
                </div>
              </MotionReveal>

              <MotionReveal delay={0.06} className="space-y-3">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-accent">
                  {settings.roleLabel}
                </p>
                <h1 className="display-heading text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
                  {settings.headline}
                </h1>
                <p className="text-base sm:text-lg text-muted max-w-2xl leading-relaxed">
                  {settings.bio}
                </p>
              </MotionReveal>

              <MotionReveal delay={0.12}>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  {vis.projectsSection && (
                    <Link
                      href="/projects"
                      className="cta-shimmer px-5 py-2.5 text-sm font-semibold btn-accent inline-flex items-center gap-1.5"
                    >
                      Explore Projects <ArrowRight className="h-4 w-4" />
                    </Link>
                  )}
                  {vis.contactSection && (
                    <Link href="/contact" className="px-5 py-2.5 text-sm font-medium btn-ghost">
                      Get in Touch
                    </Link>
                  )}
                  {vis.heroResumeBtn && (
                    <TrackedLink
                      href={settings.resumePdfUrl || "/resume.pdf"}
                      target="resume_download"
                      meta="hero"
                      download
                      className="px-4 py-2.5 text-xs font-mono btn-ghost inline-flex items-center gap-1.5"
                    >
                      <Download className="h-3.5 w-3.5" /> Resume PDF
                    </TrackedLink>
                  )}
                  {vis.heroPhoneWhatsapp && settings.phone && (
                    <TrackedLink
                      href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                      target="phone"
                      meta="hero"
                      className="px-3 py-2 text-xs font-mono text-muted hover:text-accent inline-flex items-center gap-1.5"
                    >
                      <Phone className="h-3.5 w-3.5" /> {settings.phone}
                    </TrackedLink>
                  )}
                </div>
              </MotionReveal>

              {vis.heroMetrics && (
                <MotionReveal delay={0.18}>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 border-t border-line">
                    <div className="surface-soft p-3">
                      <div className="text-2xl font-bold font-mono tabular-nums text-accent">
                        {ghPulse?.publicRepos ?? 25}
                      </div>
                      <div className="text-xs text-muted mt-0.5">Public repos</div>
                    </div>
                    <div className="surface-soft p-3">
                      <div className="text-2xl font-bold font-mono tabular-nums">{projects.length}</div>
                      <div className="text-xs text-muted mt-0.5">Active projects</div>
                    </div>
                    <div className="surface-soft p-3">
                      <div className="text-2xl font-bold font-mono tabular-nums">{experiences.length}</div>
                      <div className="text-xs text-muted mt-0.5">Industry roles</div>
                    </div>
                    <div className="surface-soft p-3">
                      <div className="text-2xl font-bold font-mono tabular-nums">BS SE</div>
                      <div className="text-xs text-muted mt-0.5">Univ. of Gujrat ’25</div>
                    </div>
                  </div>
                </MotionReveal>
              )}
            </div>

            {hasRightHero && (
              <MotionReveal delay={0.1} className="lg:col-span-5 flex flex-col items-center lg:items-end gap-4">
                {vis.heroPortrait && <ThemePortrait fullName={settings.fullName} />}
                {vis.heroJsonCard && (
                  <div className="w-full max-w-[340px] surface p-4 text-xs font-mono space-y-2">
                    <div className="flex items-center justify-between text-muted">
                      <span>{"// profile.config.json"}</span>
                      <span className="text-accent">200 OK</span>
                    </div>
                    <pre className="leading-relaxed overflow-x-auto text-[11px]">{JSON.stringify(
                      {
                        stack: ["Next.js", "Laravel 12", "Flask"],
                        db: ["Supabase Postgres", "MongoDB", "Redis"],
                        location: settings.location,
                        available: settings.availabilityActive,
                      },
                      null,
                      2
                    )}</pre>
                  </div>
                )}
              </MotionReveal>
            )}
          </div>
        </div>
      </section>

      {/* 2. TECH MARQUEE */}
      {vis.techMarquee && (
        <section
          className="border-b border-line py-3.5 overflow-hidden"
          style={{ backgroundColor: "color-mix(in srgb, var(--bg-elev) 58%, transparent)" }}
        >
          <div className="marquee-track items-center gap-3 text-xs font-mono text-muted px-4">
            {TECH_STACK_MARQUEE.map((tech) => (
              <span key={tech} className="px-3 py-1 surface-soft whitespace-nowrap">
                {tech}
              </span>
            ))}
            {TECH_STACK_MARQUEE.map((tech) => (
              <span key={`clone-${tech}`} className="marquee-clone px-3 py-1 surface-soft whitespace-nowrap" aria-hidden="true">
                {tech}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* 3. GITHUB PULSE */}
      {vis.githubPulse && ghPulse && (
        <MotionReveal>
          <GitHubPulse data={ghPulse} />
        </MotionReveal>
      )}

      {/* 4. FEATURED PROJECTS */}
      {vis.projectsSection && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-accent">Selected Work</p>
              <h2 className="display-heading text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                Featured Projects
              </h2>
            </div>
            <Link href="/projects" className="text-xs font-mono text-accent hover:underline inline-flex items-center gap-1">
              View all ({projects.length}) <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ProjectsGrid projects={displayProjects} bentoMode />
        </section>
      )}

      {/* 5. INTERACTIVE API PLAYGROUND */}
      {vis.apiPlayground && playgroundItems.length > 0 && (
        <MotionReveal>
          <ApiPlayground items={playgroundItems} />
        </MotionReveal>
      )}

      {/* 6. EXPERIENCE & NOW FEED */}
      {(vis.experienceSection || vis.educationCard || vis.nowFeed) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-accent">Background</p>
              <h2 className="display-heading text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                Experience &amp; Currently Building
              </h2>
            </div>
            <Link href="/about" className="text-xs font-mono text-accent hover:underline inline-flex items-center gap-1">
              Full About page <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className={`${vis.nowFeed ? "lg:col-span-8" : "lg:col-span-12"} space-y-4`}>
              {vis.experienceSection &&
                experiences.map((exp) => (
                  <div key={exp.id} className="surface p-5 sm:p-6 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                      <span className={exp.badge.toLowerCase().includes("current") ? "px-2 py-0.5 rounded bg-accent-soft text-accent" : "text-muted"}>
                        {exp.badge || "Experience"}
                      </span>
                      <span className="text-muted">{exp.periodLabel}</span>
                    </div>
                    <h3 className="text-lg font-semibold">
                      {exp.role} — {exp.company}
                    </h3>
                    <ul className="text-sm text-muted space-y-1.5 list-disc pl-5">
                      {exp.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  </div>
                ))}

              {vis.educationCard && (
                <div className="surface p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-muted">EDUCATION · Nov 2021 – Jun 2025</div>
                    <h3 className="text-base font-semibold mt-0.5">
                      B.S. Software Engineering — University of Gujrat
                    </h3>
                    <p className="text-xs text-muted mt-1">
                      OOP · Data Structures &amp; Algorithms · Design Patterns · Languages: English, Urdu
                    </p>
                  </div>
                  <span className="text-xs font-mono px-2.5 py-1 surface-soft shrink-0">FYP: PakLabor</span>
                </div>
              )}
            </div>

            {vis.nowFeed && nowUpdates.length > 0 && (
              <div className="lg:col-span-4 surface p-5 space-y-4 self-start">
                <h3 className="text-sm font-semibold">Now / Changelog</h3>
                <div className="space-y-4 border-l border-line pl-4 text-xs">
                  {nowUpdates.map((item) => (
                    <div key={item.id} className="space-y-1 relative">
                      <span
                        className="absolute -left-[21px] top-1 h-2 w-2 rounded-full"
                        style={{ background: item.isCurrent ? "var(--accent)" : "var(--muted)" }}
                      />
                      <div className="font-mono text-muted">{item.dateLabel}</div>
                      <div className="font-medium text-sm">{item.title}</div>
                      <p className="text-muted leading-relaxed">{item.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. OPTIONAL TESTIMONIALS (hidden by default until added in Admin) */}
      {vis.testimonialsSection && testimonials.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-accent">Recommendations</p>
            <h2 className="display-heading text-3xl font-bold tracking-tight mt-1">What Teams Say</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="surface p-5 space-y-3">
                <Quote className="h-4 w-4 text-accent" />
                <p className="text-sm text-muted leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                <footer className="text-xs font-mono pt-2 border-t border-line">
                  <div className="font-semibold text-[var(--fg)]">{t.name}</div>
                  <div className="text-muted">
                    {t.role}
                    {t.company ? ` · ${t.company}` : ""}
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* 8. OPTIONAL CERTIFICATIONS (hidden by default until added in Admin) */}
      {vis.certificationsSection && certifications.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-accent">Credentials</p>
            <h2 className="display-heading text-3xl font-bold tracking-tight mt-1">Certifications &amp; Awards</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {certifications.map((c) => {
              const isImg = /\.(png|jpe?g|webp|gif)(\?.*)?$/i.test(c.credentialUrl || "");
              return (
                <div key={c.id} className="surface p-4 space-y-3">
                  {isImg && (
                    <a
                      href={c.credentialUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block relative aspect-video overflow-hidden rounded-lg border border-line group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={c.credentialUrl}
                        alt={c.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </a>
                  )}
                  <div className="flex items-start gap-3">
                    <Award className="h-4 w-4 text-accent shrink-0 mt-1" />
                    <div className="text-xs space-y-1">
                      <div className="font-semibold text-sm">{c.title}</div>
                      <div className="font-mono text-muted">
                        {c.issuer}
                        {c.yearLabel ? ` · ${c.yearLabel}` : ""}
                      </div>
                      {c.credentialUrl && (
                        <a href={c.credentialUrl} target="_blank" rel="noreferrer" className="text-accent font-mono hover:underline inline-block">
                          {isImg ? "View full image ↗" : "Verify ↗"}
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 9. ENGINEERING NOTES */}
      {vis.notesSection && (
        <section className="border-t border-line py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-accent">Technical Writing</p>
                <h2 className="display-heading text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                  Engineering Notes
                </h2>
              </div>
              <Link href="/notes" className="text-xs font-mono text-accent hover:underline inline-flex items-center gap-1">
                All notes ({notes.length}) <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {notes.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {notes.slice(0, 3).map((note) => (
                  <Link
                    key={note.id}
                    href={`/notes/${note.slug}`}
                    className="card-beam surface p-5 flex flex-col justify-between gap-4 group"
                  >
                    <div className="beam" />
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px] font-mono text-muted gap-2">
                        <span className="text-accent truncate">{note.tags.slice(0, 2).join(" · ")}</span>
                        <span className="shrink-0">{note.readMinutes} min</span>
                      </div>
                      <h3 className="font-semibold text-base leading-snug group-hover:text-accent transition-colors">
                        {note.title}
                      </h3>
                      <p className="text-xs text-muted leading-relaxed">{note.excerpt}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-line text-[11px] font-mono text-muted">
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3 w-3 text-accent" /> {note.claps}
                      </span>
                      <span>{note.views} views</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {vis.newsletterBar && <NewsletterBar />}
          </div>
        </section>
      )}

      {/* 10. CONTACT */}
      {vis.contactSection && (
        <section
          className="border-t border-line py-16"
          style={{ backgroundColor: "color-mix(in srgb, var(--bg-elev) 40%, transparent)" }}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-xs font-mono uppercase tracking-widest text-accent">Let&apos;s Build Together</p>
                <h2 className="display-heading text-3xl sm:text-4xl font-bold tracking-tight mt-1">Contact</h2>
                <p className="text-sm text-muted mt-2 leading-relaxed">
                  Open to full-stack engineering roles, freelance SaaS architecture, and technical collaborations.
                </p>
              </div>
              <div className="space-y-3 text-sm">
                <div className="surface p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-muted">EMAIL</div>
                    <div className="font-medium truncate">{settings.email}</div>
                  </div>
                  <CopyButton text={settings.email} />
                </div>
                {vis.heroPhoneWhatsapp && settings.phone && (
                  <div className="surface p-4 flex items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono text-muted">PHONE / WHATSAPP</div>
                      <div className="font-medium font-mono">{settings.phone}</div>
                    </div>
                    <div className="flex gap-1.5">
                      <TrackedLink
                        href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                        target="phone"
                        meta="home_contact"
                        className="px-2.5 py-1 text-xs font-mono btn-ghost"
                      >
                        Call
                      </TrackedLink>
                      {settings.whatsappNumber && (
                        <TrackedLink
                          href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, "")}`}
                          target="whatsapp"
                          meta="home_contact"
                          external
                          className="px-2.5 py-1 text-xs font-mono btn-accent"
                        >
                          WhatsApp
                        </TrackedLink>
                      )}
                    </div>
                  </div>
                )}
                {(settings.fiverrUrl || settings.upworkUrl) && (
                  <div className="surface p-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono text-muted">HIRE ON</div>
                    <div className="flex flex-wrap gap-2 text-xs font-mono">
                      {settings.fiverrUrl && (
                        <TrackedLink
                          href={settings.fiverrUrl}
                          target="fiverr"
                          meta="home_contact"
                          external
                          className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1.5"
                        >
                          <FiverrIcon className="h-3.5 w-3.5 text-accent" /> Fiverr
                        </TrackedLink>
                      )}
                      {settings.upworkUrl && (
                        <TrackedLink
                          href={settings.upworkUrl}
                          target="upwork"
                          meta="home_contact"
                          external
                          className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1.5"
                        >
                          <UpworkIcon className="h-3.5 w-3.5 text-accent" /> Upwork
                        </TrackedLink>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </section>
      )}
    </PublicShell>
  );
}
