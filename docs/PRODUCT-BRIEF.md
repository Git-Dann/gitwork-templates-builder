# Gitwork Sites — product build brief

**Status:** approved to build, 14 August 2026.
**Branch:** `product/gitwork-sites`. The marketing site stays frozen on
`claude/gitwork-launch-kit-site-fbiibs` and keeps its Vercel project and URL.

This document is the brief *and* the working prompt. It is written to be handed
to a developer or an agent and built from directly, so it states decisions
rather than options, and gives the reasoning for each one — because the reasons
are what let you overrule a decision correctly later.

---

## 1. What we are building

A multi-tenant platform where Gitwork onboards a client, the client edits their
own site's content in the browser, and one click puts it live on a Gitwork
domain — with the option to point their own domain at it later.

Three audiences, and the product is different for each:

| Who | What they do |
| --- | --- |
| **Gitwork super admin** | Creates a client, picks a kit and a style, assembles pages, invites the client, owns structure and brand. |
| **Client user** | Signs in, edits their own words and images, previews, publishes. Cannot move the structure or change the brand. |
| **Visitor** | Sees a fast, accessible site on a real domain and never knows any of this exists. |

The line between super admin and client is the product. A client who can rewrite
their copy stops raising a ticket for every price change; a client who cannot
move the structure, swap the brand or drop a 6MB hero image cannot undo the
performance and accessibility work they are paying for.

**Explicitly out of scope:** a marketing site. The current one is finished and
frozen. This product needs a front door with a sign-in, and nothing else
public-facing.

**Deferred, not cancelled:** the AI content check. See §11 for where it slots in
so nothing built now blocks it.

---

## 2. Decisions already taken

These were settled before the build started. Each one has a reason, and the
reason is the thing to argue with if you want to change it.

### 2.1 Content lives in Postgres and is read at request time

Not committed to git, not baked at build time. An edit is live when it is
published, with no rebuild. This is the decision that makes client editing feel
like a CMS instead of a deploy pipeline, and everything below follows from it.

### 2.2 "Publish" is a state change, not a deployment

This is the important consequence and it is worth stating loudly, because the
original framing was "one-shot deploy to Vercel" and that turns out to be the
wrong shape for what we want.

If content is read from the database at request time, then publishing does not
need to build anything. Publishing flips which version a site serves. It is
instant, it is reversible, and it cannot fail halfway.

That means we do **not** want a Vercel project per client site. One renderer
app serves every client site, keyed on hostname:

```
app.gitwork.xx          the platform: sign-in, editor, admin
*.sites.gitwork.xx      the renderer — every client site, one Vercel project
clientdomain.com        the same renderer, custom domain added via the Vercel API
```

A Vercel project per client would mean a build on every publish (slow, and a new
failure mode a client can hit at 5pm on a Friday), N projects to keep on the
right Next.js version, and a deployment quota to manage. We get nothing for it,
because the content was never in the bundle.

**Provisioning is the one-shot part.** Creating a client site attaches a
subdomain; attaching a custom domain later is one Vercel Domains API call plus a
DNS record the client sets. Neither is a deployment.

**Where per-project deploys do earn their place** is an *eject*: a client leaves,
or wants their site as their own repository on their own account. That is a
feature to sell later, not the default path. §11.

### 2.3 One database, row-level scoping, two roles

Every query is scoped by tenant. Postgres row-level security is enabled as a
second line, not the first — see §5, and take the security section seriously,
because a cross-tenant leak is the one bug that ends this product.

### 2.4 Blocks gain variants; we do not triple the file count

"A footer with 1, 2, 3 or 4 columns" is one footer with a `columns` prop, not
four footers. Same for density, alignment, media on/off, card versus list.

22 blocks with variants beats 66 fixed blocks on every axis that matters: less
code, more combinations, one component to fix when something breaks, and an
editor where choosing a look is a dropdown rather than scrolling a list nobody
reads to the bottom of. The target is depth per block, not length of list.

### 2.5 Two design systems, and they never touch

`docs/BRAND.md` is the Gitwork design system and it governs everything we own:
sign-in, dashboard, editor furniture, admin. Client sites are governed by the
client's own system, which is the whole point of importing one.

Those are two token sets in `globals.css`, kept apart by a prefix:

| Prefix | Whose | Themed? |
| --- | --- | --- |
| `--color-*`, `bg-ink`, `font-display` | The client's | Yes — per tenant |
| `--color-gw-*`, `bg-gw-ink`, `font-gw-body` | Gitwork's | Never |

It reads at the call site, which is the point: `bg-gw-ink` is ours, `bg-ink` is
theirs. If you cannot say which a component is, it is in the wrong folder.
Without this split a client's accent eventually recolours our admin, and that
is a bug that looks like a feature until somebody screenshots it.

