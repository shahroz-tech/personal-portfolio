"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="surface max-w-md w-full p-8 text-center space-y-4">
        <div className="text-xs font-mono" style={{ color: "var(--danger)" }}>
          UNEXPECTED ERROR
        </div>
        <h2 className="text-xl font-bold">Something went wrong</h2>
        <p className="text-xs font-mono text-muted break-words">{error.message || "Please try again."}</p>
        <button type="button" onClick={reset} className="px-4 py-2 text-xs font-mono font-semibold btn-accent">
          Try Again
        </button>
      </div>
    </div>
  );
}
