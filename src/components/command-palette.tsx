"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Copy, Moon, Search, Sparkles, Sun, Palette } from "lucide-react";
import { useSite } from "./site-provider";
import { useToast } from "./toast-provider";
import type { DesignStyle, NoteDTO, ProjectDTO, SiteSettingsDTO } from "@/lib/types";

export function CommandPalette({
  settings,
  projects,
  notes,
}: {
  settings: SiteSettingsDTO;
  projects: ProjectDTO[];
  notes: NoteDTO[];
}) {
  const router = useRouter();
  const { cmdOpen, setCmdOpen, theme, toggleTheme, motionOn, toggleMotion, allowDesignSwitch, allowMotionToggle, setDesign } =
    useSite();
  const { toast } = useToast();
  const [query, setQuery] = useState("");

  const items = useMemo(() => {
    const vis = settings.sectionVisibility;
    const base: { label: string; group: string; run: () => void; icon: "nav" | "theme" | "motion" | "copy" | "design" }[] = [
      { label: "Home", group: "Pages", icon: "nav", run: () => router.push("/") },
      ...(vis.projectsSection ? [{ label: "All Projects", group: "Pages", icon: "nav" as const, run: () => router.push("/projects") }] : []),
      ...(vis.notesSection ? [{ label: "Engineering Notes", group: "Pages", icon: "nav" as const, run: () => router.push("/notes") }] : []),
      { label: "About & Experience", group: "Pages", icon: "nav", run: () => router.push("/about") },
      { label: "Resume (Print & PDF)", group: "Pages", icon: "nav", run: () => router.push("/resume") },
      ...(vis.contactSection ? [{ label: "Contact", group: "Pages", icon: "nav" as const, run: () => router.push("/contact") }] : []),
      ...(settings.fiverrUrl
        ? [{ label: "Hire on Fiverr", group: "Freelance", icon: "nav" as const, run: () => window.open(settings.fiverrUrl, "_blank", "noopener,noreferrer") }]
        : []),
      ...(settings.upworkUrl
        ? [{ label: "Hire on Upwork", group: "Freelance", icon: "nav" as const, run: () => window.open(settings.upworkUrl, "_blank", "noopener,noreferrer") }]
        : []),
      {
        label: `Copy email (${settings.email})`,
        group: "Actions",
        icon: "copy",
        run: () => {
          navigator.clipboard?.writeText(settings.email).catch(() => {});
          toast("Email copied to clipboard");
        },
      },
      {
        label: `Copy phone (${settings.phone})`,
        group: "Actions",
        icon: "copy",
        run: () => {
          navigator.clipboard?.writeText(settings.phone).catch(() => {});
          toast("Phone number copied");
        },
      },
      {
        label: `Switch to ${theme === "dark" ? "Light" : "Dark"} mode (cross-fades portrait)`,
        group: "Preferences",
        icon: "theme",
        run: toggleTheme,
      },
      ...(allowMotionToggle
        ? [{ label: `Turn Animations ${motionOn ? "OFF" : "ON"}`, group: "Preferences", icon: "motion" as const, run: toggleMotion }]
        : []),
      ...(allowDesignSwitch
        ? (["hybrid", "mono", "swiss", "glass"] as DesignStyle[]).map((d) => ({
            label: `Design: ${d.charAt(0).toUpperCase() + d.slice(1)}`,
            group: "Design System",
            icon: "design" as const,
            run: () => {
              setDesign(d);
              toast(`Switched aesthetic to ${d.toUpperCase()}`);
            },
          }))
        : []),
      ...(vis.projectsSection
        ? projects.map((p) => ({
            label: p.title,
            group: "Projects",
            icon: "nav" as const,
            run: () => router.push(`/projects/${p.slug}`),
          }))
        : []),
      ...(vis.notesSection
        ? notes.map((n) => ({
            label: n.title,
            group: "Notes",
            icon: "nav" as const,
            run: () => router.push(`/notes/${n.slug}`),
          }))
        : []),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((item) => item.label.toLowerCase().includes(q) || item.group.toLowerCase().includes(q));
  }, [allowDesignSwitch, allowMotionToggle, motionOn, notes, projects, query, router, setDesign, settings, theme, toast, toggleMotion, toggleTheme]);

  if (!cmdOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start justify-center pt-20 px-4 bg-black/60 backdrop-blur-sm no-print"
      onClick={() => setCmdOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div className="surface w-full max-w-lg overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="p-3 border-b border-line flex items-center gap-2.5">
          <Search className="h-4 w-4 text-muted shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a project, note, design, or action..."
            className="w-full bg-transparent text-sm outline-none"
          />
          <button
            type="button"
            onClick={() => setCmdOpen(false)}
            className="text-[11px] font-mono text-muted px-1.5 py-0.5 border border-line rounded"
          >
            ESC
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="p-6 text-center text-xs font-mono text-muted">No matching commands</div>
          ) : (
            items.map((item, idx) => (
              <button
                key={`${item.group}-${item.label}-${idx}`}
                type="button"
                onClick={() => {
                  item.run();
                  setCmdOpen(false);
                  setQuery("");
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--bg-soft)] flex items-center justify-between gap-3 text-xs"
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  {item.icon === "nav" && <ArrowRight className="h-3.5 w-3.5 text-muted shrink-0" />}
                  {item.icon === "theme" && (theme === "dark" ? <Sun className="h-3.5 w-3.5 text-accent shrink-0" /> : <Moon className="h-3.5 w-3.5 text-accent shrink-0" />)}
                  {item.icon === "motion" && <Sparkles className="h-3.5 w-3.5 text-accent shrink-0" />}
                  {item.icon === "copy" && <Copy className="h-3.5 w-3.5 text-muted shrink-0" />}
                  {item.icon === "design" && <Palette className="h-3.5 w-3.5 text-accent shrink-0" />}
                  <span className="truncate font-medium">{item.label}</span>
                </span>
                <span className="text-[10px] font-mono text-muted shrink-0">{item.group}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