Two things from the brand that bind the product and are easy to miss:

- **The logo is always a placed asset.** Never set "Gitwork." in a font, never
  recolour the purple dot, never reconstruct the artwork. The files are not in
  the repo yet, so `<GitworkMark>` renders a visible placeholder rather than an
  approximation — see `public/brand/README.md`. A placeholder gets replaced; a
  good-enough approximation ships.
- **One purple accent per page. Never two.** Asserted in `sign-in.spec.ts`, and
  worth asserting on every screen that gets one.

The parts of `BRAND.md` that do *not* transfer are the document rules: §3 page
structure, §6 render pipeline, and "never write new CSS" in §7. Those describe a
1000×1414 print artefact rendered by screenshot. What transfers is the palette,
the four families and their roles, the web type scale, the component detail, the
logo rules and the voice — including **no em dashes** and UK spelling in
everything a user reads.

### 2.6 Build a thin spine first

One kit, a handful of blocks, auth, editing, publishing, one real site live —
working end to end — before widening the library. The content model is the thing
most likely to be wrong, so it needs to meet reality early.

---

## 3. Repository and branches

Same repo, because the blocks, the design tokens, the container-query layout
rules and the whole test discipline carry straight over and should not be
duplicated.

```
claude/gitwork-launch-kit-site-fbiibs   frozen. Vercel project #1. Do not touch.
product/gitwork-sites                   this build. Vercel project #2.
```

Two Vercel projects on one repo, each with its own production branch. The
marketing URL cannot move as a side effect of product work, which is the whole
point.

**Milestone 0 on this branch** is subtractive: delete `app/(site)/`, the hero
scene, the Lottie pipeline and the marketing components. Keep
`components/blocks/`, `components/ui/`, `lib/kits.ts`, `lib/styles.ts`,
`globals.css`, the Playwright setup and the CI workflow.

---

## 4. Data model

Postgres (Neon or Supabase — either; Neon if we want branching per preview
environment, which is genuinely useful here). Drizzle for the schema and queries:
it is typed, the generated SQL is legible, and migrations are files in the repo.

```
organisations     id, name, slug, created_at
users             id, email, name, created_at
memberships       user_id, organisation_id, role ('super_admin' | 'client')

sites             id, organisation_id, name, slug, kit, style_id,
                  theme jsonb, subdomain, custom_domain,
                  published_version_id, created_at

pages             id, site_id, path, title, meta_description, position
blocks            id, page_id, block_type, variant jsonb, position,
                  content jsonb

versions          id, site_id, snapshot jsonb, created_by, created_at,
                  published_at, label

media             id, site_id, url, alt, width, height, bytes, created_at
```

Notes that are not obvious from the shape:

- **`blocks.content` is jsonb, validated by a Zod schema per block type.** The
  schema is the contract between the editor and the renderer, and it is what
  makes an unknown block type fail loudly instead of rendering nothing.
- **`versions.snapshot` is the whole site**, denormalised. Publishing writes a
  snapshot and points `sites.published_version_id` at it. The renderer reads
  only snapshots — never the live `pages`/`blocks` rows. That gives instant
  publish, instant rollback, and a draft that can be broken without taking the
  live site down.
- **`variant` is jsonb, not an enum column.** Variants differ per block type
  (`{columns: 3}` for a footer, `{density: 'compact'}` for a pricing table) and
  a column per variant would be a migration every time we add one.
- **`custom_domain` is nullable and unique.** Hostname lookup checks it first,
  then falls back to subdomain.

---

## 5. Auth, tenancy and security

**Auth.js v5** with a Postgres adapter, email magic links, optional Google for
Gitwork staff. Chosen over Clerk/WorkOS on cost shape: this product will
accumulate client users steadily and per-seat pricing turns a feature into a
recurring bill. There is no requirement here Auth.js does not meet.

### The rule that matters

> No route handler, server action or page ever calls the database directly.
> Every read and write goes through an accessor in `lib/db/scoped.ts` that takes
> the session and returns only rows the session's tenant may see.

This is not a style preference. It is the single control that prevents the
class of bug that ends the product — and it is testable, which a convention
spread across fifty call sites is not.

```ts
// lib/db/scoped.ts — the only module that imports the raw client.
export async function siteFor(session: Session, siteId: string) {
  const site = await db.query.sites.findFirst({
    where: and(
      eq(sites.id, siteId),
      session.role === "super_admin"
        ? undefined
        : eq(sites.organisationId, session.organisationId),
    ),
  });
  if (!site) throw new NotFound();   // not Forbidden — do not confirm it exists
  return site;
}
```

