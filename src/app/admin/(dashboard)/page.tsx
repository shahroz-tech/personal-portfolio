import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { cached } from "@/lib/server-cache";
import { AnalyticsDashboard, type SessionGroup } from "@/components/admin/analytics-dashboard";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const dbConfigured = isDatabaseConfigured();

  if (!dbConfigured) {
    return (
      <AnalyticsDashboard
        totalViews={0}
        uniqueVisitors={0}
        avgDuration={0}
        resumeDownloads={0}
        unreadMessages={0}
        daily={Array.from({ length: 7 }, (_, i) => {
          const d = new Date();
          d.setDate(d.getDate() - (6 - i));
          return { day: d.toLocaleDateString("en-US", { weekday: "short" }), views: 0, avgSeconds: 0 };
        })}
        topPages={[]}
        sessions={[]}
        dbConfigured={false}
      />
    );
  }

  const data = await cached("admin:analytics", 20_000, async () => {
    const [events, resumeDownloads, unreadMessages] = await Promise.all([
      prisma.pageViewEvent.findMany({
        orderBy: { createdAt: "desc" },
        take: 1000,
        select: {
          id: true,
          sessionId: true,
          path: true,
          referrer: true,
          country: true,
          city: true,
          device: true,
          browser: true,
          durationSeconds: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.clickEvent.count({ where: { target: "resume_download" } }),
      prisma.contactMessage.count({ where: { status: "unread" } }),
    ]);

    const totalViews = events.length;
    const uniqueVisitors = new Set(events.map((e) => e.sessionId)).size;
    const avgDuration =
      totalViews > 0
        ? Math.round(events.reduce((sum, e) => sum + e.durationSeconds, 0) / totalViews)
        : 0;

    // Daily buckets (last 7 days)
    const dayBuckets = new Map<string, { day: string; views: number; sumSec: number }>();
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayBuckets.set(key, { day: d.toLocaleDateString("en-US", { weekday: "short" }), views: 0, sumSec: 0 });
    }
    for (const ev of events) {
      const key = ev.createdAt.toISOString().slice(0, 10);
      const bucket = dayBuckets.get(key);
      if (bucket) {
        bucket.views += 1;
        bucket.sumSec += ev.durationSeconds;
      }
    }
    const daily = Array.from(dayBuckets.values()).map((b) => ({
      day: b.day,
      views: b.views,
      avgSeconds: b.views > 0 ? Math.round(b.sumSec / b.views) : 0,
    }));

    // Top pages aggregation
    const pageMap = new Map<string, { views: number; sumSec: number }>();
    for (const ev of events) {
      const cur = pageMap.get(ev.path) ?? { views: 0, sumSec: 0 };
      cur.views += 1;
      cur.sumSec += ev.durationSeconds;
      pageMap.set(ev.path, cur);
    }
    const topPages = Array.from(pageMap.entries())
      .map(([path, v]) => ({
        path,
        views: v.views,
        avgSeconds: v.views > 0 ? Math.round(v.sumSec / v.views) : 0,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 6);

    // Group events by sessionId (newest session first)
    const sessionMap = new Map<string, typeof events>();
    for (const ev of events) {
      const list = sessionMap.get(ev.sessionId) ?? [];
      list.push(ev);
      sessionMap.set(ev.sessionId, list);
    }

    const sessions: SessionGroup[] = Array.from(sessionMap.entries())
      .map(([sessionId, list]) => {
        // Chronological inside session (oldest first -> newest last)
        const ordered = [...list].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
        const first = ordered[0];
        const last = ordered[ordered.length - 1];
        const locSource = ordered.find((e) => e.city || e.country) ?? last;
        const location = [locSource.city, locSource.country].filter(Boolean).join(", ");
        const totalSeconds = ordered.reduce((sum, e) => sum + e.durationSeconds, 0);
        const uniquePages = Array.from(new Set(ordered.map((e) => e.path)));
        const firstExternalRef = ordered.find((e) => e.referrer && e.referrer !== "Direct")?.referrer || "Direct";

        return {
          sessionId,
          location: location || "Unknown",
          device: last.device,
          browser: last.browser,
          entryReferrer: firstExternalRef,
          totalSeconds,
          viewCount: ordered.length,
          uniquePages,
          firstSeen: first.createdAt.toISOString(),
          lastSeen: last.updatedAt.toISOString(),
          visits: ordered.map((e) => ({
            id: e.id,
            path: e.path,
            referrer: e.referrer,
            durationSeconds: e.durationSeconds,
            createdAt: e.createdAt.toISOString(),
          })),
        };
      })
      .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime());

    return { totalViews, uniqueVisitors, avgDuration, resumeDownloads, unreadMessages, daily, topPages, sessions };
  });

  return <AnalyticsDashboard {...data} dbConfigured />;
}
