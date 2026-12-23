"use client";

import { trackClick } from "./analytics-tracker";

export function TrackedLink({
  href,
  target,
  meta = "",
  className = "",
  external = false,
  download = false,
  children,
}: {
  href: string;
  target: "resume_download" | "github" | "live_demo" | "whatsapp" | "phone" | "email" | "cal" | "fiverr" | "upwork";
  meta?: string;
  className?: string;
  external?: boolean;
  download?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noreferrer" : undefined}
      download={download ? true : undefined}
      onClick={() => trackClick(target, meta)}
      className={className}
    >
      {children}
    </a>
  );
}
