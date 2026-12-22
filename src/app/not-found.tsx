import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="surface max-w-md w-full p-8 text-center space-y-4">
        <div className="text-xs font-mono text-accent">ERROR 404</div>
        <h1 className="display-heading text-3xl font-bold">Page not found</h1>
        <p className="text-sm text-muted">
          This page may have been moved, disabled from the admin panel, or doesn&apos;t exist.
        </p>
        <div className="flex justify-center gap-2 pt-2">
          <Link href="/" className="px-4 py-2 text-xs font-mono font-semibold btn-accent">
            Go Home
          </Link>
          <Link href="/projects" className="px-4 py-2 text-xs font-mono btn-ghost">
            Browse Projects
          </Link>
        </div>
      </div>
    </div>
  );
}
