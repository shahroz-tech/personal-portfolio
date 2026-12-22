export function BrandLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={`${className} shrink-0`} aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#090d12" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
      <path
        d="M44 19H25.5a7.5 7.5 0 0 0 0 15h11a7.5 7.5 0 0 1 0 15H19"
        fill="none"
        stroke="#f3f6f9"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="49" cy="49" r="5.5" fill="var(--accent)" />
    </svg>
  );
}
