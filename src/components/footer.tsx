import Link from "next/link";
import type { SiteSettingsDTO } from "@/lib/types";

export function Footer({ settings }: { settings: SiteSettingsDTO }) {
  const vis = settings.sectionVisibility;
  return (
    <footer className="border-t border-line py-10 mt-auto no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-xs">
        <div className="space-y-1">
          <div className="font-semibold text-sm">{settings.fullName}</div>
          <div className="font-mono text-muted">
            {settings.location} · Next.js &amp; Tailwind CSS v4 · © {new Date().getFullYear()}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-muted">
          {vis.projectsSection && (
            <Link href="/projects" className="hover:text-[var(--fg)]">
              Projects
            </Link>
          )}
          {vis.notesSection && (
            <Link href="/notes" className="hover:text-[var(--fg)]">
              Notes
            </Link>
          )}
          <Link href="/about" className="hover:text-[var(--fg)]">
            About
          </Link>
          <Link href="/resume" className="hover:text-[var(--fg)]">
            Resume
          </Link>
          {vis.contactSection && (
            <Link href="/contact" className="hover:text-[var(--fg)]">
              Contact
            </Link>
          )}
          <Link href="/privacy" className="hover:text-[var(--fg)]">
            Privacy
          </Link>
          <a href={settings.githubUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--fg)]">
            GitHub
          </a>
          <a href={settings.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--fg)]">
            LinkedIn
          </a>
          {settings.fiverrUrl && (
            <a href={settings.fiverrUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--fg)]">
              Fiverr
            </a>
          )}
          {settings.upworkUrl && (
            <a href={settings.upworkUrl} target="_blank" rel="noreferrer" className="hover:text-[var(--fg)]">
              Upwork
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}
