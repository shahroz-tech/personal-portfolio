"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FolderKanban, FileText, Mail, Settings, LogOut, ExternalLink, Loader2 } from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

const NAV_ITEMS = [
  { href: "/admin", label: "Analytics", icon: BarChart3, exact: true },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/notes", label: "Notes", icon: FileText },
  { href: "/admin/messages", label: "Messages", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminSidebar({ email, unreadCount, dbConfigured }: { email: string; unreadCount: number; dbConfigured: boolean }) {
  const pathname = usePathname();
  const [navState, setNavState] = useState<{ from: string; to: string } | null>(null);

  const pendingHref = navState && navState.from === pathname ? navState.to : null;

  return (
    <aside
      className="w-full md:w-64 md:fixed md:inset-y-0 md:left-0 md:z-30 shrink-0 border-b md:border-b-0 md:border-r border-line p-4 md:p-5 flex flex-col gap-5 md:overflow-y-auto"
      style={{ backgroundColor: "var(--bg-elev)" }}
    >
      <div className="flex items-center justify-between gap-2">
        <Link
          href="/admin"
          prefetch
          onClick={() => pathname !== "/admin" && setNavState({ from: pathname, to: "/admin" })}
          className="flex items-center gap-2.5"
        >
          <span className="h-8 w-8 flex items-center justify-center font-mono text-xs font-bold btn-accent">MS</span>
          <div className="leading-tight">
            <div className="text-sm font-semibold">Admin Studio</div>
            <div className="text-[11px] font-mono text-muted truncate max-w-[140px]">{email}</div>
          </div>
        </Link>
      </div>

      {!dbConfigured && (
        <div className="surface-soft p-3 text-[11px] font-mono space-y-1" style={{ borderColor: "var(--warn)", color: "var(--warn)" }}>
          <div className="font-semibold">Setup Needed</div>
          <p className="text-muted">Connect Supabase keys in .env to enable editing, uploads &amp; analytics.</p>
        </div>
      )}

      <nav className="flex md:flex-col gap-1 overflow-x-auto pb-1 md:pb-0">
        {NAV_ITEMS.map((item) => {
          const isCurrent = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const isPending = pendingHref === item.href;
          const active = isPending || (!pendingHref && isCurrent);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch
              onClick={() => {
                if (pathname !== item.href) setNavState({ from: pathname, to: item.href });
              }}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center justify-between gap-2 whitespace-nowrap transition-colors ${
                active ? "bg-accent-soft text-accent font-semibold" : "text-muted hover:text-[var(--fg)] hover:bg-[var(--bg-soft)]"
              }`}
            >
              <span className="flex items-center gap-2">
                {isPending ? (
                  <Loader2 className="h-4 w-4 shrink-0 animate-spin" />
                ) : (
                  <Icon className="h-4 w-4 shrink-0" />
                )}
                {item.label}
              </span>
              {item.href === "/admin/messages" && unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-accent-soft text-accent text-[10px] font-mono">
                  {unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="hidden md:flex flex-col gap-2 mt-auto pt-4 border-t border-line text-xs font-mono">
        <Link href="/" className="px-3 py-2 rounded-lg text-muted hover:text-[var(--fg)] flex items-center gap-2">
          <ExternalLink className="h-3.5 w-3.5" /> View Live Site
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="w-full text-left px-3 py-2 rounded-lg text-muted hover:text-[var(--fg)] flex items-center gap-2"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
