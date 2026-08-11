import { ImageResponse } from "next/og";

/**
 * iOS home-screen icon. Generated at build time rather than checked in as a PNG
 * so it stays in step with the palette and the repository holds no binaries.
 * (icon.svg covers browsers; Safari's touch icon has to be a raster image.)
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

const tiles = [
  { color: "#c8f250", top: 26, left: 26 },
  { color: "#ff5a3c", top: 26, left: 96 },
  { color: "#3fc6e8", top: 96, left: 26 },
  { color: "#6c4cf2", top: 96, left: 96 },
];

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#17121f",
        }}
      >
        {tiles.map((tile) => (
          <div
            key={tile.color}
            style={{
              position: "absolute",
              top: tile.top,
              left: tile.left,
              width: 58,
              height: 58,
              borderRadius: 16,
              background: tile.color,
            }}
          />
        ))}
      </div>
    ),
    size,
  );
}
