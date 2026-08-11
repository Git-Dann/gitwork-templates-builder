"use client";

import * as React from "react";
import Link from "next/link";
import { Menu } from "lucide-react";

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
import { AnimatedMark } from "@/components/site/animated-mark";
import { Wordmark } from "@/components/site/wordmark";
import { nav } from "@/lib/site";

/**
 * Always ink-on-top. A solid bar rather than a scroll-reactive translucent one:
 * it needs to sit over both the dark hero and the cream pages below without
 * a colour-flip that would either flash on load or need JS to decide.
 */
export function SiteHeader() {
  const [open, setOpen] = React.useState(false);

  return (
    <header className="on-ink sticky top-0 z-50 border-b border-ink-line bg-ink/95 backdrop-blur-md">
      <div className="shell flex h-16 items-center justify-between gap-4 md:h-18">
        {/* No aria-label: the visible wordmark is the accessible name. An
            aria-label here has to contain the visible text exactly, and the
            non-breaking space in "Launch Kit" made them mismatch. */}
        <Link href="/" className="group rounded-sm">
          <Wordmark mark={<AnimatedMark className="text-cream" />} />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-xs px-4 py-2 text-sm font-medium text-cream/75 transition-colors hover:bg-cream/10 hover:text-cream"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:block">
          <Button asChild variant="lime" size="sm">
            <Link href="/demo">Try the blocks</Link>
          </Button>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild className="md:hidden">
            <Button variant="ghostLight" size="icon" aria-label="Open menu">
              <Menu aria-hidden="true" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Menu</DialogTitle>
              <DialogDescription>Jump to a section, or go straight to the live blocks.</DialogDescription>
            </DialogHeader>
            <ul className="mt-6 flex flex-col gap-2">
              {nav.map((item) => (
                <li key={item.href}>
                  <DialogClose asChild>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between rounded-2xl border-2 border-ink bg-paper px-5 py-3.5 font-display text-lg transition-colors hover:bg-lime"
                    >
                      {item.label}
                    </Link>
                  </DialogClose>
                </li>
              ))}
            </ul>
            <DialogClose asChild>
              <Button asChild variant="primary" size="lg" className="mt-4 w-full">
                <Link href="/demo">Try the blocks</Link>
              </Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
