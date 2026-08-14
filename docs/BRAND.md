# Gitwork Design System

The single reference for how Gitwork looks. Colour, type, logo, layout,
components and the render pipeline. Everything here is fixed. If something is
not in this file, do not invent it.

Company: Gitwork Group Ltd, 15756347
Web: gitwork.co.uk
Positioning line: **From prompt to production.**

---

## 1. Foundations

### 1.1 Colour

| Token | Hex | Use |
|---|---|---|
| `--ink` | `#0C0C18` | Dark backgrounds, dark text |
| `--paper` | `#F2EDE4` | Main page background, the default surface |
| `--signal` | `#6B52FF` | Accent, CTAs, one thing per page |
| `--text` | `#1A1A1E` | Body copy |
| `--muted` | `#6B6B6B` | Subtext, labels, footers |
| `--warm` | `#EAE5DC` | Secondary background, break pages |
| `--white` | `#FFFFFF` | Cards |

Derived values, for dark surfaces only:

| Token | Value | Use |
|---|---|---|
| `--ink-muted` | `rgba(242, 237, 228, 0.62)` | Muted text on ink |
| `--ink-rule` | `rgba(242, 237, 228, 0.16)` | Dividers on ink |
| `--paper-rule` | `rgba(12, 12, 24, 0.12)` | Dividers on light |

Rules:

- One purple accent per page. Never two.
- Never recolour the purple dot in the logo.
- Never change a hex value. Washed out colour means someone edited the CSS.

### 1.2 Type

| Family | Role |
|---|---|
| Fraunces | Display and headings. Bold, and bold italic for accent. |
| Inter | Body and UI. Light, regular, medium, semibold. |
| JetBrains Mono | Labels, eyebrows, metadata, footers. Uppercase, tracked. |
| Playfair Display Italic | Step numerals only (i. ii. iii. iv.). Nothing else. |

All four are SIL Open Font Licence 1.1. Free to embed and redistribute. Do not
sell the font files on their own.

**Print scale**, as rendered on a 1000px page:

| Element | Size | Family | Detail |
|---|---|---|---|
| Cover h1 | 76px | Fraunces Bold | line-height 1.02, tracking -0.022em |
| h2 | 44px | Fraunces Bold | line-height 1.08, tracking -0.018em |
| h3 | 25px | Fraunces Bold | line-height 1.2, tracking -0.012em |
| h4 | 15px | Inter SemiBold | line-height 1.35 |
| Lede | 20px | Inter Light | line-height 1.5, max 42ch, muted |
| Body | 15.5px | Inter Regular | line-height 1.62, max 68ch |
| Small | 13px | Inter Regular | line-height 1.55 |
| Eyebrow, labels, footers | 10 to 11px | JetBrains Mono | uppercase, tracking 0.14 to 0.2em |
| Step numeral | 34px | Playfair Display Italic | signal purple |
| Stat figure | 54px | Fraunces Bold | signal purple, tracking -0.03em |
| Quote | 27px | Fraunces Bold Italic | max 26ch |
| Card price | 27px | Fraunces Bold | |

**Web scale**, wide viewport:

| Element | Size |
|---|---|
| H1 | 72 to 96px |
| H2 | 52 to 68px |
| H3 | 36 to 48px |
| Body large | 18 to 20px |
| Body | 16 to 18px |
| Caption | 12 to 14px |

Both scales are correct. Print sizes are the equivalents at the render size.

### 1.3 Page geometry

| Token | Value |
|---|---|
| `--page-w` | 1000px |
| `--page-h` | 1414px |
| `--margin-x` | 84px |
| `--margin-top` | 76px |
| `--margin-bottom` | 68px |

1000 x 1414px is A4 at the render scale. Do not change these.

### 1.4 Spacing

| Class | Gap |
|---|---|
| `.stack-s` | 16px |
| `.stack-m` | 28px |
| `.stack-l` | 44px |
| `.grid-2` | 22px |
| `.grid-3` | 18px |
| `.rule` | 34px above and below |

---

## 2. Logo

Ten variants, PNG and SVG, all transparent.

