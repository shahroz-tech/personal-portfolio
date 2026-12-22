"use client";

import Image from "next/image";
import { useSite } from "./site-provider";

export function ThemePortrait({ fullName }: { fullName: string }) {
  const { theme } = useSite();

  return (
    <div className="relative w-full max-w-[340px] surface p-3 group">
      <span className="absolute top-2 left-2.5 text-[11px] font-mono text-muted select-none">+</span>
      <span className="absolute top-2 right-2.5 text-[11px] font-mono text-muted select-none">+</span>

      <div
        className="relative aspect-square overflow-hidden border border-line"
        style={{ borderRadius: "calc(var(--radius) * 0.72)" }}
      >
        <Image
          src="/images/portrait-dark.jpg"
          alt={`${fullName} — Dark Studio Portrait`}
          fill
          sizes="(max-width: 1024px) 340px, 340px"
          priority
          className="portrait-dark object-cover transition-all duration-500 group-hover:scale-[1.03]"
        />
        <Image
          src="/images/portrait-light.jpg"
          alt={`${fullName} — Light Studio Portrait`}
          fill
          sizes="(max-width: 1024px) 340px, 340px"
          priority
          className="portrait-light object-cover transition-all duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-xs font-mono px-1">
        <span className="text-muted">Theme-synced studio portrait</span>
        <span className="text-accent">{theme === "dark" ? "● Dark Grade" : "● Light Studio"}</span>
      </div>
    </div>
  );
}
