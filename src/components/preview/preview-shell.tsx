"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Monitor, Smartphone } from "lucide-react";

import type { Device } from "@/components/demo/device-frame";
import { FigmaButton } from "@/components/demo/figma-button";
import { ImportDesignButton, StylePicker } from "@/components/preview/style-picker";
import { kitSiteList, type KitSite } from "@/lib/kit-sites";
import { styleById, type StyleId } from "@/lib/styles";
import { cn } from "@/lib/utils";

/**
 * The Gitwork-owned frame around a demo site.
 *
 * Two jobs, both about honesty. It says out loud that what follows is a demo of a
 * fictional client rather than a real company's site — the whole point is that
 * the page below is convincing, which is exactly why it needs labelling. And it
 * carries the width control, so the same page can be read at desktop and phone
 * widths without leaving it.
 *
 * The width control narrows the column rather than scaling a screenshot: every
 * block in the kit is laid out with container queries, and the wrapper here is
 * the container they measure against. So switching to phone width genuinely
 * reflows the site — grids collapse, the site's own nav folds into its menu —
 * which is the claim the kit is making and therefore the thing worth proving.
 *
 * It also carries the style switcher. A style is custom properties on the site
 * wrapper, which is why three sites times four styles is twelve looks and no extra
 * components: the blocks were written against tokens from the first commit. The bar
 * itself deliberately keeps Gitwork's colours — restyling the chrome along with the
 * site would make it unclear which of the two you were looking at.
 */
export function PreviewShell({ site, children }: { site: KitSite; children: React.ReactNode }) {
  const [device, setDevice] = React.useState<Device>("desktop");
  const [styleId, setStyleId] = React.useState<StyleId>("house");
  const mobile = device === "mobile";
  const style = styleById(styleId);

  return (
    // At phone width the ground goes dark, so the narrowed column reads as a
    // device standing on a surface rather than a page that has lost its margins.
    <div
      className={cn("transition-colors duration-500", mobile ? "bg-ink-soft" : "bg-cream-deep")}
      // The demo site's own header sticks below this bar. Passing the height down
      // as a variable rather than hardcoding `top-12` over there means the two
      // cannot drift apart when a row is added — which is exactly what happened
      // when the style row went in.
      style={{ "--preview-bar": "5.75rem" } as React.CSSProperties}
    >
      {/* Scrolls away: orientation is needed once, at the top. */}
      <div className="on-ink bg-ink px-5 py-3 text-cream md:px-8">
        <p className="mx-auto max-w-5xl text-[0.8rem] leading-relaxed text-cream/65">
          <span className="font-semibold text-cream">{site.note}</span> {site.brand} is an invented
          client — the brand, the copy and the numbers are all made up. The components are the real
          ones.
        </p>
      </div>

      <div className="sticky top-0 z-50 border-y-2 border-ink bg-ink text-cream">
        {/* Same measure and gutter as the demo site's header and footer below, so
            the two bars read as one aligned column rather than two grids. */}
        <div className="px-5 md:px-8">
          <div className="mx-auto flex h-12 max-w-5xl items-center gap-2 md:gap-4">
            <Link
              href="/demo"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xs px-1.5 py-1 text-sm font-medium text-cream/70 transition-colors hover:text-lime"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Blocks</span>
              <span className="sr-only sm:hidden">Back to the blocks</span>
            </Link>

            <span className="h-5 w-px shrink-0 bg-ink-line" aria-hidden="true" />

            <nav aria-label="Demo site" className="-mx-1 min-w-0 flex-1 overflow-x-auto px-1">
              <ul className="flex items-center gap-1">
                {kitSiteList.map((item) => {
                  const current = item.kit === site.kit;
                  return (
                    <li key={item.kit}>
                      <Link
                        href={`/preview/${item.kit}`}
                        aria-current={current ? "page" : undefined}
                        className={cn(
                          "block rounded-xs px-2.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors",
                          current
                            ? "bg-lime text-ink"
                            : "text-cream/65 hover:bg-cream/10 hover:text-cream",
                        )}
                      >
                        {item.brand}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <FigmaButton
              target={`${site.brand} — the whole ${site.kind.toLowerCase()}`}
              variant="outlineLight"
              className="hidden md:inline-flex"
            />

            {/* Viewport breakpoint, not a container query: this is Gitwork's
                chrome, not part of the demo site. Hidden on a real phone, where
                the page is already phone width and the control would only take
                space from the site switcher. */}
            <div
              role="group"
              aria-label="Preview width"
              className="hidden shrink-0 items-center gap-0.5 rounded-sm border border-ink-line p-0.5 sm:flex"
            >
              {(
                [
                  { value: "desktop", label: "Desktop width", Icon: Monitor },
                  { value: "mobile", label: "Phone width", Icon: Smartphone },
                ] as const
              ).map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setDevice(option.value)}
                  aria-pressed={device === option.value}
                  aria-label={option.label}
                  className={cn(
                    "grid size-8 place-items-center rounded-xs transition-colors",
                    device === option.value
                      ? "bg-cream text-ink"
                      : "text-cream/60 hover:bg-cream/10 hover:text-cream",
                  )}
                >
                  <option.Icon className="size-4" aria-hidden="true" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Second row: which design system. A separate question from which site,
            so it gets its own line rather than crowding into the first. */}
        <div className="border-t border-ink-line px-5 md:px-8">
          <div className="mx-auto flex h-11 max-w-5xl items-center gap-2 md:gap-4">
            <span className="hidden shrink-0 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55 sm:inline">
              Style
            </span>
            {/* The picker takes the slack and scrolls if it has to, exactly as the
                site switcher above it does. Letting the button take the slack
                instead pushed it into the right gutter at 375. */}
            <div className="-mx-1 min-w-0 flex-1 overflow-x-auto px-1">
              <StylePicker value={styleId} onChange={setStyleId} />
            </div>
            {/* The style's fonts and description used to sit on the right here, but
                they were truncated at every width below xl and each chip carries the
                same text in its title. The row is quieter without them. */}
            <ImportDesignButton />
          </div>
        </div>
      </div>

      {/*
        The container-query root for the whole demo site. Both the kit's blocks
        and the header and footer written for it measure against this element, so
        narrowing it reflows the site rather than shrinking it.
      */}
      <div
        className={cn(
          "@container mx-auto transition-[max-width] duration-500 ease-out motion-reduce:transition-none",
          mobile ? "max-w-[390px] border-x-2 border-ink" : "max-w-none",
        )}
        // The style lands here: fourteen colours, two faces, a radius scale and
        // the heading tracking, scoped to the demo site and nothing else.
        style={style.vars as React.CSSProperties}
        data-preview-site=""
      >
        {children}
      </div>
    </div>
  );
}