`NotFound` rather than `Forbidden` is deliberate: a 403 on a resource you do not
own tells an attacker the id was real.

### Layered, in order

1. **Scoped accessors** — the primary control, above.
2. **Postgres RLS** — every tenant table gets a policy on `organisation_id`. A
   second net, in case something bypasses layer 1.
3. **An ESLint rule** banning imports of the raw db client outside
   `lib/db/scoped.ts`. Makes layer 1 enforceable rather than remembered.
4. **Tests** — see §9. Tenant isolation is tested, not assumed.

### Also non-negotiable

- Session cookies `httpOnly`, `secure`, `sameSite: lax`.
- Rate-limit sign-in and magic-link requests.
- The renderer is **read-only** and has no session. It cannot write, so it
  cannot be tricked into writing.
- Uploaded media: validate MIME by content and not by extension, strip EXIF,
  cap dimensions and bytes, serve from a separate origin.
- Client users cannot set `custom_domain`, change `kit`, `style_id` or `theme`,
  or reorder blocks. Enforce server-side; hiding the control is not enforcement.

---

## 6. The block system

This is the largest piece of work and the one everything else waits on.

### 6.1 Blocks must take content as props

Today the blocks hold their copy in module constants. That is right for a
starter kit and wrong for a CMS, and it is the reason the current builder edits
the rendered DOM instead of passing data. Every block needs converting:

```ts
export const featureGridDefinition = {
  id: "saas-feature-grid",
  name: "Feature grid",
  kits: ["saas"],
  content: z.object({
    heading: z.string().max(80),
    blurb: z.string().max(240).optional(),
    features: z.array(z.object({
      title: z.string().max(60),
      body: z.string().max(200),
      icon: iconName,
    })).min(2).max(8),
  }),
  variants: {
    columns: { options: [2, 3, 4], default: 3 },
    density: { options: ["comfortable", "compact"], default: "comfortable" },
  },
  Component: FeatureGridBlock,
} satisfies BlockDefinition;
```

The Zod schema does four jobs at once: it types the component, generates the
editor form, validates on save, and gives the renderer something to fail loudly
against. Write it once, get all four.

**Budget this honestly.** It is roughly a week for the existing 22 and it cannot
be skipped or parallelised away, because the schema shape is what the editor and
the renderer are both built against.

### 6.2 Variants are props, and constrained ones

A variant may only change layout, never content, and every combination must be
valid — no variant may be able to produce a broken block. Container queries
already do the responsive work, so `columns: 4` means "up to 4 where there is
room", not "4 always".

The tests must cover every variant of every block for contrast and overflow.
That is a big matrix, which is exactly why it is generated from the definitions
rather than written by hand.

### 6.3 Growing the library

Target roughly 60 useful blocks, reached mostly through variants rather than new
files. Prioritise by what an actual client build needs and cannot currently do:
long-form content, team/people, pricing comparison, logo wall, contact and map,
gallery/lightbox, timeline, stats, legal/policy pages.

---

## 7. The editor

Most of `/builder` carries over, with one significant simplification: once
blocks take content props, the DOM-walking text-override machinery
(`text-runs.ts`, the MutationObserver, structural-path keying) can be **deleted**.
It exists solely to work around blocks that could not take content. Deleting it
removes the most delicate code in the project.

What carries over: the canvas, the block library rail, the inspector, drag and
reorder, the style presets, the device-width preview, the app-frame preview.

What is new:
- **A content form per block**, generated from the Zod schema.
- **Role-aware editing.** A client sees content fields only. Structure, brand
  and block add/remove are super-admin controls, enforced server-side.
- **Autosave with conflict handling.** Two people in one site is a normal
  Tuesday; last-write-wins silently losing an edit is not acceptable.
- **Draft/published state**, visible at all times, with a preview of the draft
  on a signed URL so a client can show a colleague before publishing.

---

## 8. Hosting, domains and performance

### Rendering

The renderer resolves hostname → site → published snapshot → renders blocks. It
is a separate Next.js app in the same repo (`apps/renderer`), so a bug in the
editor cannot take down a client's live site.

### Caching — the part that decides whether this is fast

Reading from Postgres per request will not hold 100/100. Cache the resolved
snapshot per hostname, tagged by site id, and revalidate that tag on publish:

```ts
const getSite = unstable_cache(
  (host: string) => resolvePublishedSite(host),
  ["site-by-host"],
  { tags: [`site:${host}`] },
);
// on publish: revalidateTag(`site:${host}`)
```

