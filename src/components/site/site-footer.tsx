import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import { Wordmark } from "@/components/site/wordmark";
import { site } from "@/lib/site";

const columns = [
  {
    heading: "Demo sites",
    links: [
      { label: "SaaS", href: "/preview/saas" },
      { label: "Portfolio", href: "/preview/portfolio" },
      { label: "Marketing", href: "/preview/marketing" },
    ],
  },
  {
    heading: "Site",
    links: [
      { label: "Why Launch Kit", href: "/#why" },
      { label: "How it works", href: "/#how" },
      { label: "Live blocks", href: "/demo#blocks" },
      { label: "Builder (beta)", href: "/builder" },
      { label: "The case for it", href: "/case" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="on-ink grain border-t-2 border-ink bg-ink text-cream">
      <div className="shell grid gap-12 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:py-18">
        <div className="max-w-sm">
          <Wordmark />
          <p className="mt-5 text-[0.95rem] leading-relaxed text-cream/70">
            A small set of Next.js starters that Gitwork uses to get client sites live in days
            instead of months. Same foundations every time, so nothing gets rebuilt twice.
          </p>
        </div>

        {columns.map((column) => (
          <nav key={column.heading} aria-label={column.heading}>
            <h2 className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-cream/50">
              {column.heading}
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group inline-flex items-center gap-1.5 text-[0.95rem] text-cream/80 transition-colors hover:text-lime"
                  >
                    {link.label}
                    <ArrowUpRight
                      className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      <div className="border-t border-ink-line">
        <div className="shell flex flex-col gap-3 py-6 text-sm text-cream/55 sm:flex-row sm:items-center sm:justify-between">
          {/* No year. On a statically generated page it is baked at build time,
              so it silently goes stale on 1 January until something triggers a
              rebuild — and it earns the page nothing. */}
          <p>© {site.agency}. An internal product, shared publicly.</p>
          <p className="font-mono text-[0.75rem] tracking-wide">
            Next.js 15 · TypeScript · Tailwind · deployed on Vercel
          </p>
        </div>
      </div>
    </footer>
  );
}
