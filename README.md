# Gitwork Launch Kit — site

Marketing and live-demo site for Launch Kit, Gitwork's set of production-ready
Next.js starters (SaaS, Portfolio, Marketing).

Five routes:

- `/` — the marketing page, with a WebGL hero and three Lottie animations.
- `/demo` — the hub: the three demo sites, then all 22 blocks on their own,
  rendered and interactive, with a device-width toggle.
- `/preview/saas`, `/preview/portfolio`, `/preview/marketing` — each kit
  assembled into a complete site, dressed as a fictional client.
- `/builder` — a proof of concept: assemble a page from the blocks, edit the copy
  on the canvas, retheme it, and build it out.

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

### Tests

End-to-end checks live in `e2e/` with their own `package.json`, so Playwright
never reaches the deployed build's dependency tree.

```bash
cd e2e
npm install
npx playwright install chromium
npm test                                   # builds and starts the app itself
BASE_URL=http://127.0.0.1:3000 npm test    # or run against a server you started
```

They cover the things that broke silently once: the reduced-motion contract,
every scroll reveal resolving, no horizontal scroll, no console errors, and a
full axe pass on both routes. CI runs typecheck, a warning-free build, lint and
the suite on every push.

## Layout

```
src/
  app/
    (site)/               / and /demo — the pages that wear Launch Kit's chrome
    preview/<kit>/        the demo sites, which deliberately do not
    layout.tsx            html, fonts, skip link — no header or footer
  components/
    blocks/               the product itself — the kit blocks, by kit
    demo/                 gallery chrome: registry, device frame, block dialog
    hero/                 3D scene, its static twin, and the loader that picks
    marketing/            homepage sections
    motion/               reveal, Lottie player, count-up — all reduced-motion aware
    preview/              demo-site chrome: preview bar, kit header/footer, nav
    site/                 header, footer, wordmark, section heading
    ui/                   shadcn-style primitives, restyled to the palette
  lib/                    tokens-adjacent helpers, kit metadata, demo-site recipes, fonts
scripts/build-lottie.mjs  authors public/lottie/*.json from the palette
```

## The builder

`/builder` is the proof of concept: pick blocks, reorder them, type onto the page,
change the palette, build it out. Three ideas carry it, and each of them exists
because the blocks were already written a particular way.

**The theme is CSS custom properties, so retheming is free.** The canvas sets
`--color-*` and the radius scale on its wrapper, and 22 blocks change colour
together — no per-block work, no build step, no re-render. This only works because
every block was written against tokens; a block that hardcodes a hex would sit
there unchanged, and `e2e/tests/builder.spec.ts` asserts that the token actually
reaches the paint.

**Text is edited in the rendered DOM, not passed as props.** The blocks hold their
copy in module constants, which is right for a kit and wrong for a builder.
Rewriting 22 components to accept content props would be a week of work that also
makes every block worse to read, so `text-runs.ts` walks the rendered text nodes
instead, keys each one by its structural path, and applies the document's
overrides. A `MutationObserver` re-applies them when a block changes its own DOM,
which is what makes an edited price survive flipping to annual billing.

Two things to know before touching that. Keys are paths, not indices, because
several of these blocks change shape when you interact with them; an override whose
path is currently absent stays in the document and comes back when that shape does.
And the observer must not run while someone is typing — the first version reverted
every keystroke as it was typed, which reads as dropped letters rather than as a
bug in an observer. Hence the `contenteditable` guard in `sync()`.

**The App button is a preview, and only that.** It puts the same canvas inside a
device chassis with mock app chrome — status bar, title bar, tab bar, themed from
the document so it reads as the client's app. The chrome is drawn, not operable:
`aria-hidden` spans rather than buttons, nothing focusable, and a caption saying so.
A row of tappable-looking tabs that do nothing is the exact thing this project keeps
refusing to ship.

The chassis wraps the canvas from outside, and the canvas element is byte-identical
in all three views — same container-query root, same element the export reads. That
is what makes it impossible for a device frame to end up in a built page, and
`builder.spec.ts` asserts the built output contains no status bar and no tabs. In the
app view the width control becomes the device picker, because a device frame at
"full width" means nothing.

**The style presets are in the Theme panel too.** The same four systems the demo
sites use, as a "start from a style" grid above the palette. Applying one sets the
colours and the radius, both of which stay editable underneath — so a preset is a
starting point rather than a mode you are stuck in.

The document stores the style id alongside the colours, which is the part worth
knowing. A style also carries fonts, heading tracking and a weight, and none of
those are modelled in the editable theme; without the id they would revert the
moment someone reloaded or nudged a swatch. `themeVars()` therefore merges the
style's typography first and the editable colours over the top, so the two cannot
fight.