The database is then hit once per publish rather than once per visitor, and
publishing stays instant. This is the design that makes §2.1 and the performance
budget compatible; without it they are in conflict.

### Domains

- Wildcard DNS `*.sites.gitwork.xx` → the renderer project.
- Custom domain: add via the Vercel Domains API, show the client the exact DNS
  records, poll for verification, show real status. Do not show a green tick
  until Vercel says the domain is verified and the certificate is issued.

### Budgets, carried over from the current site because they were met

- Lighthouse: performance ≥ 95, accessibility 100, best practices 100, SEO 100
  on every rendered client site. No WebGL in a client kit.
- No horizontal overflow and no layout-viewport widening at 360px.
- Reduced-motion honoured by every animation.

---

## 9. Testing and CI

The existing discipline carries over — Playwright, `@axe-core/playwright`,
typecheck, warning-free build, lint on every push — plus what the new
architecture demands:

1. **Tenant isolation.** A client user's session must not be able to read or
   write another organisation's site, by any route, action or id. Written as
   attempts that must fail, not as assertions that a filter was applied.
2. **Role enforcement.** A client user cannot change structure, brand or
   domain — asserted against the server, with the UI bypassed.
3. **Every block, every variant** — axe and overflow, generated from the block
   definitions so a new variant cannot be added without being covered.
4. **Publish and rollback.** Publishing serves the new snapshot; rollback serves
   the previous one; an unpublished draft never appears on the live host.
5. **Content validation.** Rejected content produces a usable error and never a
   half-saved page.
6. **Migrations run forward on a copy of production data** in CI.

---

## 10. Milestones

Each one ends with something demoable. Estimates are working days for one
developer, and they are estimates.

| # | Milestone | Ends when | Est. |
| --- | --- | --- | --- |
| 0 | Strip and restructure | Marketing routes gone, monorepo split, CI green | 2 |
| 1 | Blocks take content props | 6–8 blocks converted, schemas written, tests green | 5 |
| 2 | Database and auth | Schema, scoped accessors, RLS, sign-in, roles, isolation tests | 5 |
| 3 | The editor, on real data | Super admin assembles a page and saves it to Postgres | 6 |
| 4 | Renderer and publish | A site live on `x.sites.gitwork.xx`, publish and rollback working | 5 |
| 5 | **Thin spine complete** | **One real client site, end to end** | — |
| 6 | Client role and invites | A client signs in, edits copy, publishes; cannot touch structure | 4 |
| 7 | Custom domains | Client attaches their own domain, verified, certificate issued | 3 |
| 8 | Media | Upload, alt text, resizing, a library per site | 4 |
| 9 | Convert remaining blocks | All 22 on content props | 4 |
| 10 | Variants and library growth | ~60 effective blocks, matrix tests green | 8 |

Roughly 46 working days to the full first release, with something worth showing
at the end of milestone 5 — about three weeks in.

---

## 11. Deferred, with the hooks left in

**AI content check.** Runs against a draft before publish: reading level, tone
against a brief, alt text that describes rather than names, headings in order,
claims that need a source. It fits as a check on the draft snapshot, so nothing
in the publish pipeline needs to change to add it later. Leave the seam:
publishing goes through one function.

**Eject to a client's own repository.** The current builder's static export is
the proof this is possible. Sell it as independence, build it when someone asks.

**Analytics, forms, e-commerce.** Not now. Forms will be asked for first;
resist until the spine is solid.

---

## 12. Risks

| Risk | Why it matters | What we do |
| --- | --- | --- |
| Cross-tenant data leak | Ends the product | §5 — four layers, one of them tests |
| Content-props refactor overruns | Everything waits on it | Do 6–8 blocks first, prove the shape, then batch |
| Runtime DB reads make sites slow | Undoes the main selling point | Tagged cache from day one, not as an optimisation later |
| Client breaks their own site | Support cost, and their trust | Constrain variants; validate on save; rollback in one click |
| Two editors, one site | Silent data loss | Autosave with conflict detection in milestone 3, not bolted on |
| Scope creep from a live client | The usual | Milestone 5 is the demo. Nothing new before it |

---

## 13. House rules

Carried from the current build, because they are why it is good:

- **Nothing pretends to work.** A control that is not wired up says so when
  pressed. No fake success states, no spinners over nothing.
- **Every animation has a reason**, and reduced motion is honoured everywhere.
- **Blocks use container queries**, never viewport breakpoints. Platform chrome
  may use breakpoints.
- **Accessibility is a build gate**, not a phase. Axe on every push.
- **Comments explain why, not what** — particularly where something looks odd
  because a simpler version was tried and failed.
- **Report honestly.** If a milestone is late or a number regressed, it is said
  plainly, with the output.
