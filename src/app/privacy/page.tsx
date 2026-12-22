import { getNotes, getProjects, getSiteSettings } from "@/lib/data";
import { PublicShell } from "@/components/public-shell";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Privacy Notice",
  description: "How anonymous analytics and contact submissions are handled on this portfolio.",
};

export default async function PrivacyPage() {
  const [settings, projects, notes] = await Promise.all([getSiteSettings(), getProjects(), getNotes()]);

  return (
    <PublicShell settings={settings} projects={projects} notes={notes}>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-14 space-y-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-accent">Transparency</p>
          <h1 className="display-heading text-3xl sm:text-4xl font-bold tracking-tight mt-1">Privacy Notice</h1>
        </div>
        <div className="surface p-6 sm:p-8 space-y-4 text-sm text-muted leading-relaxed">
          <p>
            This portfolio uses lightweight, first-party anonymous analytics to understand which projects and engineering notes are helpful to visitors.
          </p>
          <ul className="list-disc pl-5 space-y-1.5">
            <li>We record page path, time spent on the page, referrer domain, device/browser category, and approximate country/city headers when supplied by the hosting platform.</li>
            <li>We do <strong className="text-[var(--fg)]">not</strong> use third-party advertising trackers, cookies that identify you personally, or sell any visitor data.</li>
            <li>Information you voluntarily submit through the Contact or Newsletter forms is stored securely solely to reply to your inquiry or send updates you requested.</li>
          </ul>
          <p>
            Questions or deletion requests can be sent directly to{" "}
            <a href={`mailto:${settings.email}`} className="text-accent underline">
              {settings.email}
            </a>
            .
          </p>
        </div>
      </article>
    </PublicShell>
  );
}
