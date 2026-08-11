# Gitwork Launch Kit — site

Marketing and live-demo site for Launch Kit, Gitwork's set of production-ready
Next.js starters (SaaS, Portfolio, Marketing).

Two routes:

- `/` — the marketing page, with a WebGL hero and three Lottie animations.
- `/demo` — every block, rendered and interactive, with a device-width toggle.

## Running it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build — must stay at zero warnings
npm start          # serve the production build
npm run lint
npm run typecheck
```

Node 20.9+.

## Layout

```
src/
  app/                    routes, metadata, sitemap/robots, icons
  components/
    blocks/               the product itself — the kit blocks, by kit
    demo/                 gallery chrome: registry, device frame, block dialog
    hero/                 3D scene, its static twin, and the loader that picks
    marketing/            homepage sections
    motion/               reveal + Lottie player, both reduced-motion aware
    site/                 header, footer, wordmark, section heading
    ui/                   shadcn-style primitives, restyled to the palette
  lib/                    tokens-adjacent helpers, kit metadata, fonts
scripts/build-lottie.mjs  authors public/lottie/*.json from the palette
```

## Things worth knowing before you change something

**Blocks use container queries, not viewport breakpoints.** `@xl:grid-cols-2`,
not `md:grid-cols-2`. This is what makes the demo's mobile toggle honest — the
blocks reflow to the width of their frame rather than the width of the window.
If you add a block, keep to `@`-prefixed variants inside it. Gallery chrome
outside the frame uses normal breakpoints.

**The 3D hero is opt-in, and mobile opts out.** `HeroVisual` decides. It skips
WebGL entirely for reduced-motion visitors, for touch devices, and for machines
reporting fewer than four cores. On a throttled mobile profile, mounting the
scene cost ~2.9s of main-thread blocking and took Lighthouse performance from
99 to 64 — and the scene's whole interaction is leaning towards a pointer that
touch devices don't have. Everyone who doesn't get WebGL keeps `HeroStill`, a
server-rendered isometric illustration that is a finished piece of art rather
than a placeholder.

**Content is never gated behind an animation.** Three layers: reveal components
render plain elements when reduced motion is set; the scroll trigger is a
geometry check on a shared rAF listener, so it cannot miss an element the way
`whileInView` did; and a `<noscript>` rule forces `[data-reveal]` visible if
scripts never run.

**Use `usePrefersReducedMotion`, not Framer Motion's hook.** Framer's
`useReducedMotion` returns `null` on first render and does not reliably
re-render when it resolves, so branching on it *during render* silently keeps
the animated path. That shipped a bug where 23 elements stayed at opacity 0 for
reduced-motion visitors. The local hook uses `useSyncExternalStore` and is
correct on the first client render.

**Lottie animations are generated, not downloaded.** `scripts/build-lottie.mjs`
writes `public/lottie/*.json` from the same palette values as `globals.css`.
Change a colour token, re-run the script. `lottie-web` is aliased to its light
build in `next.config.ts` (SVG renderer only) and is only fetched when an
animation is near the viewport.

**Fonts are on the LCP path.** The largest element on both pages is a hero
paragraph, so webfont bytes directly determine LCP. Bricolage deliberately does
not request the `opsz` axis (~75KB → ~40KB) and JetBrains Mono is
`preload: false` because it only sets small labels. Think before adding a
fourth face.

**Colour pairings are contrast-checked.** Coral never carries small text — it is
a fill behind ink, or large display type on the dark ground. `text-ink/60` on
lime fails AA at 4.43; use `/75`.

## Deployment

Static export via the App Router — every route prerenders. Vercel builds it with
no configuration beyond the defaults.

Set `NEXT_PUBLIC_SITE_URL` in the Vercel project so canonical URLs, Open Graph
tags and `sitemap.xml` point at the real domain. It falls back to the Vercel
preview URL otherwise.

## Where the placeholders are

The stats, client names and testimonial in the homepage "Traction" section are
invented, and labelled as such in the UI. Block content across `/demo` is
illustrative — the demo dialog for each block spells out what it does and
doesn't do. Replace both before this is used in a client pitch.
