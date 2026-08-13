"use client";

import * as React from "react";
import { Check, ChevronDown, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { styleById, styles, type Style, type StyleId } from "@/lib/styles";
import { cn } from "@/lib/utils";

function Swatch({ style, className }: { style: Style; className?: string }) {
  return (
    <span className={cn("flex shrink-0 overflow-hidden rounded-xs", className)} aria-hidden="true">
      {style.swatch.map((colour) => (
        <span key={colour} className="size-2.5" style={{ background: colour }} />
      ))}
    </span>
  );
}

/**
 * Swap the design system under a demo site.
 *
 * A dropdown rather than a row of chips: four styles and an import affordance is
 * more than the preview bar has room for, and a second bar for it made the top of
 * the page mostly chrome. The trigger carries the current style's swatch, so the
 * control still says what it is set to without being opened.
 *
 * Import design lives in the same menu. It belongs to the same decision — which
 * design system is this in — and giving it its own button was what pushed the row
 * over in the first place.
 */
export function StyleMenu({
  value,
  onChange,
}: {
  value: StyleId;
  onChange: (id: StyleId) => void;
}) {
  const [importing, setImporting] = React.useState(false);
  const current = styleById(value);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outlineLight" size="sm" aria-label={`Design style: ${current.name}`}>
            <Swatch style={current} />
            <span className="hidden sm:inline">{current.name}</span>
            <ChevronDown className="size-3.5 opacity-60" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="min-w-64">
          <DropdownMenuLabel>Design style</DropdownMenuLabel>
          <DropdownMenuRadioGroup value={value} onValueChange={(next) => onChange(next as StyleId)}>
            {styles.map((style) => (
              <DropdownMenuRadioItem key={style.id} value={style.id}>
                <Swatch style={style} />
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{style.name}</span>
                  <span className="block font-mono text-[0.6rem] uppercase tracking-[0.1em] opacity-60">
                    {style.fonts}
                  </span>
                </span>
                {style.id === value && <Check className="size-4 shrink-0" aria-hidden="true" />}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem onSelect={() => setImporting(true)}>
            <Upload className="size-4 shrink-0 opacity-70" aria-hidden="true" />
            <span className="flex-1">Import design…</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ImportDesignDialog open={importing} onOpenChange={setImporting} />
    </>
  );
}

/**
 * "Import design" — the panel, ahead of the importer.
 *
 * Same rule as Add to Figma: the import is not built, so what this opens says
 * where the work is up to and what it will take. It does not open a file picker it
 * cannot honour, and it does not pretend to parse anything.
 *
 * Controlled from outside because it is opened by a menu item, and a menu closes
 * itself on select — a trigger nested inside one would be unmounted mid-click.
 */
export function ImportDesignDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Import a design system</DialogTitle>
          <DialogDescription>
            Coming soon. The four styles in the menu are hand-built; taking one from a file is the
            next piece of work.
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
            the menu, applied across every block on the page.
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
