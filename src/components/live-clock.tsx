"use client";

import { useEffect, useState } from "react";

export function LiveClock({ timezone, location }: { timezone: string; location: string }) {
  const [timeStr, setTimeStr] = useState("--:--");

  useEffect(() => {
    const update = () => {
      try {
        const fmt = new Intl.DateTimeFormat("en-GB", {
          timeZone: timezone || "Asia/Karachi",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
        setTimeStr(fmt.format(new Date()));
      } catch {
        setTimeStr("UTC+5");
      }
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [timezone]);

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full surface text-xs font-mono text-muted">
      <span>{location}</span>
      <span>·</span>
      <span className="tabular-nums text-[var(--fg)]">{timeStr}</span>
    </span>
  );
}
