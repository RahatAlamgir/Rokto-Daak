import { ImageResponse } from "next/og";

export const alt = "Rokto Daak: free blood donation network for Bangladesh";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Link-preview picture (Facebook, WhatsApp, Messenger). The built-in font has no Bangla glyphs, so it is Latin only.
// The colors are the brand tokens from globals.css (an image can't read CSS variables).
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 48,
          background: "#c8102e",
          color: "#ffffff",
        }}
      >
        <svg width="220" height="220" viewBox="0 0 32 32">
          <path d="M16 2.5C20.6 8.6 26 14.2 26 19.5a10 10 0 0 1-20 0C6 14.2 11.4 8.6 16 2.5z" fill="#ffffff" />
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ fontSize: 96, fontWeight: 700 }}>Rokto Daak</div>
          <div style={{ fontSize: 40 }}>One call, one life.</div>
          <div style={{ fontSize: 30, opacity: 0.85 }}>Free blood donation network for Bangladesh</div>
        </div>
      </div>
    ),
    size,
  );
}
