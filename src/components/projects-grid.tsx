"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ProjectDTO } from "@/lib/types";

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "laravel", label: "Laravel" },
  { id: "mern", label: "MERN / React" },
  { id: "python", label: "Python Flask" },
  { id: "other", label: "Other" },
];

export function ProjectsGrid({
  projects,
  bentoMode = false,
}: {
  projects: ProjectDTO[];
  bentoMode?: boolean;
}) {
  const [filter, setFilter] = useState("all");

  const filtered = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5 text-xs font-mono">
        {CATEGORIES.map((cat) => {
          const count = cat.id === "all" ? projects.length : projects.filter((p) => p.category === cat.id).length;
          if (cat.id !== "all" && count === 0) return null;
          const active = filter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setFilter(cat.id)}
              className={`px-3 py-1.5 ${active ? "btn-accent font-semibold" : "btn-ghost text-muted"}`}
            >
              {cat.label} ({count})
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="surface p-10 text-center text-sm text-muted font-mono">
          No projects enabled in this category yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {filtered.map((p) => {
            const cover = p.screenshots.find((s) => s.isCover) || p.screenshots[0];
            const spanClass =
              bentoMode && filter === "all"
                ? p.bentoSpan === "7"
                  ? "md:col-span-7"
                  : p.bentoSpan === "5"
                  ? "md:col-span-5"
                  : "md:col-span-4"
                : "md:col-span-6 lg:col-span-4";

            return (
              <Link
                key={p.id}
                href={`/projects/${p.slug}`}
                className={`card-beam surface p-5 flex flex-col justify-between gap-4 group ${spanClass}`}
              >
                <div className="beam" />

                <div className="flex items-center justify-between text-[11px] font-mono gap-2">
                  <span className="px-2 py-0.5 surface-soft truncate">{p.badge}</span>
                  <span className="text-accent shrink-0">● {p.statusLabel}</span>
                </div>

                {cover ? (
                  <div
                    className="relative aspect-video overflow-hidden border border-line"
                    style={{ borderRadius: "calc(var(--radius) * 0.65)" }}
                  >
                    <Image
                      src={cover.url}
                      alt={cover.alt || p.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                ) : (
                  <div className="dot-bg surface-soft p-4 font-mono text-xs flex flex-col justify-between min-h-[108px]">
                    <div className="flex items-center justify-between text-[11px] text-muted">
                      <span className="flex gap-1.5" aria-hidden="true">
                        <i className="h-2 w-2 rounded-full bg-rose-400/70 inline-block" />
                        <i className="h-2 w-2 rounded-full bg-amber-400/70 inline-block" />
                        <i className="h-2 w-2 rounded-full bg-emerald-400/70 inline-block" />
                      </span>
                      <span>architecture view</span>
                    </div>
                    <div className="text-accent font-medium truncate mt-3">
                      {p.miniPreviewText || p.techStack.join(" · ")}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="display-heading text-lg font-bold group-hover:text-accent transition-colors">
                      {p.title}
                    </h3>
                    <ArrowUpRight className="h-4 w-4 text-muted group-hover:text-accent shrink-0 mt-1" />
                  </div>
                  <p className="text-xs text-muted mt-1 leading-relaxed">{p.summary}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3 text-[11px] font-mono text-muted">
                    {p.techStack.slice(0, 5).map((tag) => (
                      <span key={tag} className="px-2 py-0.5 surface-soft">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