| File | Use |
|---|---|
| `gitwork-lockup-ink.png` | Roundel plus wordmark. Covers on cream or white. |
| `gitwork-lockup-paper.png` | Roundel plus wordmark. Covers on ink or purple. |
| `gitwork-wordmark-ink.png` | Wordmark alone, on cream or white. |
| `gitwork-wordmark-paper.png` | Wordmark alone, on ink. |
| `gitwork-wordmark-white.png` | Wordmark alone, on purple or photography. |
| `gitwork-roundel-ink.png` | Circular G mark. Page headers on light pages. |
| `gitwork-roundel-paper.png` | Circular G mark. Page headers on ink pages. |
| `gitwork-mark-ink.png` | "G." with no circle. Favicons, small UI. |
| `gitwork-mark-paper.png` | "G." with no circle, on ink. |
| `gitwork-mark-white.png` | "G." with no circle, on purple. |

**Clear space:** at least the height of the purple dot on every side. More is
better.

**Minimum size:** wordmark 90px wide, roundel 24px. Below that use the plain
mark.

**Sizes in document furniture:** page header mark 28px, cover mark 48px, cover
wordmark 30px tall.

Do not:

- Set "Gitwork." live in a font, in any document, ever. Always place the asset.
- Recolour the purple dot.
- Stretch, rotate, add effects or shadows.
- Put ink versions on dark backgrounds or paper versions on light.

**Provenance:** the wordmark, plain mark and lockups were reconstructed from
Fraunces (opsz 144, wght 700, WONK 1) with a Signal Purple circular full stop,
matched to the approved brand assets. Correct to the eye and safe to use, but
not the official Figma exports. If master artwork exists in the Gitwork 2.0
Figma file, export it and replace these files, keeping the same names.

---

## 3. Page structure

One `<section class="page">` is one printed page. The renderer shoots each one
at a fixed size and does not reflow.

### 3.1 Page variants

```html
<section class="page">             <!-- cream, the default -->
<section class="page page--ink">   <!-- dark navy -->
<section class="page page--warm">  <!-- warm subtle, break pages -->
<section class="page page--white">
<section class="page page--signal"><!-- purple, use sparingly -->
```

### 3.2 Standard furniture

```html
<div class="page-head">
  <img class="mark" src="../assets/logo/gitwork-roundel-ink.png" alt="">
  <div class="doc-ref">REF · CLIENT NAME</div>
</div>

<div class="page-body"> ... </div>

<div class="page-foot"><span>gitwork.co.uk</span><span>2</span></div>
```

On `page--ink` swap the mark to `gitwork-roundel-paper.png`.

### 3.3 Cover

```html
<section class="page page--ink cover">
  <div class="cover-top">
    <img class="mark" src="../assets/logo/gitwork-roundel-paper.png" alt="">
    <img class="wordmark" src="../assets/logo/gitwork-wordmark-paper.png" alt="Gitwork">
  </div>
  <div class="cover-main">
    <div class="eyebrow">Proposal · PROP-2026-000</div>
    <h1>Idea to MVP in <span class="accent">six weeks</span>.</h1>
    <p class="lede">One sentence saying what this is.</p>
  </div>
  <div class="cover-meta">
    <div><div class="k">Prepared for</div><div class="v">[Client]</div></div>
    <div><div class="k">Date</div><div class="v">[Month] 2026</div></div>
  </div>
</section>
```

---

## 4. Components

### 4.1 Type classes

| Class | Use |
|---|---|
| `.eyebrow` | Small mono label above a heading. One or two words. |
| `h1` / `.h1` | Covers only. |
| `h2` / `.h2` | One per content page. |
| `h3` / `.h3` | Sub sections and card titles. |
| `h4` / `.h4` | Inside cards. Inter, not Fraunces. |
| `.lede` | Intro paragraph under a headline. |
| `p` | Body copy. |
| `.small` | 13px. Notes and captions. |
| `.muted` | Grey text. Works on light and dark pages. |
| `.accent` | Purple italic. One phrase per headline, never more. |

### 4.2 Layout classes

