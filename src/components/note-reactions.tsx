"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useToast } from "./toast-provider";

function storageKey(slug: string) {
  return `portfolio_note_liked:${slug}`;
}

export function NoteReactions({
  slug,
  initialViews,
  initialClaps,
}: {
  slug: string;
  initialViews: number;
  initialClaps: number;
}) {
  const { toast } = useToast();
  const [views, setViews] = useState(initialViews);
  const [claps, setClaps] = useState(initialClaps);
  const [liked, setLiked] = useState(false);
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
        if (d && typeof d.claps === "number") setClaps(d.claps);
        if (d && typeof d.hasLiked === "boolean") {
          setLiked(d.hasLiked);
          try {
            if (d.hasLiked) localStorage.setItem(storageKey(slug), "1");
            else localStorage.removeItem(storageKey(slug));
          } catch {}
        }
      })
      .catch(() => {});
  }, [slug]);

  const handleToggle = async () => {
    if (busy) return;
    setBusy(true);

    const nextLiked = !liked;
    setLiked(nextLiked);
    setClaps((c) => (nextLiked ? c + 1 : Math.max(0, c - 1)));

    try {
      const res = await fetch(`/api/notes/${encodeURIComponent(slug)}/react`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: nextLiked ? "clap" : "unclap" }),
      });
      const d = await res.json();
      if (res.ok && typeof d.claps === "number") {
        setClaps(d.claps);
        const serverLiked = typeof d.hasLiked === "boolean" ? d.hasLiked : nextLiked;
        setLiked(serverLiked);
        try {
          if (serverLiked) localStorage.setItem(storageKey(slug), "1");
          else localStorage.removeItem(storageKey(slug));
        } catch {}
        if (nextLiked && !d.alreadyLiked) toast("Thanks for reading!");
      } else {
        setLiked(!nextLiked);
        setClaps((c) => (nextLiked ? Math.max(0, c - 1) : c + 1));
      }
    } catch {
      setLiked(!nextLiked);
      setClaps((c) => (nextLiked ? Math.max(0, c - 1) : c + 1));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center justify-between gap-4 pt-6 mt-8 border-t border-line text-xs font-mono">
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        aria-pressed={liked}
        className={`px-3.5 py-2 flex items-center gap-2 rounded-md border transition-colors ${
          liked
            ? "bg-accent-soft text-accent border-[var(--accent)] font-semibold"
            : "btn-ghost hover:border-[var(--accent)]"
        }`}
      >
        <Heart className={`h-3.5 w-3.5 text-accent ${liked ? "fill-[var(--accent)]" : ""}`} />
        <span>Helpful · {claps}</span>
      </button>
      <span className="text-muted tabular-nums">{views} views</span>
    </div>
  );
}
