import { notFound } from "next/navigation";
import { Calendar } from "lucide-react";
import { FiverrIcon, GithubIcon, LinkedinIcon, UpworkIcon } from "@/components/social-icons";
import { getNotes, getProjects, getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";
import { ContactForm } from "@/components/contact-form";
import { CopyButton } from "@/components/copy-button";
import { TrackedLink } from "@/components/tracked-link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact",
  description: "Reach out for full-stack software engineering roles, freelance builds, or technical collaborations.",
};

export default async function ContactPage() {
  const [settings, projects, notes] = await Promise.all([getSiteSettings(), getProjects(), getNotes()]);
  if (!settings.sectionVisibility.contactSection) notFound();

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-5">
          <p className="text-xs font-mono uppercase tracking-widest text-accent">Contact</p>
          <h1 className="display-heading text-4xl sm:text-5xl font-bold tracking-tight">Let&apos;s Talk</h1>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Have an open role, freelance project, or backend architecture challenge? Send a message below and you&apos;ll receive an instant confirmation email.
          </p>

          <div className="space-y-3 text-sm pt-2">
            <div className="surface p-4 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-mono text-muted">EMAIL</div>
                <div className="font-medium truncate">{settings.email}</div>
              </div>
              <CopyButton text={settings.email} />
            </div>

            {settings.sectionVisibility.heroPhoneWhatsapp && settings.phone && (
              <div className="surface p-4 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-mono text-muted">PHONE / WHATSAPP</div>
                  <div className="font-medium font-mono">{settings.phone}</div>
                </div>
                <div className="flex gap-1.5">
                  <TrackedLink
                    href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                    target="phone"
                    meta="contact_page"
                    className="px-2.5 py-1 text-xs font-mono btn-ghost"
                  >
                    Call
                  </TrackedLink>
                  {settings.whatsappNumber && (
                    <TrackedLink
                      href={`https://wa.me/${settings.whatsappNumber.replace(/[^\d]/g, "")}`}
                      target="whatsapp"
                      meta="contact_page"
                      external
                      className="px-2.5 py-1 text-xs font-mono btn-accent"
                    >
                      WhatsApp
                    </TrackedLink>
                  )}
                </div>
              </div>
            )}

            <div className="surface p-4 flex flex-wrap items-center gap-2 text-xs font-mono">
              <a href={settings.githubUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1.5">
                <GithubIcon className="h-3.5 w-3.5" /> GitHub
              </a>
              <a href={settings.linkedinUrl} target="_blank" rel="noreferrer" className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1.5">
                <LinkedinIcon className="h-3.5 w-3.5" /> LinkedIn
              </a>
              {settings.fiverrUrl && (
                <TrackedLink
                  href={settings.fiverrUrl}
                  target="fiverr"
                  meta="contact_page"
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
                  meta="contact_page"
                  external
                  className="px-3 py-1.5 btn-ghost inline-flex items-center gap-1.5"
                >
                  <UpworkIcon className="h-3.5 w-3.5 text-accent" /> Upwork
                </TrackedLink>
              )}
              {settings.calUrl && (
                <TrackedLink
                  href={settings.calUrl}
                  target="cal"
                  meta="contact_page"
                  external
                  className="px-3 py-1.5 btn-accent inline-flex items-center gap-1.5"
                >
                  <Calendar className="h-3.5 w-3.5" /> Book Call
                </TrackedLink>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </PublicShell>
  );
}