**Blocks are inert while editing.** Clicking a tab inside a block would reshuffle
the thing you were about to type into, and would move the structural keys under
your feet. Preview mode hands interactivity back.

**Two outputs, and only one of them can be honest yet.** The static page is real:
the canvas markup, the site's compiled CSS inlined, the webfonts embedded as data
URIs, the theme applied — it opens and works with no server and no network. The
Next.js page is the code for a repository, and it says in its own header that text
edits come out as data rather than props, because the blocks have no content props
to receive them. A generator that silently dropped your edits would be worse than
one that tells you where they went.

The export also strips the editor's own furniture — the selection outline, and the
classes that make a block's controls inert. Leaving those in would ship a page
whose every link and button is dead, which looks perfect in a screenshot.

It embeds only the faces the canvas is actually set in. The site declares seven
families so any preset can be applied without a rebuild, and inlining all of them
took a 530KB export to 1.09MB. `staticHtml` reads the computed `font-family` off
the canvas and passes the set down, so `@font-face` blocks for unused families keep
their absolute URL instead: the worst case is a page that wants the network for a
font it is not using, rather than a page with no fonts at all.

**A design lives in two places, neither of them a database.** localStorage keeps
what you were working on; the URL hash carries an entire document, so a design can
be sent to someone as a link. That link is the whole artefact, which is the feature
that makes this usable for iterating with a client.

**"Add to Figma" is a button with no export behind it, on purpose.** The export is
not built. `FigmaButton` is therefore a real, first-class button wherever a client
would expect one — on every block in the gallery and on every demo site — and what
it opens says the export is in build and what it will do when it exists. It does
not spin, it does not fake a success state, and it does not do nothing. When the
export is written, that component is the only thing that changes.

## Style presets

Every demo site can be re-skinned from the style menu in the preview bar: four
design systems, twelve combinations with the three sites. A menu rather than a row
of chips — the styles had their own bar for about an hour and the top of the page
turned into mostly chrome. Import design sits in the same menu, because it answers
the same question. A style is a set of CSS custom
properties applied to the site wrapper and nothing else — `lib/styles.ts` is the
whole feature. That works only because the blocks were written against tokens from
the first commit, which is also why adding one is an afternoon rather than a
project.

**The accent slot has to stay light.** The blocks hardcode `text-ink` on
`bg-lime`, so whatever a style puts in that slot must carry dark text at 4.5:1.
That is why the enterprise style's buttons are a pale azure rather than the
saturated blue you would expect — the saturated blue is in the `violet` slot,
which is the one the blocks pair with white. Flipping a button to white-on-blue is
a change to the blocks, not to a token.

**Twelve combinations is more than anyone checks by eye.** `e2e/tests/styles.spec.ts`
runs axe over every style on every site, and it earned its place immediately: it
found four contrast failures on the first run, all near-misses — a footer line at
4.49 and header nav links at 4.41 and 4.46, none of which are visible as bugs.

**A style can change fonts, so headings need their tracking parameterised.**
`globals.css` now defaults `--tracking-display-*` rather than setting them, because
tracking is not portable between faces: the house serif wants the loose values, and
a grotesque set at those values looks unset. Same for `--weight-display`.

**Hardcoded colours inside a block break this, silently.** The SaaS hero's chart bar
was `#c8f250` in an inline style and stayed chartreuse while the rest of the page
turned navy. All of those are `var(--color-*)` now, and the style test asserts the
bar changes colour, because it is the canary for the whole class of problem.

**"Import design" is a button with no importer behind it**, on the same terms as Add
to Figma: it says it is not built, describes what it will accept, and does not open
a file picker it cannot honour.

**The same four presets are in the builder**, under Theme — see above for why the
document has to remember which one, rather than just the colours it produced.

## The chrome at phone width

The bars above the demo sites and above the builder are Gitwork's, not the client's,
so they use viewport breakpoints while everything inside uses container queries.
Both were laid out for a desktop and both broke on a phone in the same way — not by
overflowing, which is easy to see, but by quietly running out of room:

- The preview bar put three site names, the style menu, Add to Figma and the width
  toggle in one row. Below `md` the names were clipped mid-word inside their own
  `overflow-x-auto`, which reads as broken rather than as scrollable. They fold into
  `SiteMenu` instead, and Add to Figma drops out — it is on every block in the
  gallery already.
- The builder toolbar wrapped to three rows. Undo/redo, the width toggle and Share
  are hidden below `md`; Preview and App become icon-only below `sm`, with labels.

