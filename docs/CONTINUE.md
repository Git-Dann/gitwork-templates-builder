# Continue the build

A working prompt for a fresh session. It assumes no memory of the sessions
before it, so it states the things that are expensive to rediscover and cheap to
write down.

---

## Orientation

Repo: `Git-Dann/gitwork-templates-builder`.
**Work on `product/gitwork-sites`. Never touch `claude/gitwork-launch-kit-site-fbiibs`** —
that is the frozen marketing site, it is the URL the MD reviews, and it has its
own Vercel project.

Read these first, in this order. They are short and they are the decisions:

| File | What it settles |
| --- | --- |
| `docs/PRODUCT-BRIEF.md` | The whole product, the architecture, the milestones |
| `docs/BRAND.md` | Gitwork's design system. Fixed values. Not ours to adjust |
| `docs/BRAND-USAGE.md` | Two measured contrast constraints in that palette |
| `src/lib/blocks/types.ts` | The block contract. The comments are the spec |

## Getting it running

```bash
npm ci
npm run build            # must stay at zero warnings
npx next start -p 3000
```

In a sandboxed container the server needs detaching or the shell takes it with
it, and a stale one holds the port:

```bash
pkill -f "next[-]server"; sleep 2
(setsid npx next start -p 3000 > "$SCRATCH/next.log" 2>&1 < /dev/null &); sleep 12
curl -s -o /dev/null -w "%{http_code}\n" --noproxy 127.0.0.1 http://127.0.0.1:3000/blocks
```

Three things about those three lines, each of which costs a confusing minute:

- **Bracket the pattern.** `pkill -f next-server` matches the shell running the
  command, because that string is in its own command line, so the shell kills
  itself and the whole step dies with status 144 before starting anything.
  `next[-]server` matches the server and not the pattern.
- **`/tmp` is not writable.** Redirect the log somewhere in the session's
  scratchpad, or the server starts with nowhere to report why it did not.
- **The working directory persists between shell calls.** A `cd e2e` earlier in
  the session is still in effect, and `next start` from there fails with "Could
  not find a production build in the '.next' directory" while pointing at
  nothing that is actually wrong. Use absolute paths.

Tests run against a server you started, with the preinstalled browser:

```bash
cd e2e && npm ci
BASE_URL=http://127.0.0.1:3000 \
PW_CHROMIUM_PATH=/opt/pw-browsers/chromium-1194/chrome-linux/chrome \
npx playwright test
```

`npm run build` rewrites `tsconfig.json`'s `jsx` field as a side effect. Revert
it before committing so the diff is only your work.

---

## Milestone 1 is done

**All 23 block definitions take content props, and all 23 are registered.** The
count is 23 rather than the 22 in `components/demo/registry.ts` because the site
footer is chrome with no gallery card, not a block anyone drops into a page.

At the last full run: **153 passed, 29 skipped, 0 failed**, with `npm run build`
at zero warnings and `tsc --noEmit` and `npm run lint` clean. The 29 skips are
the suite's own viewport and motion guards, unchanged from before this work.

Milestone 2 is the next thing — see the end of this file. What follows is kept
because it is how a block gets added or reworked, not just how they were
converted.

### The loop, per block

1. Read the block. Separate its copy into three kinds:
   - **content** — the client's words and pictures. A Zod schema, with `min`/`max`
     on every string. This is what reaches the database.
   - **variant** — layout only. A closed option list with a default. Never
     content.
   - **embedding** — heading level, and anything the *page* decides. Not stored
     on the block.
2. Write the schema, the `variants` object, and `defaults` that parse against it.
3. Rename the component to the bare noun (`FeatureGrid`, not `FeatureGridBlock`).
4. Export `defineBlock({...})` as `<name>Block` in camelCase.
5. Export `export const <Name>Block = withDefaults(<name>Block);` under the name
   the old component had, so the workbench keeps working.
6. Add it to `src/lib/blocks/registry.ts`. That is what puts it under test.
7. `npx tsc --noEmit`, `npm run lint`, `npm run build`, then the block spec:
   `npx playwright test blocks.spec.ts`.
8. Commit. One commit per block, or one per small batch.

### What the conversions settled

Three decisions came up repeatedly and are now precedent rather than open
questions:

**A CTA's destination is content, not an embedding prop.** The hero and sign-off
blocks took `primaryHref`/`secondaryHref` from the page. That was the wrong owner:
the page is ours and the signup is the client's. They are `ctaSchema` fields now —
and `ctaSchema` will not accept a CTA that has neither a destination nor an
explanation of what it would do, which is the honesty rule made unbypassable. One
with an href renders as a link; one without renders as a control that says so when
pressed. `CtaButton` picks.

**Copy that looks structural is still copy.** Filter labels, form placeholders,
validation messages, the sr-only word behind a tick, the nouns in a count line.
A block that can be re-worded everywhere except its controls ends up half
translated. Where a sentence has a number in the middle of it, the field is a
template carrying a named placeholder — `"billed {total} yearly"`, `"Showing
{shown} of {total} projects"` — and a refinement checks the placeholder is still
there, because a template that has lost one prints a line with no number in it
rather than failing.

