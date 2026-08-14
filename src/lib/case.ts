import { blocks } from "@/components/demo/registry";
import { kits } from "@/lib/kits";
import { styles } from "@/lib/styles";

/**
 * The commercial case, and the one file to edit before showing it to anyone.
 *
 * Two kinds of number live here and they are not the same kind of thing, so the
 * page labels them differently and so does this file.
 *
 * `ASSUMPTIONS` are Gitwork's — a day rate and a build estimate. They are not
 * facts about the kit, nobody has audited them, and they change per studio and
 * per year. Set them to your real figures. Everything derived from them is
 * arithmetic, and the page says on its face that the inputs are assumptions.
 *
 * `MEASURED` are facts, taken on a stated date by a stated method. They must
 * only ever be edited by re-running the measurement. If you change how the site
 * is built and do not re-measure, the honest move is to change the date to the
 * day you re-ran it — not to leave a stale number wearing a fresh date.
 */

/* ------------------------------------------------------------- assumptions */

export const ASSUMPTIONS = {
  /** Gitwork's blended day rate, in pounds. Set this. */
  dayRate: 650,

  /**
   * Working days for a small brochure/marketing site, designed and built from
   * scratch: discovery, design in Figma, review rounds, build, QA, deploy.
   */
  bespokeDays: 22,

  /**
   * Working days for the same site from a kit: content, brand tokens, the
   * blocks that need bending, QA, deploy. No design phase, because the design
   * decisions are already made and already built.
   */
  kitDays: 6,

  /** Sites of this size Gitwork expects to ship in a year. */
  sitesPerYear: 8,
} as const;

/** Days saved on one build. */
export const daysSaved = ASSUMPTIONS.bespokeDays - ASSUMPTIONS.kitDays;

/** Cost of one build, each way. */
export const bespokeCost = ASSUMPTIONS.bespokeDays * ASSUMPTIONS.dayRate;
export const kitCost = ASSUMPTIONS.kitDays * ASSUMPTIONS.dayRate;
export const savedPerBuild = bespokeCost - kitCost;
export const savedPerYear = savedPerBuild * ASSUMPTIONS.sitesPerYear;

/** How much of the elapsed time the kit removes, as a percentage. */
export const timeCut = Math.round((daysSaved / ASSUMPTIONS.bespokeDays) * 100);

export const money = (value: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(value);

/* ---------------------------------------------------------------- measured */

/**
 * Lighthouse, taken against the production build on the date below.
 *
 * Method: Lighthouse 13, desktop form factor, no throttling, Chromium headless
 * with a software rasteriser. Every route on the site, not a chosen sample —
 * including the homepage, which is the worst of them and is here for that
 * reason.
 */
export const MEASURED = {
  date: "14 August 2026",
  method: "Lighthouse 13, desktop, production build, every route — not a sample.",
  routes: [
    { path: "/", label: "Marketing homepage", perf: 72, a11y: 100, best: 100, seo: 100 },
    { path: "/demo", label: "Blocks and demo sites", perf: 99, a11y: 100, best: 100, seo: 100 },
    { path: "/preview/saas", label: "Northwind — SaaS", perf: 100, a11y: 100, best: 100, seo: 100 },
    {
      path: "/preview/portfolio",
      label: "Ellis Hart — Portfolio",
      perf: 100,
      a11y: 100,
      best: 100,
      seo: 100,
    },
    {
      path: "/preview/marketing",
      label: "Frontier — Marketing",
      perf: 100,
      a11y: 100,
      best: 100,
      seo: 100,
    },
  ],
  /**
   * The homepage is the outlier and the page says why rather than omitting it.
   * A table of straight hundreds with one route quietly missing is the kind of
   * thing a client notices later, and it costs more than the number does.
   */
  caveat:
    "The homepage carries a WebGL hero, which costs about 850ms of main-thread work and roughly 28 Lighthouse points. It is a deliberate trade on one page, it is documented in the repository, and no client site built from a kit carries it — which is why the three demo sites read 100.",
} as const;

/* ------------------------------------------------------------------ counts */

/** Facts about the kit, read from the kit itself so they cannot go stale. */
export const INVENTORY = {
  blocks: blocks.length,
  kits: kits.length,
  styles: styles.length,
  /** Design systems reachable without writing a component: kits × styles. */
  combinations: kits.length * styles.length,
} as const;
