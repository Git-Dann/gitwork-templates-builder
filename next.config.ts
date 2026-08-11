import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Tree-shakes the three.js / drei surface down to what the hero scene actually
  // imports, which is the difference between a ~600KB and a ~160KB gzipped chunk.
  experimental: {
    optimizePackageImports: ["@react-three/drei", "lucide-react", "framer-motion"],
    // The single stylesheet is ~10KB and was the only render-blocking request,
    // costing ~280ms of FCP on a throttled mobile profile. Inlining it into the
    // document removes that round trip entirely. Worth it while the CSS stays
    // this small; revisit if it grows past ~20KB, since inlined CSS is not
    // cached across navigations.
    inlineCss: true,
  },
  webpack: (config) => {
    // lottie-react pulls in the full lottie-web player, which carries canvas,
    // HTML and SVG renderers. We only ever render SVG, so point it at the light
    // build — same API, roughly half the bytes.
    config.resolve.alias = {
      ...config.resolve.alias,
      "lottie-web": "lottie-web/build/player/lottie_light.js",
    };
    // Note on the three.js chunk size: react-three-fiber builds its JSX element
    // catalogue from `import * as THREE from "three"`, so the whole library is
    // reachable and tree-shaking can't trim it. Aliasing three to its `src`
    // entry was measured and came out slightly larger, and a hand-curated entry
    // would break the moment someone adds a `<meshBasicMaterial>`. The size is
    // handled by deferring the chunk entirely instead — see HeroVisual.
    return config;
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
      {
        // Lottie JSON is content-hashed by filename at author time and never edited
        // in place, so it can be cached hard.
        source: "/lottie/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
};

export default nextConfig;