**An illustration is not content.** The spotlight's bar chart, the hero's deploy
panel, the project thumbnails' gradients. Nobody authors those in a form, so the
block names one from a closed set and keeps the drawing in the component — the
arrangement icons already have. The copy *beside* an illustration is content, and
that is the half a client wants.

**Validate shape, not just type.** Two bugs the type system cannot see: a table
row with the wrong number of cells (drop a column and every row shifts one place,
which reads as an answer), and an item whose category is not one of the declared
ones (reachable under "All" and by no filter, which reads as a broken filter). Both
are `.refine` now. If a block has two lists that have to correspond, say so in the
schema.

---

## Rules that are not style preferences

Each of these was learned by getting it wrong.

**Two token sets, and they never touch.** `--color-*` is the *client's* theme and
is what the blocks are written against. `--color-gw-*` is *Gitwork's* and is
never themed. It reads at the call site: `bg-gw-ink` is ours, `bg-ink` is
theirs. If you cannot say which a component is, it is in the wrong folder. A
client's accent recolouring our admin is a bug that looks like a feature until
somebody screenshots it.

**Columns are a maximum, not a promise.** `columns: 4` means four *where there is
room*. Blocks use container queries (`@xl:`, `@3xl:`), never viewport
breakpoints, so a narrow frame still collapses to one. This is the property that
makes it safe to hand variants to someone who is not a designer, and there is a
test asserting it.

**Interpolated Tailwind classes compile to nothing.** `@xl:grid-cols-${n}` ships
no CSS, because Tailwind scans source text and never sees the assembled string.
Use a static lookup map. Every converted block has one.

**Closed enums, never class strings, in content.** Content that can name a class
can name any class, and you will have handed a client a CSS API by accident. Same
reason icons are an enum and a lookup map rather than a dynamic import.

**A block definition cannot live in a `"use client"` file.** The registry reads
`content`, `variants` and `defaults` off the definition *on the server*, and a
client module's exports arrive there as reference proxies whose properties cannot
be read. Leaving `"use client"` at the top and adding `defineBlock` below it
type-checks, lints, compiles, and then fails prerendering `/blocks` with
`TypeError: Cannot convert undefined or null to object` — naming neither the
block nor the boundary. So an interactive block is two files: the definition and
the server-rendered copy in `<name>-block.tsx`, and the interactive part as a
client island beside it taking plain data props. `faq-block.tsx` plus
`faq-accordion.tsx` is the worked example. The block ships less as a result,
because the headings and the copy stay on the server.

**Ids in a client island come from `useId`.** The harness renders every block
once per variant combination, so a hardcoded `faq-panel-0` that was fine on a
page with one instance becomes four `aria-controls` attributes pointing at the
same id.

**Contrast is measured, never eyeballed.** 4.25 and 4.5 look identical. Two
pairings in the brand palette already fail and cannot be fixed by changing a hex
— see `docs/BRAND-USAGE.md`. If you introduce a colour pairing, compute the ratio
before shipping it.

**Nothing pretends to work.** A control that is not wired up says so when
pressed — see `sign-in-form.tsx` and `demo-action-button.tsx` for the pattern. No
fake success states, no spinners over nothing, no "check your inbox" for a link
that will never arrive.

**The logo is a placed asset, never type.** Never set "Gitwork." in a font, never
recolour the purple dot, never reconstruct the artwork. `GitworkMark` renders a
deliberate placeholder until the files land in `public/brand/`. Leave it ugly.

**In anything a user reads:** no em dashes, UK spelling, and never the word
"free" — write "at no charge". `docs/BRAND.md` §8.

**Comments explain why, not what** — especially where something looks odd because
a simpler version was tried and failed. Those comments are the reason this
codebase is maintainable; match their density.

**Report honestly.** If a milestone is late, a number regressed or a test is
skipped, say so plainly with the output. Never claim a count you have not run.

---

## Done means

- `npm run build` at **zero** warnings
- `npx tsc --noEmit` clean
- `npm run lint` clean
- the full Playwright suite green, and the count stated
- committed and pushed to `product/gitwork-sites`

## After milestone 1

Milestone 2 is database and auth. `docs/PRODUCT-BRIEF.md` §4 has the schema and
§5 has the security model.

With every block now carrying a Zod schema, the editor's form can be generated
from `blockDefinitions` rather than hand-written per block — that is the payoff
the indirection was for, and it is worth checking before anyone starts writing
twenty-three forms.

Read §5 before writing a single query. One rule carries it: nothing touches the
database except scoped accessors that take the session, and tenant isolation is
tested by *attempting* cross-tenant access and requiring it to fail. A
cross-tenant leak is the single bug that ends this product, and it is far cheaper
to design in than to retrofit.
