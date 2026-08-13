"use client";

import * as React from "react";
import { Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { styles, type StyleId } from "@/lib/styles";
import { cn } from "@/lib/utils";

/**
 * Swap the design system under a demo site.
 *
 * Each option is a set of custom properties applied to the site wrapper, so the
 * whole page — header, blocks, footer — restyles at once with nothing rebuilt.
 * The chip shows the three colours that decide the character of each one, because
 * a name alone does not tell you what you are about to get.
 */
export function StylePicker({
  value,
  onChange,
}: {
  value: StyleId;
  onChange: (id: StyleId) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Design style"
      // w-fit so the group hugs its chips: it sits in a flex-1 scroll wrapper, and
      // without it the border stretches into a long empty box on a wide screen.
      className="flex w-fit shrink-0 items-center gap-0.5 rounded-sm border border-ink-line p-0.5"
    >
      {styles.map((style) => {
        const active = style.id === value;
        return (
          <button
            key={style.id}
            type="button"
            onClick={() => onChange(style.id)}
            aria-pressed={active}
            title={`${style.name} — ${style.fonts}`}
            className={cn(
              "flex items-center gap-1.5 rounded-xs px-2 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors",
              active ? "bg-cream text-ink" : "text-cream/65 hover:bg-cream/10 hover:text-cream",
            )}
          >
            <span className="flex shrink-0 overflow-hidden rounded-xs" aria-hidden="true">
              {style.swatch.map((colour) => (
                <span key={colour} className="size-2.5" style={{ background: colour }} />
              ))}
            </span>
            <span className="hidden lg:inline">{style.name}</span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * "Import design" — the button, ahead of the importer.
 *
 * Same rule as Add to Figma: the import is not built, so the button is real and
 * what it opens says where the work is up to and what it will take. It does not
 * open a file picker it cannot honour, and it does not pretend to parse anything.
 */
export function ImportDesignButton({ className }: { className?: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outlineLight" size="sm" className={cn("shrink-0", className)}>
          <Upload aria-hidden="true" />
          Import design
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Import a design system</DialogTitle>
          <DialogDescription>
            Coming soon. The four styles above are hand-built; taking one from a file is the next
            piece of work.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 rounded-2xl border-2 border-dashed border-ink/25 bg-cream-deep px-5 py-7 text-center">
          <Upload className="mx-auto size-6 text-muted" aria-hidden="true" />
          <p className="mt-3 font-display text-lg leading-snug">
            Drop a tokens file, a brand PDF or a Figma library
          </p>
          <p className="mt-1.5 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
            not accepting files yet
          </p>
        </div>

        <div className="mt-5 space-y-3 text-[0.9rem] leading-relaxed text-muted">
          <p>
            The intention: hand over whatever the brand already has — a W3C tokens JSON, a Figma
            variables export, or a set of brand guidelines — and get back a style like the ones in
            the switcher, applied across every block on the page.
          </p>
          <p>
            The mechanism is already here and is the reason this is a small job rather than a large
            one: a style in this kit is a set of custom properties, so importing one means producing
            fourteen colours, two font choices and a radius. It is a parser, not a rebuild.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
