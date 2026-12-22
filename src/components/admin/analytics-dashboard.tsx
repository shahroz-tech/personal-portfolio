"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChevronDown, ChevronRight, Download, RotateCcw, Search, Trash2 } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { deleteSessionAction, resetAnalyticsAction } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";

interface DailyPoint {
  day: string;
  views: number;
  avgSeconds: number;
}

interface TopPageRow {
  path: string;
  views: number;
  avgSeconds: number;
}

export interface SessionVisit {
  id: string;
  path: string;
  referrer: string;
  durationSeconds: number;
  createdAt: string;
}

export interface SessionGroup {
  sessionId: string;
  location: string;
  device: string;
  browser: string;
  entryReferrer: string;
  totalSeconds: number;
  viewCount: number;
  uniquePages: string[];
  firstSeen: string;
  lastSeen: string;
  visits: SessionVisit[];
}

export function AnalyticsDashboard({
  totalViews,
  uniqueVisitors,
  avgDuration,
  resumeDownloads,
  unreadMessages,
  daily,
  topPages,
  sessions,
  dbConfigured,
}: {
  totalViews: number;
  uniqueVisitors: number;
  avgDuration: number;
  resumeDownloads: number;
  unreadMessages: number;
  daily: DailyPoint[];
  topPages: TopPageRow[];
  sessions: SessionGroup[];
  dbConfigured: boolean;
}) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [metric, setMetric] = useState<"views" | "avgSeconds">("views");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredSessions = query.trim()
    ? sessions.filter((s) => {
        const q = query.trim().toLowerCase();
        return (
          s.sessionId.toLowerCase().includes(q) ||
          s.location.toLowerCase().includes(q) ||
          s.device.toLowerCase().includes(q) ||
          s.browser.toLowerCase().includes(q) ||
          s.entryReferrer.toLowerCase().includes(q) ||
          s.uniquePages.some((p) => p.toLowerCase().includes(q))
        );
      })
    : sessions;

  const handleReset = async () => {
    const ok = await confirm({
      title: "Reset all analytics?",
      description: "This permanently clears all recorded visitor views, session durations, and click events.",
      confirmText: "Reset Analytics",
      danger: true,
    });
    if (!ok) return;
    try {
      await resetAnalyticsAction();
      setExpandedId(null);
      toast("Analytics cleared.");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to reset analytics.", "error");
    }
  };

  const handleDeleteSession = async (session: SessionGroup) => {
    const ok = await confirm({
      title: `Delete session #${session.sessionId.slice(0, 6)}?`,
      description: `Removes all ${session.viewCount} recorded page view${session.viewCount === 1 ? "" : "s"} (${formatDuration(session.totalSeconds)} total) for this visitor session.`,
      confirmText: "Delete Session",
      danger: true,
    });
    if (!ok) return;
    setDeletingId(session.sessionId);
    try {
      const res = await deleteSessionAction(session.sessionId);
      if (!res.ok) {
        toast(res.error || "Failed to delete session.", "error");
        return;
      }
      if (expandedId === session.sessionId) setExpandedId(null);
      toast(`Deleted session #${session.sessionId.slice(0, 6)}.`);
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to delete session.", "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="text-xs font-mono text-accent">OVERVIEW</p>
          <h1 className="display-heading text-2xl sm:text-3xl font-bold mt-0.5">Visitor Analytics</h1>
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-mono">
          <a href="/api/admin/analytics/export" className="px-3 py-2 btn-ghost flex items-center gap-1.5">
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>
          {dbConfigured && (
            <button type="button" onClick={handleReset} className="px-3 py-2 btn-ghost flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5" /> Reset Data
            </button>
          )}
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="surface p-4">
          <div className="text-xs font-mono text-muted">Total Views</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1">{totalViews}</div>
        </div>
        <div className="surface p-4">
          <div className="text-xs font-mono text-muted">Unique Sessions</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1">{uniqueVisitors}</div>
        </div>
        <div className="surface p-4">
          <div className="text-xs font-mono text-muted">Avg. Time / View</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1 text-accent">
            {formatDuration(avgDuration)}
          </div>
        </div>
        <div className="surface p-4">
          <div className="text-xs font-mono text-muted">Resume Downloads</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1">{resumeDownloads}</div>
        </div>
        <div className="surface p-4 col-span-2 lg:col-span-1">
          <div className="text-xs font-mono text-muted">Unread Messages</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1">{unreadMessages}</div>
        </div>
      </div>

      {/* Chart + Top Pages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-sm">Last 7 Days</h2>
              <p className="text-xs text-muted">Bots and your own logged-in Admin visits are excluded automatically.</p>
            </div>
            <div className="flex gap-1 text-xs font-mono">
              <button
                type="button"
                onClick={() => setMetric("views")}
                className={`px-2.5 py-1 ${metric === "views" ? "btn-accent font-semibold" : "btn-ghost text-muted"}`}
              >
                Views
              </button>
              <button
                type="button"
                onClick={() => setMetric("avgSeconds")}
                className={`px-2.5 py-1 ${metric === "avgSeconds" ? "btn-accent font-semibold" : "btn-ghost text-muted"}`}
              >
                Avg Secs
              </button>
            </div>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} stroke="#8b98a8" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#8b98a8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d1117",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "8px",
                    fontSize: "12px",
                    color: "#f3f6f9",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey={metric}
                  stroke="#3ecf8e"
                  strokeWidth={2}
                  fill="#3ecf8e"
                  fillOpacity={0.14}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 surface p-5 space-y-3">
          <h2 className="font-semibold text-sm">Top Pages (Views &amp; Avg. Time)</h2>
          {topPages.length === 0 ? (
            <p className="text-xs font-mono text-muted py-6 text-center">No visitor data yet.</p>
          ) : (
            <div className="space-y-3 text-xs font-mono">
              {topPages.map((p) => {
                const maxViews = Math.max(...topPages.map((r) => r.views), 1);
                const pct = Math.max(8, Math.round((p.views / maxViews) * 100));
                return (
                  <div key={p.path} className="space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="truncate">{p.path}</span>
                      <span className="text-muted shrink-0 tabular-nums">
                        {p.views}v · {formatDuration(p.avgSeconds)}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full surface-soft overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, background: "var(--accent)" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Grouped Sessions Table (click row to expand full page journey + delete session) */}
      <div className="surface overflow-hidden">
        <div className="p-4 border-b border-line flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-sm">
              Visitor Sessions ({filteredSessions.length})
            </h2>
            <p className="text-xs font-mono text-muted mt-0.5">
              Grouped by session — click any row to inspect full page history or delete it
            </p>
          </div>
          {sessions.length > 0 && (
            <div className="relative w-full sm:w-64">
              <Search className="h-3.5 w-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter city, device, page..."
                className="w-full pl-8 pr-3 py-1.5 text-xs font-mono surface-soft outline-none focus:border-[var(--accent)]"
              />
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3">Session</th>
                <th className="p-3">Location</th>
                <th className="p-3">Device</th>
                <th className="p-3">Pages</th>
                <th className="p-3">Referrer</th>
                <th className="p-3">Last Seen</th>
                <th className="p-3 text-right">Total Time</th>
                <th className="p-3 text-right w-14">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {filteredSessions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-6 text-center text-muted">
                    {dbConfigured
                      ? query
                        ? "No sessions match your filter."
                        : "Waiting for first public visitor session."
                      : "Connect Supabase to record live visitor sessions."}
                  </td>
                </tr>
              ) : (
                filteredSessions.map((s) => {
                  const isOpen = expandedId === s.sessionId;
                  return (
                    <React.Fragment key={s.sessionId}>
                      <tr
                        onClick={() => setExpandedId(isOpen ? null : s.sessionId)}
                        className={`cursor-pointer transition-colors hover:bg-[var(--bg-soft)] ${
                          isOpen ? "bg-[var(--bg-soft)]/70" : ""
                        }`}
                      >
                        <td className="p-3 text-accent whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5 text-muted" />}
                            <span>#{s.sessionId.slice(0, 6)}</span>
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap">{s.location}</td>
                        <td className="p-3 whitespace-nowrap">
                          {s.device} · {s.browser}
                        </td>
                        <td className="p-3 max-w-[210px] truncate">
                          <span className="text-[var(--fg)]">{s.uniquePages.length}</span>
                          <span className="text-muted"> {s.uniquePages.length === 1 ? "page" : "pages"}</span>
                          <span className="text-muted"> ({s.viewCount} views)</span>
                        </td>
                        <td className="p-3 whitespace-nowrap">{s.entryReferrer}</td>
                        <td className="p-3 whitespace-nowrap text-muted">
                          {new Date(s.lastSeen).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>
                        <td className="p-3 text-right tabular-nums text-accent whitespace-nowrap">
                          {formatDuration(s.totalSeconds)}
                        </td>
                        <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            disabled={deletingId === s.sessionId}
                            onClick={() => handleDeleteSession(s)}
                            title={`Delete session #${s.sessionId.slice(0, 6)}`}
                            aria-label={`Delete session ${s.sessionId.slice(0, 6)}`}
                            className="p-1.5 rounded hover:bg-[var(--bg-elev)] text-muted hover:text-rose-400 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>

                      {isOpen && (
                        <tr>
                          <td colSpan={8} className="p-4 sm:p-5" style={{ backgroundColor: "color-mix(in srgb, var(--bg) 55%, transparent)" }}>
                            <div className="space-y-4">
                              {/* Session Metadata Summary */}
                              <div className="flex flex-wrap items-start justify-between gap-4 pb-3 border-b border-line text-[11px]">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-1.5">
                                  <div>
                                    <span className="text-muted">Session ID: </span>
                                    <span className="text-[var(--fg)] break-all">{s.sessionId}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted">First Seen: </span>
                                    <span className="text-[var(--fg)]">{new Date(s.firstSeen).toLocaleString()}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted">Last Active: </span>
                                    <span className="text-[var(--fg)]">{new Date(s.lastSeen).toLocaleString()}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted">Entry Referrer: </span>
                                    <span className="text-[var(--fg)]">{s.entryReferrer}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted">Device: </span>
                                    <span className="text-[var(--fg)]">{s.device} · {s.browser}</span>
                                  </div>
                                  <div>
                                    <span className="text-muted">Unique Pages: </span>
                                    <span className="text-accent">{s.uniquePages.join(", ")}</span>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  disabled={deletingId === s.sessionId}
                                  onClick={() => handleDeleteSession(s)}
                                  className="px-3 py-1.5 rounded-md border border-line text-rose-400 hover:border-rose-400 inline-flex items-center gap-1.5 shrink-0 disabled:opacity-40"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  {deletingId === s.sessionId ? "Deleting..." : "Delete Session History"}
                                </button>
                              </div>

                              {/* Chronological Page-by-Page History */}
                              <div className="space-y-1.5">
                                <div className="text-[11px] text-muted uppercase tracking-wider">
                                  Page Journey ({s.visits.length} events)
                                </div>
                                <div className="rounded-lg border border-line overflow-hidden divide-y divide-[var(--line)]">
                                  {s.visits.map((v, idx) => (
                                    <div key={v.id} className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs surface-soft border-0 rounded-none">
                                      <div className="flex items-center gap-2.5 min-w-0">
                                        <span className="text-muted w-5">{String(idx + 1).padStart(2, "0")}</span>
                                        <span className="text-[var(--fg)] font-medium truncate">{v.path}</span>
                                        {v.referrer && v.referrer !== "Direct" && (
                                          <span className="text-[11px] text-muted hidden sm:inline">from {v.referrer}</span>
                                        )}
                                      </div>
                                      <div className="flex items-center gap-4 shrink-0 text-[11px]">
                                        <span className="text-muted">
                                          {new Date(v.createdAt).toLocaleTimeString("en-US", {
                                            hour: "2-digit",
                                            minute: "2-digit",
                                            second: "2-digit",
                                          })}
                                        </span>
                                        <span className="text-accent tabular-nums w-14 text-right">
                                          {formatDuration(v.durationSeconds)}
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
