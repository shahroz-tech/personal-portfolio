import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#090d12",
          borderRadius: 42,
        }}
      >
        <svg viewBox="0 0 64 64" width="144" height="144">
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
    ),
    { ...size }
  );
}
