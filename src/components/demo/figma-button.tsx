"use client";

import * as React from "react";
// lucide dropped its brand icons, and a hand-drawn approximation of someone
// else's logo looks worse than not using it. Frame is from the same icon set as
// everything else on the site, and the label carries the meaning.
import { Frame } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

/**
 * "Add to Figma" — the button, ahead of the export behind it.
 *
 * The export is not built. So the button is real, first-class and where a client
 * would expect it, and what it opens says where the work is up to rather than
 * throwing a spinner or doing nothing. A dead button in front of a client is worse
 * than a roadmap line, and a fake success state would be worse than both.
 *
 * When the export exists, this component is the only thing that changes.
 */
export function FigmaButton({
  /** What is being sent — a block name, or a whole demo site. */
  target,
  variant = "outline",
  size = "sm",
  className,
}: {
  target: string;
  variant?: "outline" | "outlineLight" | "primary" | "lime";
  size?: "sm" | "default";
  className?: string;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className={cn("shrink-0", className)}>
          <Frame aria-hidden="true" />
          Add to Figma
          <span className="sr-only">— {target}</span>
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add to Figma</DialogTitle>
          <DialogDescription>
            Coming soon. The button is here; the export behind it is in build.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 rounded-2xl border-2 border-ink bg-paper p-5">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
            Would export
          </p>
          <p className="mt-2 font-display text-lg leading-snug">{target}</p>
        </div>

        <div className="mt-5 space-y-3 text-[0.9rem] leading-relaxed text-muted">
          <p>
            The intention: one click drops this into a Figma file as real layers — auto-layout
            frames, the type styles and the colour variables from the same tokens the code uses, so
            the file and the build cannot drift apart.
          </p>
          <p>
            Today the handover is the other way round: the tokens and the component list go over,
            and the Figma library is being built from them. Ask us where it has got to.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