| Class | Use |
|---|---|
| `.grid-2` / `.grid-3` | Equal columns. |
| `.stack-s` / `.stack-m` / `.stack-l` | Vertical rhythm. |
| `.rule` | Horizontal divider. |
| `.push` | Pushes a block to the bottom of the page. |
| `.centre` | Centred text. |
| `.w-half` | Max width 50%. |
| `.nowrap` | Prevents wrapping. |

### 4.3 Component markup

```html
<!-- Badge -->
<span class="badge">LAUNCH PAD</span>
<span class="badge badge--signal">MOST POPULAR</span>
<span class="badge badge--tint">Cancel any time</span>
<span class="badge badge--ghost">Optional</span>

<!-- Card. Variants: card--signal, card--ink -->
<div class="card">
  <h4>Title</h4>
  <p class="small muted">Body.</p>
  <div class="price">From £4,995</div>
</div>

<!-- Arrow list, the house bullet -->
<ul class="arrow"><li>Point</li></ul>

<!-- Divided list -->
<ul class="plain"><li>Row</li></ul>

<!-- Step. Playfair numerals only ever appear here -->
<div class="step">
  <div class="numeral">i.</div>
  <div><h3>Diagnose</h3><p class="muted">Copy.</p></div>
</div>

<!-- Stat -->
<div class="stat">
  <div class="figure">6</div>
  <div class="label">Weeks to production</div>
</div>

<!-- Quote -->
<div class="quote">Approved client quote.</div>
<div class="quote-attrib">Name · Role, Company</div>

<!-- Button -->
<a class="button" href="https://gitwork.co.uk/audit">Book a call</a>
<a class="button button--ghost" href="#">Secondary</a>
```

### 4.4 Tables

```html
<table>
  <thead><tr><th>Item</th><th class="num">Amount</th></tr></thead>
  <tbody>
    <tr><td>Line</td><td class="num">£0,000</td></tr>
    <tr class="total"><td>Total, excluding VAT</td><td class="num">£0,000</td></tr>
  </tbody>
</table>
```

`class="num"` right aligns and locks digits to tabular figures so columns line
up. Always use it on money and dates.

### 4.5 Component detail

| Element | Detail |
|---|---|
| Card | White, 1px `--paper-rule` border, 14px radius, 26px / 24px padding. On ink, background `rgba(242,237,228,0.05)`. |
| Badge | Mono 10px, 0.16em tracking, uppercase, 7px / 13px padding, fully rounded. |
| Button | Signal purple, white text, Inter SemiBold 15px, 15px / 26px padding, fully rounded. Ghost variant is transparent with a 1px current colour border. |
| Arrow list | `→` in signal purple, 26px left padding, 11px bottom margin. |
| Plain list | 12px vertical padding, 1px bottom rule. |
| Total row | 16px semibold, 2px top border in ink, no bottom border. |

---

## 5. Density guide

Roughly what fits on one page without overflowing:

| Layout | Capacity |
|---|---|
| Heading, lede and body only | About 450 words |
| Heading plus a table | 8 to 10 rows |
| Heading plus three cards plus a table | 6 rows |
| Four step cards | Fills the page, add nothing else |
| Quote page | Quote, attribution and three stats |

If in doubt, use two pages. White space is part of the brand.

---

## 6. Render pipeline

Do not invent a new method.

- Playwright, Chromium, viewport 1000 x 1414px, `device_scale_factor` 2.48
  (A4 300dpi equivalent).
- Hard wait 2500ms, then poll `document.fonts.ready` before screenshotting.
- Screenshot each `.page` element to PNG, merge with img2pdf at A4, rewrite
  metadata with pypdf.
- **Never use `page.pdf()`.** Chromium's own PDF export breaks the fonts and
  the colour profile.
- Detect overflow with `getBoundingClientRect()`, not `scrollHeight`.
  `scrollHeight` lies when overflow is hidden.
- Run `fc-cache -f` after copying fonts to `~/.fonts/` and verify with
  `fc-list` before rendering.
- The cover counts as page 1 in the viewer, so printed footer numbers must
  match viewer page numbers.

