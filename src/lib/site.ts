export const site = {
  name: "Gitwork Launch Kit",
  shortName: "Launch Kit",
  agency: "Gitwork",
  tagline: "Client sites, shipped in days.",
  description:
    "Production-ready Next.js starter templates for SaaS, portfolio and marketing sites. Pick a kit, swap the content, deploy. Built and maintained by Gitwork.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://gitwork-launch-kit.vercel.app",
} as const;

export const nav = [
  { href: "/#why", label: "Why Launch Kit" },
  { href: "/#how", label: "How it works" },
  { href: "/demo", label: "Live blocks" },
] as const;
