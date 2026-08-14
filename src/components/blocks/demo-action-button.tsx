"use client";

import * as React from "react";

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
 * A call to action on a demo site that cannot do the thing it says.
 *
 * Some CTAs in these blocks have nowhere real to go — no demo sells a conference
 * ticket or plays a product tour that was never filmed. Those buttons used to be
 * inert on the argument that a dead button is more honest than a link to nowhere,
 * which is true as far as it goes. It stops going far the moment someone clicks
 * one in front of a client: nothing happens, and "nothing happens" reads as
 * broken, not as scrupulous.
 *
 * So it does the third thing, which is what `FigmaButton` already does elsewhere
 * on this site: it says what it is. The click is answered, the answer is the
 * truth, and the visitor learns the site is a demo from the control rather than
 * from a banner they scrolled past.
 *
 * Only for actions that have no honest destination. A CTA that *can* go
 * somewhere real on the page — "See the line-up" where there is an agenda —
 * should be a link to it instead.
 */
export function DemoActionButton({
  children,
  /** What the real thing would do, in a sentence. */
  wouldDo,
  variant = "primary",
  size = "lg",
  className,
  icon,
}: {
  children: React.ReactNode;
  wouldDo: string;
  variant?: "primary" | "outline" | "outlineLight" | "lime";
  size?: "sm" | "default" | "lg";
  className?: string;
  icon?: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={variant} size={size} className={cn(className)} type="button">
          {icon}
          {children}
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>This one is a demo</DialogTitle>
          <DialogDescription>
            The button is real. What sits behind it belongs to the client, not to us.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 rounded-2xl border-2 border-ink bg-paper p-5">
          <p className="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
            On a real build
          </p>
          <p className="mt-2 text-[0.95rem] leading-relaxed">{wouldDo}</p>
        </div>

        <p className="mt-5 text-[0.9rem] leading-relaxed text-muted">
          Everything else on this page is live — the tabs, the filters, the accordion, the form
          validation. Only the things that would need the client&rsquo;s own accounts are stubbed,
          and each of them says so when you press it.
        </p>
      </DialogContent>
    </Dialog>
  );
}
