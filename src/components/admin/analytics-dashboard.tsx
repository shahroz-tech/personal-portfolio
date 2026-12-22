"use client";

import { useState } from "react";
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
import { Download, RotateCcw } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { resetAnalyticsAction } from "@/app/admin/actions";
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

interface SessionRow {
  id: string;
  sessionId: string;
  location: string;
  device: string;
  browser: string;
  path: string;
  referrer: string;
  durationSeconds: number;
  createdAt: string;
}

export function AnalyticsDashboard({
  totalViews,
  uniqueVisitors,
  avgDuration,
  resumeDownloads,
  unreadMessages,
  daily,
  topPages,
  recentSessions,
  dbConfigured,
}: {
  totalViews: number;
  uniqueVisitors: number;
  avgDuration: number;
  resumeDownloads: number;
  unreadMessages: number;
  daily: DailyPoint[];
  topPages: TopPageRow[];
  recentSessions: SessionRow[];
  dbConfigured: boolean;
}) {
  const router = useRouter();
  const { toast, confirm } = useToast();
  const [metric, setMetric] = useState<"views" | "avgSeconds">("views");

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
      toast("Analytics cleared.");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to reset analytics.", "error");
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
          <div className="text-xs font-mono text-muted">Unique Visitors</div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1">{uniqueVisitors}</div>
        </div>
        <div className="surface p-4">
          <div className="text-xs font-mono text-muted">Avg. Time Spent</div>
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

      {/* Recent Sessions Table */}
      <div className="surface overflow-hidden">
        <div className="p-4 border-b border-line flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-sm">Recent Anonymous Sessions</h2>
          <span className="text-xs font-mono text-muted">
            Geo · Device · Referrer · Page · Exact Time Spent
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="border-b border-line text-muted">
              <tr>
                <th className="p-3">Session</th>
                <th className="p-3">Location</th>
                <th className="p-3">Device</th>
                <th className="p-3">Page</th>
                <th className="p-3">Referrer</th>
                <th className="p-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)]">
              {recentSessions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-muted">
                    {dbConfigured
                      ? "Waiting for first public visitor session."
                      : "Connect Supabase to record live visitor sessions."}
                  </td>
                </tr>
              ) : (
                recentSessions.map((r) => (
                  <tr key={r.id}>
                    <td className="p-3 text-accent">#{r.sessionId.slice(0, 6)}</td>
                    <td className="p-3">{r.location || "Unknown"}</td>
                    <td className="p-3">
                      {r.device} · {r.browser}
                    </td>
                    <td className="p-3 max-w-[200px] truncate">{r.path}</td>
                    <td className="p-3">{r.referrer}</td>
                    <td className="p-3 text-right tabular-nums text-accent">{formatDuration(r.durationSeconds)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
