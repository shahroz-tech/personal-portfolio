"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

function getOrCreateSessionId(): string {
  try {
    let sid = sessionStorage.getItem("portfolio_sid");
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `s_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem("portfolio_sid", sid);
    }
    return sid;
  } catch {
    return `s_${Date.now()}`;
  }
}

export function AnalyticsTracker() {
  const pathname = usePathname();
  const startRef = useRef<number>(0);
  const sentPathRef = useRef<string>("");

  useEffect(() => {
    // Never track admin dashboard views
    if (!pathname || pathname.startsWith("/admin")) return;

    const sessionId = getOrCreateSessionId();
    startRef.current = Date.now();
    sentPathRef.current = pathname;

    // Ignore internal same-origin referrers so entry source reflects real external traffic
    let externalReferrer = "";
    try {
      if (document.referrer) {
        const refUrl = new URL(document.referrer);
        if (refUrl.origin !== window.location.origin) {
          externalReferrer = document.referrer;
        }
      }
    } catch {}

    let lastSentDuration = -1;
    let disposed = false;

    const send = (durationSeconds: number, force = false) => {
      const rounded = Math.min(7200, Math.max(0, Math.round(durationSeconds)));
      if (!force && rounded === lastSentDuration) return;
      lastSentDuration = rounded;

      const payload = JSON.stringify({
        sessionId,
        path: sentPathRef.current,
        durationSeconds: rounded,
        referrer: externalReferrer,
      });

      if (navigator.sendBeacon) {
        const blob = new Blob([payload], { type: "application/json" });
        navigator.sendBeacon("/api/analytics", blob);
      } else {
        fetch("/api/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: payload,
          keepalive: true,
        }).catch(() => {});
      }
    };

    // Delay initial ping slightly so React StrictMode double-mount doesn't insert duplicate 0s rows
    const initTimer = setTimeout(() => {
      if (!disposed) send(0, true);
    }, 350);

    // Periodic heartbeat every 20s for reliable time-spent even if tab stays open
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        send((Date.now() - startRef.current) / 1000);
      }
    }, 20_000);

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        send((Date.now() - startRef.current) / 1000);
      }
    };
    const onPageHide = () => {
      send((Date.now() - startRef.current) / 1000);
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      disposed = true;
      clearTimeout(initTimer);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      const elapsed = Math.round((Date.now() - startRef.current) / 1000);
      if (elapsed >= 1) send(elapsed);
    };
  }, [pathname]);

  return null;
}

export function trackClick(target: "resume_download" | "github" | "live_demo" | "whatsapp" | "phone" | "email" | "cal" | "fiverr" | "upwork", meta = "") {
  try {
    const payload = JSON.stringify({ target, meta });
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics/click", new Blob([payload], { type: "application/json" }));
    } else {
      fetch("/api/analytics/click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {}
}
