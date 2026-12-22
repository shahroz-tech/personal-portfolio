"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";
import { loginAction } from "../actions";
import { useToast } from "@/components/toast-provider";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await loginAction(email, password);
      if (!res.ok) {
        setError(res.error || "Sign in failed.");
        return;
      }
      toast("Signed in to Admin Studio");
      const next = params.get("next");
      const target = next && next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error during login.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="surface p-6 sm:p-8 space-y-5 shadow-2xl">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-2 text-xs font-mono text-accent">
          <Lock className="h-3.5 w-3.5" />
          <span>OWNER ACCESS ONLY</span>
        </div>
        <h1 className="display-heading text-2xl font-bold tracking-tight">Admin Studio Sign In</h1>
        <p className="text-xs text-muted">
          Single-owner login secured with bcrypt &amp; HttpOnly signed session cookies.
        </p>
      </div>

      {error && (
        <div className="surface-soft px-3.5 py-2.5 text-xs font-mono" style={{ borderColor: "var(--danger)", color: "var(--danger)" }}>
          {error}
        </div>
      )}

      <label className="block space-y-1">
        <span className="text-[11px] font-mono text-muted">ADMIN EMAIL</span>
        <input
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="shahrozshahzad17@gmail.com"
          className="w-full px-3.5 py-2.5 text-sm surface-soft outline-none focus:border-[var(--accent)]"
        />
      </label>

      <label className="block space-y-1">
        <span className="text-[11px] font-mono text-muted">PASSWORD</span>
        <input
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••••"
          className="w-full px-3.5 py-2.5 text-sm surface-soft outline-none focus:border-[var(--accent)]"
        />
      </label>

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 text-sm font-semibold btn-accent disabled:opacity-60"
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Portfolio
        </Link>
        <Suspense fallback={<div className="surface p-8 text-xs font-mono text-muted">Loading login...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
