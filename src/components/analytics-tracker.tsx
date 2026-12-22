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

    const send = (durationSeconds: number) => {
      const payload = JSON.stringify({
        sessionId,
        path: sentPathRef.current,
        durationSeconds: Math.min(7200, Math.max(0, Math.round(durationSeconds))),
        referrer: document.referrer || "",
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

    // Initial page view ping
    send(0);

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
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", onPageHide);
      send((Date.now() - startRef.current) / 1000);
    };
  }, [pathname]);

  return null;
}

export function trackClick(target: "resume_download" | "github" | "live_demo" | "whatsapp" | "phone" | "email" | "cal", meta = "") {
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
