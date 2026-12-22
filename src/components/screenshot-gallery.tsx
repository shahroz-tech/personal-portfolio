"use client";

import { useState } from "react";
import Image from "next/image";
import { X } from "lucide-react";
import type { ProjectScreenshotDTO } from "@/lib/types";

export function ScreenshotGallery({ screenshots, projectTitle }: { screenshots: ProjectScreenshotDTO[]; projectTitle: string }) {
  const [active, setActive] = useState<ProjectScreenshotDTO | null>(null);

  if (screenshots.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {screenshots.map((shot) => (
          <button
            key={shot.id}
            type="button"
            onClick={() => setActive(shot)}
            className="surface overflow-hidden text-left group hover:border-[var(--accent)] transition-colors"
          >
            <div className="relative aspect-video overflow-hidden">
              <Image
                src={shot.url}
                alt={shot.alt || `${projectTitle} screenshot`}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </div>
            {(shot.caption || shot.isCover) && (
              <div className="px-3 py-2 text-xs font-mono text-muted flex items-center justify-between gap-2">
                <span className="truncate">{shot.caption || projectTitle}</span>
                {shot.isCover && <span className="text-accent shrink-0">Cover</span>}
              </div>
            )}
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setActive(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="relative max-w-5xl w-full space-y-2" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActive(null)}
              aria-label="Close image preview"
              className="absolute -top-11 right-0 p-2 rounded-md bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/20 bg-black">
              <Image src={active.url} alt={active.alt || projectTitle} fill sizes="100vw" className="object-contain" />
            </div>
            {active.caption && <p className="text-center text-xs font-mono text-white/80">{active.caption}</p>}
          </div>
        </div>
      )}
    </div>
  );
}
