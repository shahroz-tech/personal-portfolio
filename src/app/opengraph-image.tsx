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
              width: 48,
              height: 48,
              borderRadius: 10,
              background: "#3ecf8e",
              color: "#041910",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: 22,
            }}
          >
            MS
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