Worth keeping in mind if you add a control to either: there is no spare width, and
Chromium will happily shrink a flex row past legibility rather than wrap it.

The one genuine overflow was in a block, and it did not look like overflow at all.
The comparison table's scroll container widened the *layout viewport* to 522px, so
every page rendered zoomed out to about 74% on a phone — the whole site slightly too
small, with nothing visibly wrong. `overflow-x: auto` does not stop that and neither
does an `overflow-hidden` ancestor; `contain: paint` does. `e2e/tests/layout.spec.ts`
asserts `window.innerWidth === documentElement.clientWidth`, which is the invariant
that would have caught it.

## Things worth knowing before you change something

**Blocks are code-split one chunk per block.** `registry.ts` holds metadata only
and stays importable from a server component; `block-components.ts` maps block
ids to `next/dynamic` imports. Only the active kit's blocks are downloaded — the
alternative put seven blocks nobody had opened into the page bundle.

**The demo sites are why the chrome lives in a route group.** `/preview/<kit>`
pretends to be a client's own site — its own header, nav, footer and brand — so
Launch Kit's header and footer moved out of the root layout into `app/(site)/`.
Putting them back in the root layout would silently stack a Gitwork header above
a fictional client's one; `e2e/tests/preview.spec.ts` fails if it happens. The
root `not-found.tsx` wears the chrome itself, because Next resolves the global 404
against the root layout.

Two rules keep those pages honest, and both are tested:

*No link may go nowhere.* Every nav and footer entry is either an anchor to a
section that exists on that page or a real route. The work grid's cards used to be
`href="#"` with `preventDefault` — a live-looking link to nothing — and now take a
`caseStudyHref` (the portfolio demo site passes `#top`, its own case study).

That rule has a second half, learned the hard way: a link to a route that exists
can still do nothing. "Live blocks" pointed at `/demo`, and `/demo` is precisely
where someone reading about blocks is standing — so on the page where it was most
likely to be clicked, it was a link to the current URL. No navigation, no scroll,
no error. `e2e/tests/navigation.spec.ts` therefore tests the behaviour rather than
the markup: from every page the header appears on, every entry must change the URL
or the scroll position. Both `/demo` entries now name their section, and the demo
sites are a menu of the three sites themselves.

*Nothing pretends to be a real company.* The brands are invented, the bar above
the site says so before you scroll, and the site's own footer repeats it.

The page recipes — brand, surfaces, section order, nav labels — are data in
`lib/kit-sites.ts`. Each preview route statically imports only its own kit's
blocks, so the SaaS demo site never ships the Portfolio components.

**Blocks use container queries, not viewport breakpoints.** `@xl:grid-cols-2`,
not `md:grid-cols-2`. This is what makes the demo's mobile toggle honest — the
blocks reflow to the width of their frame rather than the width of the window.
If you add a block, keep to `@`-prefixed variants inside it. Gallery chrome
outside the frame uses normal breakpoints.

The demo sites' own header and footer follow the same rule, because the width
toggle there narrows the whole column: at phone width the site's inline nav folds
into its own working menu, which it could not do on a viewport breakpoint. The
preview bar above it is Gitwork's chrome, so that one uses normal breakpoints.

**Animations are on a short leash.** Each one answers a question: the hero
assembles because the product is "parts you already have"; the header mark comes
apart on hover because the logo is that same idea at 28px; the marker underline
draws on so the eye lands on the phrase the headline turns on; the traction
figures count up because that section is the numbers. If you add one you cannot
justify in a sentence, cut it instead.

**The 3D hero runs everywhere, and it is not free.** `HeroVisual` decides. Every
device that can run WebGL gets the real scene, phones included; the only
exclusions are no-WebGL, fewer than four cores, and reduced-motion. Those keep
`HeroStill`, a server-rendered isometric illustration that assembles in CSS and
is a finished piece of art rather than a fallback.

The cost, measured rather than estimated:

| | Homepage Lighthouse | Main-thread blocking |
| --- | --- | --- |
| Desktop | 72 | ~850ms |
| Throttled mobile | 64 | ~3s during load, ~360ms if the page has settled |

`/demo` is unaffected (92 mobile, 100 desktop) because it has no scene.

The camera distance is *derived* from the composition, not hand-set:
`CONTENT_RADIUS` is computed from the block layout — including the worst-case
rotation of each block and the ninth block's Float drift — and the camera is
placed to fit it with an 8% margin. Move a block and the framing follows. This
matters because the previous hand-set distance only clipped at certain
rotations, so it looked fine in a screenshot and broken in motion.

