"use client";

import * as React from "react";
import { Check, Clipboard, FileCode2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { BlockMeta } from "@/components/demo/registry";

/**
 * "View block" panel.
 *
 * The copy button copies a real import statement for a file that really exists
 * at that path — it is not a stub that looks like it does something. It does not
 * offer to copy the component's source, because the source is not shipped to the
 * browser and pretending otherwise would be the exact kind of fake affordance
 * worth avoiding.
 */
export function BlockDialog({ block }: { block: BlockMeta }) {
  const importLine = `import { ${block.componentName} } from "@/${block.path
    .replace(/^src\//, "")
    .replace(/\.tsx$/, "")}";`;

  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copy() {
    try {
      await navigator.clipboard.writeText(importLine);
      setCopied(true);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard can be blocked by permissions policy. Say nothing rather than
      // claiming success — the code is on screen and selectable either way.
      setCopied(false);
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <FileCode2 aria-hidden="true" />
          View block
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-xl">
        <DialogHeader>
          <Badge variant="lime" size="sm" className="w-fit">
            {block.kit}
          </Badge>
          <DialogTitle>{block.name}</DialogTitle>
          <DialogDescription>{block.summary}</DialogDescription>
        </DialogHeader>

        <div className="mt-6">
          <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            Import
          </h3>
          <div className="mt-2.5 flex items-start gap-2">
            {/* Focusable because it scrolls sideways on narrow screens. */}
            <code
              tabIndex={0}
              className="min-w-0 flex-1 overflow-x-auto rounded-xl border-2 border-ink bg-ink px-3.5 py-3 font-mono text-[0.72rem] leading-relaxed text-cream"
            >
              {importLine}
            </code>
            <Button
              variant={copied ? "lime" : "outline"}
              size="icon"
              onClick={copy}
              aria-label={copied ? "Import copied" : "Copy import statement"}
            >
              {copied ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
            </Button>
          </div>
          <p aria-live="polite" className="mt-2 min-h-4 text-xs font-semibold text-violet">
            {copied ? "Copied to your clipboard." : ""}
          </p>
        </div>

        <div className="mt-5">
          <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            Source file
          </h3>
          <p className="mt-2 font-mono text-[0.75rem] break-all text-ink/80">{block.path}</p>
        </div>

        <div className="mt-5">
          <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
            What works here
          </h3>
          <ul className="mt-2.5 flex flex-col gap-2">
            {block.interactions.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed">
                <Check className="mt-0.5 size-4 shrink-0 text-violet" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {block.caveat ? (
          <div className="mt-5 rounded-2xl border-2 border-dashed border-ink/20 bg-cream-deep p-4">
            <h3 className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-muted">
              What it doesn’t do
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">{block.caveat}</p>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
