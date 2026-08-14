/**
 * Canonical origin, used for metadataBase, Open Graph URLs, robots.txt and the
 * sitemap.
 *
 * Resolution order matters: a hardcoded default silently published the wrong
 * domain once already (the sitemap advertised a project name that was never
 * deployed). `VERCEL_PROJECT_PRODUCTION_URL` is injected by Vercel on every
 * build, so the correct origin is picked up automatically whatever the project
 * ends up being called; set NEXT_PUBLIC_SITE_URL only to override it with a
 * custom domain.
 */
function resolveSiteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  return "http://localhost:3000";
}

export const site = {
  name: "Gitwork Launch Kit",
  shortName: "Launch Kit",
  agency: "Gitwork",
  tagline: "Client sites, shipped in days.",
  description:
    "Production-ready Next.js starter templates for SaaS, portfolio and marketing sites. Pick a kit, swap the content, deploy. Built and maintained by Gitwork.",
  url: resolveSiteUrl(),
} as const;

/**
 * The main navigation.
 *
 * Every entry points at something that moves when you click it, which sounds
 * obvious and was not true: "Live blocks" pointed at `/demo`, and `/demo` is
 * where anyone reading about blocks already is — so on the one page where it was
 * most likely to be clicked it was a link to the current URL, and clicking it did
 * nothing at all. Both `/demo` entries now carry the section they mean.
 *
 * `menu` marks the entry the header expands into the three demo sites. The href
 * is still the section those cards live in, so the entry works as a plain link
 * everywhere the menu is not rendered.
 */
export const nav = [
  { href: "/#how", label: "How it works" },
  { href: "/demo#sites", label: "Demo sites", menu: "demo-sites" },
  { href: "/demo#blocks", label: "Live blocks" },
  { href: "/builder", label: "Builder" },
  { href: "/case", label: "The case" },
] as const;
