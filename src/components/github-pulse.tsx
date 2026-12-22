import { ExternalLink, GitBranch } from "lucide-react";
import type { GitHubPulseData } from "@/lib/types";

export function GitHubPulse({ data }: { data: GitHubPulseData }) {
  const levels = [0.09, 0.24, 0.44, 0.72, 0.96];
  const cells = Array.from({ length: 96 }, (_, i) => {
    const lv = (i * 7 + (i % 5) * 3) % 5;
    return lv === 0 ? 0.08 : levels[lv];
  });

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-6">
      <div className="surface p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-mono text-accent">
              <span className="h-2 w-2 rounded-full pulse-dot" style={{ background: "var(--accent)" }} />
              <span>GITHUB PULSE · @{data.username}</span>
            </div>
            <h2 className="display-heading text-xl sm:text-2xl font-bold tracking-tight">
              {data.publicRepos} Public Repositories
            </h2>
            <p className="text-xs sm:text-sm text-muted">
              {data.source === "live"
                ? "Auto-synced hourly from the public GitHub API."
                : "Public snapshot from github.com/" + data.username + "."}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-mono">
              {data.languages.map((lang) => (
                <span key={lang.name} className="px-2 py-0.5 surface-soft">
                  {lang.name} · {lang.pct}%
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div
              className="grid gap-1"
              style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
              aria-hidden="true"
            >
              {cells.map((opacity, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-[2px]"
                  style={{ background: "var(--accent)", opacity }}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs font-mono">
              {data.recentRepos.slice(0, 3).map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noreferrer"
                  className="surface-soft px-3 py-2 flex items-center justify-between gap-2 hover:border-[var(--accent)] transition-colors"
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <GitBranch className="h-3 w-3 text-accent shrink-0" />
                    <span className="truncate">{repo.name}</span>
                  </span>
                  <ExternalLink className="h-3 w-3 text-muted shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
