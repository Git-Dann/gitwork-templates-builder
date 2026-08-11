import { ImageResponse } from "next/og";

/**
 * Social card. Generated at build time from the palette, for the same reason as
 * the touch icon: no binary in the repo, and it can't drift from the brand.
 *
 * The metadata in layout.tsx declares a summary_large_image card, so this file
 * existing is what makes that declaration true.
 */
export const alt = "Gitwork Launch Kit — client sites, shipped in days";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const tiles = [
  { color: "#c8f250", top: 156, left: 792 },
  { color: "#ff5a3c", top: 156, left: 952 },
  { color: "#3fc6e8", top: 316, left: 792 },
  { color: "#6c4cf2", top: 316, left: 952 },
];

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#17121f",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        {tiles.map((tile) => (
          <div
            key={tile.color}
            style={{
              position: "absolute",
              top: tile.top,
              left: tile.left,
              width: 144,
              height: 144,
              borderRadius: 34,
              background: tile.color,
            }}
          />
        ))}

        {/* The ninth block — the one you swap. Sits outside the cube, as in the
            hero. */}
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 1032,
            width: 104,
            height: 104,
            borderRadius: 26,
            background: "#c8f250",
            opacity: 0.55,
          }}
        />

        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 640 }}>
          <div
            style={{
              display: "flex",
              fontSize: 22,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#c8f250",
            }}
          >
            Gitwork Launch Kit
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 28,
              fontSize: 76,
              lineHeight: 1.02,
              fontWeight: 800,
              letterSpacing: -2.5,
              color: "#fbf7f0",
            }}
          >
            Stop rebuilding the same site every time.
          </div>
          <div style={{ display: "flex", marginTop: 30, fontSize: 27, color: "#a99fb5" }}>
            Production-ready Next.js starters. SaaS, Portfolio, Marketing.
          </div>
        </div>
      </div>
    ),
    size,
  );
}
