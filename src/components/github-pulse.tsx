import { ExternalLink, GitBranch } from "lucide-react";
import type { GitHubPulseData } from "@/lib/types";

const LEVEL_OPACITY = [0.09, 0.32, 0.55, 0.78, 1];

export function GitHubPulse({ data }: { data: GitHubPulseData }) {
  const realDays = data.contributions && data.contributions.length > 0 ? data.contributions : null;

  // Show last 24 weeks (168 days) when real data is available; matches GitHub's column layout
  const daysToShow = realDays ? realDays.slice(-168) : null;
  const fallbackCells = Array.from({ length: 96 }, (_, i) => {
    const lv = (i * 7 + (i % 5) * 3) % 5;
    return lv === 0 ? 0.09 : LEVEL_OPACITY[lv];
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
              {typeof data.totalContributions === "number"
                ? `${data.totalContributions} contributions in the last year · auto-synced hourly.`
                : data.source === "live"
                ? "Auto-synced hourly from the public GitHub API."
                : `Public snapshot from github.com/${data.username}.`}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-mono">
              {data.languages.map((lang) => (
                <span key={lang.name} className="px-2 py-0.5 surface-soft">
                  {lang.name} · {lang.pct}%
                </span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {daysToShow ? (
              <div className="space-y-1.5">
                <div
                  className="grid gap-1 overflow-x-auto"
                  style={{
                    gridTemplateRows: "repeat(7, minmax(0, 1fr))",
                    gridAutoFlow: "column",
                    gridAutoColumns: "minmax(0, 1fr)",
                  }}
                  aria-label={`${data.totalContributions ?? 0} GitHub contributions in the last year`}
                >
                  {daysToShow.map((day) => (
                    <div
                      key={day.date}
                      title={`${day.count} contribution${day.count === 1 ? "" : "s"} on ${day.date}`}
                      className="aspect-square rounded-[2px]"
                      style={{
                        background: "var(--accent)",
                        opacity: LEVEL_OPACITY[day.level] ?? 0.09,
                      }}
                    />
                  ))}
                </div>
                <div className="flex items-center justify-end gap-1 text-[10px] font-mono text-muted">
                  <span>Less</span>
                  {LEVEL_OPACITY.map((op, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 rounded-[2px] inline-block"
                      style={{ background: "var(--accent)", opacity: op }}
                    />
                  ))}
                  <span>More</span>
                </div>
              </div>
            ) : (
              <div
                className="grid gap-1"
                style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
                aria-hidden="true"
              >
                {fallbackCells.map((opacity, i) => (
                  <div
                    key={i}
                    className="aspect-square rounded-[2px]"
                    style={{ background: "var(--accent)", opacity }}
                  />
                ))}
              </div>
            )}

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
