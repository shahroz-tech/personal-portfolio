import { ImageResponse } from "next/og";

export const size = { width: 96, height: 96 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 24,
        }}
      >
        <svg viewBox="0 0 64 64" width="76" height="76">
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