Setup, once per machine:

```bash
pip install playwright img2pdf pypdf pillow --break-system-packages
python3 -m playwright install chromium
mkdir -p ~/.fonts && cp assets/fonts/*.ttf ~/.fonts/ && fc-cache -f
```

Build a document:

```bash
cp templates/proposal.html templates/prop-2026-012-acme.html
# edit the copy
python3 render.py templates/prop-2026-012-acme.html \
  --out "output/Gitwork-Proposal-Acme.pdf" \
  --title "Gitwork Proposal, Acme Ltd"
```

### Troubleshooting

| Symptom | Fix |
|---|---|
| Headings render as Times New Roman | Fonts did not load. Rerun setup. Check `fc-list \| grep -i fraunces`. |
| OVERFLOW WARNING in the console | Content is off the page. Cut it or add a page. Never shrink the type. |
| Logo missing | Template paths are relative. Keep templates inside `templates/`. |
| PDF looks soft or blurry | Someone changed `SCALE`. It must be 2.48. |
| Colours look washed out | Someone changed a hex value in `gitwork.css`. Restore it. |

---

## 7. Non-negotiables

1. One `<section class="page">` is one printed page. If content spills, cut
   copy or add a page. Never shrink the type.
2. The cover counts as page 1. Printed footer numbers must match the viewer.
3. The wordmark is always a placed PNG or SVG. Never retype "Gitwork." in a
   font.
4. Never use `page.pdf()`.
5. Never edit `brand/gitwork.css`. Never write new CSS. Build with the classes
   listed here.
6. One purple accent per page.

---

## 8. Voice, for anything set in this system

Confident, plain spoken, founder to founder. Short sentences. Concrete over
abstract. Speaks the language of the AI tooling world: Cursor, v0, Lovable,
Bolt, Claude Code. UK spelling throughout.

| Rule | Why |
|---|---|
| No em dashes anywhere | House style. Use commas, brackets or full stops. |
| Never write "free". Write "at no charge" | House style. |
| UK spelling | Optimise, organisation, licence. |
| No fabricated metrics or invented quotes | Leave `[verify]` or `[quote]` in place until checked. A placeholder in a draft is fine. A made up number in a client PDF is not. |
| No open ended invitations to amend scope when a firm price is on the page | It reopens what the price closed. |
| Strip every internal note before sending | Search the file for `[` before the final render. |

Taglines:

- From prompt to production.
- Built in the AI era, shipped by humans.
- AI got you to a prototype. We get you to production.
- Fixed scope. Fixed price. Fixed timeline.

**Delivery model line**, for anything a client, prospect or the public sees:

> **Global build capacity, UK quality control.** Every release is reviewed and
> deployed by a UK based senior engineer.

Do not name the studio location. Do not name partners or suppliers. Do not
imply we do not use offshore. Do not claim senior only. The brand pillar is the
UK quality gate.

---

## 9. Full token reference

```css
:root {
  /* Colour */
  --ink: #0C0C18;
  --paper: #F2EDE4;
  --signal: #6B52FF;
  --text: #1A1A1E;
  --muted: #6B6B6B;
  --warm: #EAE5DC;
  --white: #FFFFFF;

  /* Derived, dark backgrounds only */
  --ink-muted: rgba(242, 237, 228, 0.62);
  --ink-rule: rgba(242, 237, 228, 0.16);
  --paper-rule: rgba(12, 12, 24, 0.12);

  /* Type */
  --display: "Fraunces", Georgia, serif;
  --body: "Inter", -apple-system, Helvetica, Arial, sans-serif;
  --mono: "JetBrains Mono", "SF Mono", Menlo, monospace;
  --numeral: "Playfair Display", Georgia, serif;

  /* Page geometry */
  --page-w: 1000px;
  --page-h: 1414px;
  --margin-x: 84px;
  --margin-top: 76px;
  --margin-bottom: 68px;
}
```

The full stylesheet is `brand/gitwork.css`, reproduced in
`gitwork-code-reference.md`. This file describes it. That file is the source.
