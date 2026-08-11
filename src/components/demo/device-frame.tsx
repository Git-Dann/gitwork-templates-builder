"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export type Device = "desktop" | "mobile";

/**
 * Wraps a block in a browser or phone shell.
 *
 * The frame constrains width, and the blocks inside are written with container
 * queries — so narrowing the frame genuinely reflows them rather than scaling a
 * picture down. The width change is transitioned so it reads as the same content
 * reflowing, which is the whole point of the control.
 *
 * In phone mode the block is given a fixed viewport-like height and scrolls
 * inside the frame, because a real block at 390px wide is several thousand
 * pixels tall and would swamp the gallery.
 */
export function DeviceFrame({
  device,
  label,
  children,
}: {
  device: Device;
  /** Used in the fake URL bar so each frame is identifiable. */
  label: string;
  children: React.ReactNode;
}) {
  const isMobile = device === "mobile";

  return (
    <div className="flex justify-center bg-cream-deep p-3 md:p-6">
      <div
        className={cn(
          // min-w-0 matters: as a flex item this defaults to min-width:auto, so
          // a wide child (the comparison table's min-width) would push the frame
          // past the viewport and make the whole page scroll sideways.
          "w-full min-w-0 overflow-hidden border-2 border-ink bg-paper",
          "transition-[max-width,border-radius] duration-500 ease-out motion-reduce:transition-none",
          isMobile ? "max-w-[390px] rounded-[2rem]" : "max-w-none rounded-2xl",
        )}
      >
        {isMobile ? (
          // Phone chrome: status bar with a notch cut-out.
          <div className="flex items-center justify-between border-b-2 border-ink bg-ink px-5 py-2 text-cream">
            <span className="font-mono text-[0.6rem] tracking-wide">9:41</span>
            <span className="h-4 w-16 rounded-full bg-cream/15" aria-hidden="true" />
            <span className="flex items-center gap-1" aria-hidden="true">
              <span className="h-2.5 w-4 rounded-sm border border-cream/60" />
              <span className="size-1 rounded-full bg-cream/60" />
            </span>
          </div>
        ) : (
          // Browser chrome: traffic lights and a URL pill.
          <div className="flex items-center gap-3 border-b-2 border-ink bg-cream px-4 py-2.5">
            <span className="flex gap-1.5" aria-hidden="true">
              <span className="size-2.5 rounded-full border border-ink/50 bg-coral" />
              <span className="size-2.5 rounded-full border border-ink/50 bg-lime" />
              <span className="size-2.5 rounded-full border border-ink/50 bg-sky" />
            </span>
            <span className="flex-1 truncate rounded-full border border-ink/15 bg-paper px-3 py-1 font-mono text-[0.65rem] text-muted">
              launchkit.gitwork.co.uk/blocks/{label}
            </span>
          </div>
        )}

        {/* The container-query root. Blocks measure themselves against this.
            In phone mode it also becomes a scroll container, so it takes a focus
            stop — otherwise a keyboard user cannot reach the rest of a block
            that has no focusable element of its own. */}
        <div
          className={cn(
            "@container",
            isMobile && "h-[34rem] overflow-y-auto overscroll-contain",
          )}
          {...(isMobile
            ? { role: "region", tabIndex: 0, "aria-label": `${label} preview, scrollable` }
            : {})}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
