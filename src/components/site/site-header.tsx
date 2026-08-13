"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AnimatedMark } from "@/components/site/animated-mark";
import { Wordmark } from "@/components/site/wordmark";
import { kitSiteList } from "@/lib/kit-sites";
import { kitById } from "@/lib/kits";
import { nav } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * The three demo sites, one click from anywhere.
 *
 * A menu rather than a link, because there are three of them and the section of
 * cards is a stop on the way rather than the destination. "All three side by
 * side" is still in it — the cards say what each kit is for, which a list of
 * three brand names cannot.
 */
function DemoSitesMenu({ label, href }: { label: string; href: string }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex items-center gap-1.5 rounded-xs px-4 py-2 text-sm font-medium text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream data-[state=open]:bg-cream/10 data-[state=open]:text-cream"
        >
          {label}
          <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="min-w-64">
        <DropdownMenuLabel>Whole sites, not screenshots</DropdownMenuLabel>
        {kitSiteList.map((site) => (
          <DropdownMenuItem key={site.kit} asChild>
            <Link href={`/preview/${site.kit}`}>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{site.brand}</span>
                <span className="block font-mono text-[0.6rem] uppercase tracking-[0.1em] opacity-60">
                  {kitById(site.kit).name} kit
                </span>
              </span>
            </Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={href}>All three, side by side</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * Always ink-on-top. A solid bar rather than a scroll-reactive translucent one:
 * it needs to sit over both the dark hero and the cream pages below without
 * a colour-flip that would either flash on load or need JS to decide.
 *
 * The inline row appears at lg, not md. Four entries plus the wordmark and the
 * call to action do not fit in 768px without squeezing the labels, and the sheet
 * below is a better tablet experience than a cramped row.
 */
export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname();

  return (
    <header className="on-ink sticky top-0 z-50 border-b border-ink-line bg-ink/95 backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between gap-4 md:h-18">
        {/* No aria-label: the visible wordmark is the accessible name. An
            aria-label here has to contain the visible text exactly, and the
            non-breaking space in "Launch Kit" made them mismatch. */}
        <Link href="/" className="group rounded-sm">
          <Wordmark mark={<AnimatedMark className="text-cream" />} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) =>
            "menu" in item ? (
              <DemoSitesMenu key={item.href} label={item.label} href={item.href} />
            ) : (
              <Link
                key={item.href}
                href={item.href}
                aria-current={pathname === item.href ? "page" : undefined}
                className={cn(
                  "rounded-xs px-4 py-2 text-sm font-medium transition-colors",
                  pathname === item.href
                    ? "bg-cream/10 text-cream"
                    : "text-cream/75 hover:bg-cream/10 hover:text-cream",
                )}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden lg:block">
          <Button asChild variant="lime" size="sm">
            <Link href="/demo#blocks">Try the blocks</Link>
          </Button>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild className="lg:hidden">
            <Button variant="ghostLight" size="icon" aria-label="Open menu">
              <Menu aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Menu</DialogTitle>
              <DialogDescription>
                Jump to a section, or open one of the demo sites.
              </DialogDescription>
            </DialogHeader>
            <ul className="mt-6 flex flex-col gap-2">
              {nav.map((item) => (
                <li key={item.href}>
                  <DialogClose asChild>
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex items-center justify-between rounded-2xl border-2 border-ink bg-paper px-5 py-3.5 font-display text-lg transition-colors hover:bg-lime"
                    >
                      {item.label}
                    </Link>
                  </DialogClose>

                  {/* No nested menu on a touch target: the three sites are listed
                      out. There are three of them, and a client opening this on a
                      phone is usually looking for exactly one. */}
                  {"menu" in item && (
                    <ul className="mt-2 flex flex-col gap-1.5 pl-4">
                      {kitSiteList.map((site) => (
                        <li key={site.kit}>
                          <DialogClose asChild>
                            <Link
                              href={`/preview/${site.kit}`}
                              className="flex items-center justify-between gap-3 rounded-xl border-2 border-ink/15 px-4 py-2.5 text-sm font-semibold transition-colors hover:border-ink hover:bg-lime"
                            >
                              {site.brand}
                              <span className="font-mono text-[0.6rem] uppercase tracking-[0.1em] text-muted">
                                {kitById(site.kit).name}
                              </span>
                            </Link>
                          </DialogClose>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <DialogClose asChild>
              <Button asChild variant="primary" size="lg" className="mt-4 w-full">
                <Link href="/demo#blocks">Try the blocks</Link>
              </Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
