import { ImageResponse } from "next/og";

export const alt = "Muhammad Shahroz Shahzad — Full-Stack Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #07090d 0%, #0d141d 60%, #091d17 100%)",
          color: "#f3f6f9",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              background: "#090d12",
              border: "2px solid rgba(255,255,255,0.14)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg viewBox="0 0 64 64" width="40" height="40">
              <path
                d="M44 19H25.5a7.5 7.5 0 0 0 0 15h11a7.5 7.5 0 0 1 0 15H19"
                fill="none"
                stroke="#f3f6f9"
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="49" cy="49" r="5.5" fill="#3ecf8e" />
            </svg>
          </div>
          <span style={{ fontSize: 24, color: "#3ecf8e", fontFamily: "monospace" }}>
            shahroz.dev
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 66, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em" }}>
            Muhammad Shahroz Shahzad
          </div>
          <div style={{ fontSize: 30, color: "#9fb0c2" }}>
            Full-Stack Software Engineer · Next.js · Laravel 12 · Python Flask · MERN
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, color: "#8b98a8", fontFamily: "monospace" }}>
          <span>Multi-Tenant APIs · Redis · Supabase · Docker</span>
          <span style={{ color: "#3ecf8e" }}>Open to Opportunities ●</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
