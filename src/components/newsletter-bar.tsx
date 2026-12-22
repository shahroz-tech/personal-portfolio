"use client";

import { useState } from "react";
import { useToast } from "./toast-provider";

export function NewsletterBar() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not subscribe.", "error");
        return;
      }
      toast(data.message || "Subscribed to new engineering notes!");
      setEmail("");
    } catch {
      toast("Network error subscribing.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="surface p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h3 className="font-semibold text-base">Subscribe for new engineering notes</h3>
        <p className="text-xs text-muted mt-0.5">
          Practical deep dives on Laravel, Next.js, Flask APIs, PostgreSQL &amp; Redis — zero spam.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@company.com"
          className="px-3.5 py-2 text-sm surface-soft outline-none focus:border-[var(--accent)] min-w-[230px]"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 text-xs font-mono font-semibold btn-accent whitespace-nowrap disabled:opacity-60"
        >
          {loading ? "Saving..." : "Subscribe"}
        </button>
      </form>
    </div>
  );
}
