"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, Moon, Search, Sparkles, Sun, X, Check } from "lucide-react";
import { useSite } from "./site-provider";
import type { DesignStyle, SiteSettingsDTO } from "@/lib/types";

const DESIGN_OPTIONS: { id: DesignStyle; label: string; desc: string }[] = [
  { id: "hybrid", label: "Hybrid", desc: "Obsidian Bento + Mono" },
  { id: "mono", label: "Mono", desc: "Supabase / Zed Grid" },
  { id: "swiss", label: "Swiss", desc: "Editorial Serif Grid" },
  { id: "glass", label: "Glass", desc: "Spatial Aurora Depth" },
];

export function Navbar({ settings }: { settings: SiteSettingsDTO }) {
  const pathname = usePathname();
  const { theme, toggleTheme, design, setDesign, motionOn, toggleMotion, allowDesignSwitch, allowMotionToggle, setCmdOpen } =
    useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [designOpen, setDesignOpen] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);

  const vis = settings.sectionVisibility;
  const navLinks = [
    { href: "/", label: "Home", show: true },
    { href: "/projects", label: "Projects", show: vis.projectsSection },
    { href: "/notes", label: "Notes", show: vis.notesSection },
    { href: "/about", label: "About", show: vis.experienceSection || vis.educationCard },
    { href: "/resume", label: "Resume", show: true },
    { href: "/contact", label: "Contact", show: vis.contactSection },
  ].filter((l) => l.show);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDesignOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const currentDesignLabel = DESIGN_OPTIONS.find((d) => d.id === design)?.label || "Hybrid";

  return (
    <header
      className="sticky top-0 z-40 border-b border-line backdrop-blur-xl no-print"
      style={{ backgroundColor: "color-mix(in srgb, var(--bg) 82%, transparent)" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="h-8 w-8 flex items-center justify-center font-mono text-xs font-bold btn-accent">
            {settings.brandMark}
          </span>
          <span className="font-semibold text-sm tracking-tight hidden sm:inline">{settings.domainLabel}</span>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-1 text-xs font-medium" aria-label="Primary navigation">
          {navLinks.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`px-3 py-1.5 rounded-md transition-colors ${
                  active ? "bg-accent-soft text-accent font-semibold" : "text-muted hover:text-[var(--fg)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Custom Styled 4-Design Dropdown (replaces ugly native OS select) */}
          {allowDesignSwitch && (
            <div className="relative" ref={dropRef}>
              <button
                type="button"
                onClick={() => setDesignOpen((v) => !v)}
                aria-expanded={designOpen}
                aria-haspopup="menu"
                className="px-2.5 py-1.5 btn-ghost text-xs font-mono flex items-center gap-1.5"
              >
                <span>{currentDesignLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 text-muted" />
              </button>

              {designOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 surface p-1.5 shadow-2xl z-50"
                >
                  <div className="px-2.5 py-1.5 text-[11px] font-mono text-muted border-b border-line mb-1">
                    SWITCH AESTHETIC
                  </div>
                  {DESIGN_OPTIONS.map((opt) => {
                    const active = design === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setDesign(opt.id);
                          setDesignOpen(false);
                        }}
                        className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 text-xs transition-colors ${
                          active ? "bg-accent-soft text-accent" : "hover:bg-[var(--bg-soft)]"
                        }`}
                      >
                        <div>
                          <div className="font-semibold font-mono">{opt.label}</div>
                          <div className="text-[11px] text-muted">{opt.desc}</div>
                        </div>
                        {active && <Check className="h-3.5 w-3.5 text-accent shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="p-2 btn-ghost flex items-center justify-center"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          {/* Motion ON/OFF Button */}
          {allowMotionToggle && (
            <button
              type="button"
              onClick={toggleMotion}
              aria-pressed={motionOn}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 btn-ghost text-xs font-mono whitespace-nowrap"
            >
              <Sparkles className={`h-3.5 w-3.5 ${motionOn ? "text-accent" : "text-muted"}`} />
              <span>{motionOn ? "Motion: ON" : "Motion: OFF"}</span>
            </button>
          )}

          {/* ⌘K Button */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            aria-label="Open command palette"
            className="hidden md:flex items-center gap-1.5 px-2 py-1.5 btn-ghost text-xs font-mono text-muted hover:text-[var(--fg)]"
          >
            <Search className="h-3 w-3" />
            <span>⌘K</span>
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-2 btn-ghost"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="lg:hidden border-t border-line px-4 py-4 space-y-2" style={{ backgroundColor: "var(--bg)" }}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium hover:bg-[var(--bg-soft)]"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-3 mt-2 border-t border-line flex flex-wrap gap-2">
            {allowMotionToggle && (
              <button
                type="button"
                onClick={toggleMotion}
                className="px-3 py-2 btn-ghost text-xs font-mono flex items-center gap-1.5"
              >
                <Sparkles className={`h-3.5 w-3.5 ${motionOn ? "text-accent" : "text-muted"}`} />
                {motionOn ? "Motion: ON" : "Motion: OFF"}
              </button>
            )}
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="px-3 py-2 btn-ghost text-xs font-mono text-accent"
            >
              Admin Studio
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
