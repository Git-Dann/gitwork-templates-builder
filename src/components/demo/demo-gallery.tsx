"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Monitor, Smartphone } from "lucide-react";

import { BlockDialog } from "@/components/demo/block-dialog";
import { FigmaButton } from "@/components/demo/figma-button";
import { DeviceFrame, type Device } from "@/components/demo/device-frame";
import { blockComponents } from "@/components/demo/block-components";
import { blocksForKit, type BlockMeta } from "@/components/demo/registry";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { kits, type KitId } from "@/lib/kits";
import { cn } from "@/lib/utils";

const KIT_IDS = kits.map((kit) => kit.id);

function isKitId(value: string | null): value is KitId {
  return value !== null && (KIT_IDS as string[]).includes(value);
}

function BlockPanel({ block, device }: { block: BlockMeta; device: Device }) {
  const Component = blockComponents[block.id];

  return (
    <section className="overflow-hidden rounded-3xl border-2 border-ink bg-paper">
      <header className="flex flex-col gap-3 border-b-2 border-ink px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="font-display text-lg leading-tight sm:text-xl">{block.name}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted">{block.summary}</p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {/* Component name is camelCase, so it opts out of the badge's uppercase. */}
          <Badge
            variant="outline"
            size="sm"
            className="hidden normal-case tracking-normal lg:inline-flex"
          >
            {block.componentName}
          </Badge>
          <FigmaButton target={`${block.name} — ${block.componentName}`} />
          <BlockDialog block={block} />
        </div>
      </header>

      {/*
        content-visibility, not a lazy mount. With 22 blocks the gallery paints an
        enormous amount of off-screen DOM, and doubling the block count cost this
        page nine Lighthouse points. The alternative — mounting each block when it
        scrolls into view — would take the blocks out of the server-rendered HTML,
        so a crawler and anyone without JavaScript would get empty frames. This
        keeps every block in the document and only defers its rendering, and
        contain-intrinsic-size keeps the scrollbar honest while it is skipped.
      */}
      <div className="[contain-intrinsic-size:auto_38rem] [content-visibility:auto]">
        <DeviceFrame device={device} label={block.id}>
          {/* Page is h1, kit tagline h2, block name h3 — so a block that would be
              its page's h1 in a real build renders at h4 here. */}
          <Component headingLevel={4} />
        </DeviceFrame>
      </div>
    </section>
  );
}

export function DemoGallery() {
  const [kit, setKit] = React.useState<KitId>("saas");
  const [device, setDevice] = React.useState<Device>("desktop");

  // Deep links from the homepage arrive as /demo#saas. Read the hash once on
  // mount and keep listening, so back/forward and in-page links both work.
  React.useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (isKitId(hash)) setKit(hash);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, []);

  return (
    <Tabs
      value={kit}
      onValueChange={(value) => {
        if (isKitId(value)) setKit(value);
      }}
    >
      {/* Sticky control bar: with tall blocks you are usually several screens
          away from the top when you want to switch kit or device. */}
      <div className="sticky top-16 z-30 -mx-5 border-b-2 border-ink bg-cream/95 px-5 py-3 backdrop-blur-md md:top-18 md:-mx-8 md:px-8">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-1 overflow-x-auto px-1 pb-1 lg:overflow-visible lg:pb-0">
            <TabsList aria-label="Template kit">
              {kits.map((item) => (
                <TabsTrigger key={item.id} value={item.id}>
                  {item.name}
                  <span className="font-mono text-[0.65rem] opacity-70">
                    {blocksForKit(item.id).length}
                  </span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div
            role="group"
            aria-label="Preview width"
            className="inline-flex w-fit items-center gap-1 rounded-sm border-2 border-ink bg-paper p-1"
          >
            {(
              [
                { value: "desktop", label: "Desktop", Icon: Monitor },
                { value: "mobile", label: "Mobile", Icon: Smartphone },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setDevice(option.value)}
                aria-pressed={device === option.value}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xs px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  device === option.value ? "bg-ink text-cream" : "text-muted hover:text-ink",
                )}
              >
                <option.Icon className="size-4" aria-hidden="true" />
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {kits.map((item) => (
        <TabsContent key={item.id} value={item.id} className="pt-8">
          <div className="rounded-3xl border-2 border-dashed border-ink/20 bg-cream-deep px-5 py-5">
            {/* Stays an h2: the block names below are h3 and the blocks
                themselves render at h4, which is as deep as BlockHeading goes. */}
            <h2 className="font-display text-xl">{item.tagline}</h2>
            <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed text-muted">{item.blurb}</p>
            <p className="mt-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-muted">
              Best for: {item.bestFor}
            </p>
            <Link
              href={`/preview/${item.id}`}
              // violet-deep, not violet: on cream-deep the lighter violet lands at
              // 4.48 against a 4.5 requirement.
              className="group mt-5 inline-flex items-center gap-1.5 font-semibold text-violet-deep underline decoration-2 underline-offset-4 transition-colors hover:text-ink"
            >
              See these blocks as a whole site
              <ArrowUpRight
                className="size-4 transition-[translate] duration-200 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <div className="mt-6 flex flex-col gap-6">
            {blocksForKit(item.id).map((block) => (
              <BlockPanel key={block.id} block={block} device={device} />
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
