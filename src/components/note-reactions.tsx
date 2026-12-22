"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useToast } from "./toast-provider";

export function NoteReactions({ slug, initialViews, initialClaps }: { slug: string; initialViews: number; initialClaps: number }) {
  const { toast } = useToast();
  const [views, setViews] = useState(initialViews);
  const [claps, setClaps] = useState(initialClaps);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    fetch(`/api/notes/${encodeURIComponent(slug)}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "view" }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.views === "number") setViews(d.views);
      })
      .catch(() => {});
  }, [slug]);

  const handleClap = async () => {
    if (busy) return;
    setBusy(true);
    setClaps((c) => c + 1);
    try {
      const res = await fetch(`/api/notes/${encodeURIComponent(slug)}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "clap" }),
      });
      const d = await res.json();
      if (res.ok && typeof d.claps === "number") setClaps(d.claps);
      toast("Thanks for reading!");
    } catch {
      setClaps((c) => Math.max(0, c - 1));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 pt-6 mt-8 border-t border-line text-xs font-mono">
      <button
        type="button"
        onClick={handleClap}
        disabled={busy}
        className="px-3.5 py-2 btn-ghost flex items-center gap-2 hover:border-[var(--accent)]"
      >
        <Heart className="h-3.5 w-3.5 text-accent" />
        <span>Helpful · {claps}</span>
      </button>
      <span className="text-muted tabular-nums">{views} views</span>
    </div>
  );
}
