"use client";

import * as React from "react";
import { Bookmark, ChevronLeft, Home, MoreVertical, Search, User } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * A device chassis with app chrome around it, for answering "what would this look
 * like as an app".
 *
 * It is a preview and nothing more. The status bar, the nav bar and the tab bar are
 * drawn, not functional — so they are `aria-hidden` spans rather than buttons, and
 * the caption underneath says so. A row of tappable-looking tabs that do nothing is
 * exactly the kind of thing this project has spent its whole life refusing to ship;
 * making them unfocusable is the difference between a mock-up and a lie.
 *
 * The chrome is themed from the document, so it reads as the client's app rather
 * than as a generic wrapper. The theme variables are set by the caller on an
 * ancestor of this component for that reason.
 *
 * The screen is height-capped so the whole device always fits on screen and the
 * content scrolls inside it — which is what a device preview is for. The content
 * wrapper is the container-query root, so at 390px the blocks reflow exactly as
 * they would on a phone.
 */
const DEVICES = {
  phone: {
    width: 390,
    height: "min(844px, calc(100dvh - 11rem))",
    bezel: "border-[11px]",
    outer: "rounded-[2.9rem]",
    screen: "rounded-[2.1rem]",
    island: true,
  },
  tablet: {
    width: 768,
    height: "min(1024px, calc(100dvh - 11rem))",
    bezel: "border-[14px]",
    outer: "rounded-[2.2rem]",
    screen: "rounded-[1.1rem]",
    island: false,
  },
} as const;

export type AppDevice = keyof typeof DEVICES;

const TABS = [
  { Icon: Home, label: "Home", active: true },
  { Icon: Search, label: "Search", active: false },
  { Icon: Bookmark, label: "Saved", active: false },
  { Icon: User, label: "Account", active: false },
];

export function AppShell({
  name,
  device,
  children,
}: {
  name: string;
  device: AppDevice;
  children: React.ReactNode;
}) {
  const spec = DEVICES[device];

  return (
    <div className="mx-auto w-full" style={{ maxWidth: spec.width + 40 }}>
      <div
        className={cn(
          "relative mx-auto border-ink bg-ink shadow-[0_28px_60px_-20px_rgba(0,0,0,0.6)]",
          spec.bezel,
          spec.outer,
        )}
        style={{ width: spec.width + (device === "phone" ? 22 : 28) }}
      >
        {/* Side buttons. Pure decoration, and hidden from assistive technology. */}
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-24 h-14 w-[3px] rounded-l-sm bg-ink-soft"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-44 h-9 w-[3px] rounded-l-sm bg-ink-soft"
        />
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-32 h-20 w-[3px] rounded-r-sm bg-ink-soft"
        />

        <div
          className={cn("relative flex flex-col overflow-hidden bg-cream", spec.screen)}
          style={{ height: spec.height }}
        >
          {/* Status bar */}
          <div
            aria-hidden="true"
            className="relative z-20 flex shrink-0 items-center justify-between bg-cream px-6 pb-1 pt-3 text-ink"
          >
            <span className="font-mono text-[0.68rem] font-semibold tracking-tight">9:41</span>
            {spec.island && (
              <span className="absolute left-1/2 top-2 h-6 w-24 -translate-x-1/2 rounded-full bg-ink" />
            )}
            <span className="flex items-center gap-1.5">
              <span className="flex items-end gap-[2px]">
                {[4, 6, 8, 10].map((height) => (
                  <span key={height} className="w-[3px] rounded-sm bg-ink" style={{ height }} />
                ))}
              </span>
              <span className="ml-1 h-[10px] w-[18px] rounded-[3px] border border-ink px-[2px] py-[2px]">
                <span className="block h-full w-2/3 rounded-[1px] bg-ink" />
              </span>
            </span>
          </div>

          {/* App bar. The name is the document's, so it is their app. */}
          <div
            aria-hidden="true"
            className="z-10 flex shrink-0 items-center gap-3 border-b border-ink/10 bg-cream px-4 pb-3 pt-2 text-ink"
          >
            <ChevronLeft className="size-5 shrink-0 opacity-40" />
            <span className="min-w-0 flex-1 truncate text-center font-display text-[0.95rem] font-bold">
              {name}
            </span>
            <MoreVertical className="size-5 shrink-0 opacity-40" />
          </div>

          {/* The design itself. Container-query root, so the blocks reflow to the
              device width rather than being scaled down. */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>

          {/* Tab bar */}
          <div
            aria-hidden="true"
            className="z-10 flex shrink-0 items-stretch justify-around border-t border-ink/10 bg-cream px-2 pb-5 pt-2 text-ink"
          >
            {TABS.map((tab) => (
              <span
                key={tab.label}
                className={cn(
                  "flex flex-1 flex-col items-center gap-1",
                  tab.active ? "text-violet" : "text-ink/35",
                )}
              >
                <tab.Icon className="size-5" />
                <span className="font-mono text-[0.58rem] uppercase tracking-[0.08em]">
                  {tab.label}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <p className="mx-auto mt-4 max-w-sm text-center text-xs leading-relaxed text-cream/55">
        The device and the app chrome are a mock-up — the status bar, the title bar and the tabs are
        drawn, not wired up. Everything between them is your real page, reflowed to {spec.width}px.
      </p>
    </div>
  );
}