The yaw oscillates around a three-quarter view rather than rotating
continuously, for the same reason: a full rotation periodically presents a face
straight at the camera, and eight blocks flattened into a 2x2 grid of squares is
what makes the scene look cheap.

Two things to know before touching this:

*Lighthouse emulates a touch-capable device even in its desktop configuration.*
While `shouldRender3D` tested `(pointer: fine)`, the scene never mounted during
any Lighthouse run, and the 100/100 desktop scores from that period were
measuring a page without it. The scene always cost this; it simply was not being
measured.

*You cannot defer your way out of the number.* Lighthouse's blocking-time window
extends until the main thread goes quiet, so moving the work later within the
load session just extends the window — gating on the `load` event measured
*worse*, not better. The in-view gate is kept because it is genuinely useful on
phones, where the visual is below the fold and a reader who never scrolls pays
nothing. Desktop skips that gate: the hero is above the fold there, so it only
adds a render.

To go back to desktop-only, reinstate the `(pointer: fine)` test in
`shouldRender3D`. Expect the homepage to read 90+ on mobile and 100 on desktop —
while real desktop users carry the same ~850ms they always did.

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

**Nothing is round.** The whole named Tailwind radius scale is redefined in
`globals.css` — `rounded-3xl` resolves to 4px — so components keep their
familiar class names and the geometry stays sharp in one place. `rounded-full`
is untouched and still means an actual circle: status dots, avatars, browser
traffic lights. If you want a pill, you are fighting the design.

**Fraunces carries every heading, and optical size is pinned per level.**
It is a variable serif drawn to change character with size, so `h1` sets
`opsz` 144 (fine serifs, dramatic contrast) down to `h4` at 24. Display text
that is not a heading — big figures, pull quotes, prices — needs `.opsz-hero`,
`.opsz-lg` or `.opsz-md`, or it inherits the 14pt drawing and looks muddy at
40px+. Tracking is deliberately looser than a grotesque wants; a serif at
-0.03em jams its serifs together.

**Fonts are on the LCP path.** The largest element on both pages is a hero
paragraph, so webfont bytes directly determine LCP. Requesting Fraunces' `opsz`
axis takes it from 36KB to 66KB and costs 2–3 Lighthouse points on throttled
mobile — a deliberate trade, because without it Fraunces is a different and much
plainer typeface at display sizes. Dropping `axes: ["opsz"]` in `lib/fonts.ts`
buys those points back. JetBrains Mono is `preload: false` because it only sets
small labels. Think before adding a fourth face.

**Colour pairings are contrast-checked.** Coral never carries small text — it is
a fill behind ink, or large display type on the dark ground. `text-ink/60` on
lime fails AA at 4.43; use `/75`.

**Tailwind v4 moved translate, scale and rotate off `transform`.** They are
standalone CSS properties now, and this has bitten this codebase three times:
a keyframe animating `transform: translate(...)` composed on top of Tailwind's
centring and threw the mobile menu into the corner, and `transition-[transform]`
next to `hover:-translate-y-1` left the lift snapping while the shadow eased. If
you move something with a Tailwind utility, transition or animate `translate` /
`scale` / `rotate` — not `transform`. `e2e/tests/regressions.spec.ts` guards it.

**The canvas colour is not the body colour.** `html` is ink so iOS paints ink in
the rubber-band area past either end of the page; the page opens on the ink
header and closes on the ink footer, so both ends are seamless. Leaving it to
body meant overscrolling past the footer showed a cream band. Change `html`'s
background only if the first and last sections change colour too.

**Any element that scrolls needs a focus stop.** `overflow-x-auto` or
`overflow-y-auto` on a container whose children aren't focusable leaves keyboard
users unable to reach the hidden content. Add `tabIndex={0}` plus
`role="region"` and a label — the comparison table and the phone-mode device
frame both do.

## Deployment

Static export via the App Router — every route prerenders. Vercel builds it with
no configuration beyond the defaults.

Canonical URLs, Open Graph tags and `sitemap.xml` resolve from
`VERCEL_PROJECT_PRODUCTION_URL`, which Vercel injects on every build — so they
are correct with no configuration whatever the project is named. Set
`NEXT_PUBLIC_SITE_URL` only to override with a custom domain.

## Where the placeholders are

The stats, client names and testimonial in the homepage "Traction" section are
invented, and labelled as such in the UI. Block content across `/demo` is
illustrative — the demo dialog for each block spells out what it does and
doesn't do. The three demo sites go further: Northwind, Ellis Hart and Frontier
are fictional companies, and the bar above each page and its own footer both say
so. Replace all of it before this is used in a client pitch.
