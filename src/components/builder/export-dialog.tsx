"use client";

import * as React from "react";
import { Check, Copy, Download, Hammer } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { download, nextPage, staticHtml, themeCss } from "@/lib/builder/codegen";
import type { Doc } from "@/lib/builder/types";
import { cn } from "@/lib/utils";

/**
 * Build.
 *
 * The static page is the real output: the canvas markup with the site's compiled
 * CSS inlined, which opens and works with no build step. The Next.js page is the
 * code for a repository, and it says in its own header that text edits come out as
 * data rather than props, because the kit's blocks do not take content props yet.
 */
type Tab = "html" | "page" | "css";

export function ExportDialog({
  doc,
  canvas,
}: {
  doc: Doc;
  canvas: React.RefObject<HTMLElement | null>;
}) {
  const [open, setOpen] = React.useState(false);
  const [tab, setTab] = React.useState<Tab>("html");
  const [html, setHtml] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  // Built when the dialog opens rather than on every keystroke: it inlines the
  // whole stylesheet, so it is not free.
  React.useEffect(() => {
    if (!open || !canvas.current) return;
    let live = true;
    staticHtml(doc, canvas.current).then((result) => {
      if (live) setHtml(result);
    });
    return () => {
      live = false;
    };
  }, [open, doc, canvas]);

  const contents =
    tab === "html" ? (html ?? "Building…") : tab === "page" ? nextPage(doc) : themeCss(doc);

  const filename = tab === "html" ? "page.html" : tab === "page" ? "page.tsx" : "theme.css";
  const mime = tab === "html" ? "text/html" : tab === "css" ? "text/css" : "text/plain";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contents);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setHtml(null);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="lime" size="sm">
          <Hammer aria-hidden="true" />
          Build
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Build “{doc.name}”</DialogTitle>
          <DialogDescription>
            {doc.blocks.length} blocks. The static page is a finished artefact; the Next.js page is
            the code for a repository.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-5 flex flex-wrap gap-1 rounded-sm border-2 border-ink bg-paper p-1">
          {(
            [
              ["html", "Static page"],
              ["page", "Next.js page"],
              ["css", "Theme CSS"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setTab(value)}
              aria-pressed={tab === value}
              className={cn(
                "rounded-xs px-3.5 py-1.5 text-sm font-semibold transition-colors",
                tab === value ? "bg-ink text-cream" : "text-muted hover:text-ink",
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "page" && (
          <p className="mt-4 rounded-sm border-2 border-dashed border-ink/25 bg-cream-deep px-4 py-3 text-sm leading-relaxed text-muted">
            The blocks hold their copy in module constants, so your text edits cannot be passed as
            props yet — they are listed at the bottom of the file as data instead of being silently
            dropped. The static page has them applied.
          </p>
        )}

        <pre
          role="region"
          aria-label={`${filename} contents, scrollable`}
          tabIndex={0}
          className="mt-4 max-h-72 overflow-auto rounded-sm border-2 border-ink bg-ink p-4 font-mono text-[0.7rem] leading-relaxed text-cream"
        >
          {contents.length > 20000
            ? `${contents.slice(0, 20000)}\n\n… truncated for display — the download and copy are complete.`
            : contents}
        </pre>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <Button variant="primary" type="button" onClick={copy}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            {copied ? "Copied" : `Copy ${filename}`}
          </Button>
          <Button
            variant="outline"
            type="button"
            onClick={() => download(filename, contents, mime)}
          >
            <Download aria-hidden="true" />
            Download
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
