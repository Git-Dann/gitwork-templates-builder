"use client";

import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { kitSiteList, type KitSite } from "@/lib/kit-sites";
import { kitById } from "@/lib/kits";

/**
 * The three demo sites, as a menu.
 *
 * Only used below md, where the inline row of three names does not fit beside the
 * style menu and was being clipped mid-word inside its own scroll container. A row
 * that scrolls sideways on a phone reads as broken rather than as scrollable, which
 * is exactly how it was reported.
 *
 * Items are links, not buttons: these are three routes, and they should middle-click
 * and open-in-new-tab like anything else.
 */
export function SiteMenu({ current }: { current: KitSite }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outlineLight"
          size="sm"
          className="w-full justify-between"
          aria-label={`Demo site: ${current.brand}`}
        >
          <span className="truncate">{current.brand}</span>
          <ChevronDown className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="min-w-60">
        <DropdownMenuLabel>Demo site</DropdownMenuLabel>
        {kitSiteList.map((item) => {
          const active = item.kit === current.kit;
          return (
            <DropdownMenuItem key={item.kit} asChild>
              <Link href={`/preview/${item.kit}`} aria-current={active ? "page" : undefined}>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{item.brand}</span>
                  <span className="block font-mono text-[0.6rem] uppercase tracking-[0.1em] opacity-60">
                    {kitById(item.kit).name} kit
                  </span>
                </span>
                {active && <Check className="size-4 shrink-0" aria-hidden="true" />}
              </Link>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
