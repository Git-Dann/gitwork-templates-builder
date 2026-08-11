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

export const nav = [
  { href: "/#why", label: "Why Launch Kit" },
  { href: "/#how", label: "How it works" },
  { href: "/demo", label: "Live blocks" },
] as const;
