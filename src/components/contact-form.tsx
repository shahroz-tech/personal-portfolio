"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useToast } from "./toast-provider";

export function ContactForm() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{ saved: boolean; ownerSent: boolean; visitorSent: boolean } | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    website: "", // Honeypot
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSubmittedInfo(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error || "Could not send message. Please try again.", "error");
        return;
      }

      setSubmittedInfo({
        saved: Boolean(data.saved),
        ownerSent: Boolean(data.ownerMailSent),
        visitorSent: Boolean(data.visitorMailSent),
      });
      setForm({ name: "", email: "", phone: "", subject: "", message: "", website: "" });
      toast("Message received! Thank you for reaching out.");
    } catch {
      toast("Network error sending message.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="surface p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-semibold text-base">Send a Message</h3>
        <span className="text-[11px] font-mono text-muted">Auto-confirmation enabled</span>
      </div>

      {/* Honeypot hidden from real users */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={form.website}
        onChange={(e) => setForm({ ...form, website: e.target.value })}
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-mono text-muted">NAME *</span>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Your full name"
            className="w-full px-3.5 py-2.5 text-sm surface-soft outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-mono text-muted">EMAIL *</span>
          <input
            required
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="you@company.com"
            className="w-full px-3.5 py-2.5 text-sm surface-soft outline-none focus:border-[var(--accent)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-mono text-muted">PHONE (OPTIONAL)</span>
          <input
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+92 ..."
            className="w-full px-3.5 py-2.5 text-sm surface-soft outline-none focus:border-[var(--accent)]"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-mono text-muted">SUBJECT *</span>
          <input
            required
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Job role / Project inquiry"
            className="w-full px-3.5 py-2.5 text-sm surface-soft outline-none focus:border-[var(--accent)]"
          />
        </label>
      </div>

      <label className="block space-y-1">
        <span className="text-[11px] font-mono text-muted">MESSAGE *</span>
        <textarea
          required
          minLength={10}
          rows={5}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          placeholder="Share details about the opportunity, scope, or timeline..."
          className="w-full px-3.5 py-2.5 text-sm surface-soft outline-none focus:border-[var(--accent)]"
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="px-5 py-2.5 text-sm font-semibold btn-accent cta-shimmer flex items-center gap-2 disabled:opacity-60"
      >
        <Send className="h-4 w-4" />
        {loading ? "Sending..." : "Send Message"}
      </button>

      {submittedInfo && (
        <div className="surface-soft p-4 text-xs space-y-1">
          <div className="flex items-center gap-2 text-accent font-mono font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            <span>Message submitted successfully</span>
          </div>
          <p className="text-muted">
            {submittedInfo.visitorSent
              ? "A confirmation email has been sent to your inbox, and I've been notified too."
              : "Your message has been logged safely. (Email notifications activate once Gmail SMTP credentials are configured in .env.)"}
          </p>
        </div>
      )}
    </form>
  );
}
