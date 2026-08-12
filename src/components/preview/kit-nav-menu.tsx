"use client";

import * as React from "react";
import { Menu } from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { navSections, type KitSite } from "@/lib/kit-sites";

/**
 * The demo site's own mobile nav — a real working menu, because that is what a
 * kit ships with and a dead burger icon would be exactly the kind of faked
 * functionality this demo is supposed to avoid.
 *
 * Hidden at `@xl` and up against the preview column, not the viewport: at phone
 * width the site's inline nav folds into this whether or not the window is wide.
 * The trigger borrows `currentColor` for its border and text so it works on the
 * light and dark kit headers without a variant per kit.
 */
export function KitNavMenu({ site }: { site: KitSite }) {
  const [open, setOpen] = React.useState(false);
  const sections = navSections(site);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        className="grid size-10 place-items-center rounded-sm border-2 border-current text-current transition-opacity duration-150 hover:opacity-70 @4xl:hidden"
        aria-label={`Open the ${site.brand} menu`}
      >
        <Menu className="size-4" aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>{site.brand}</DialogTitle>
          <DialogDescription>
            Jump to a section. Every entry here is a real anchor on this page.
          </DialogDescription>
        </DialogHeader>
        <ul className="mt-6 flex flex-col gap-2">
          {sections.map((section) => (
            <li key={section.id}>
              <DialogClose asChild>
                <a
                  href={`#${section.id}`}
                  className="flex items-center justify-between rounded-2xl border-2 border-ink bg-paper px-5 py-3.5 font-display text-lg transition-colors hover:bg-lime"
                >
                  {section.nav}
                </a>
              </DialogClose>
            </li>
          ))}
          <li>
            <DialogClose asChild>
              <a
                href={site.cta.href}
                className="flex items-center justify-between rounded-2xl border-2 border-ink bg-ink px-5 py-3.5 font-display text-lg text-cream transition-colors hover:bg-ink-soft"
              >
                {site.cta.label}
              </a>
            </DialogClose>
          </li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}
