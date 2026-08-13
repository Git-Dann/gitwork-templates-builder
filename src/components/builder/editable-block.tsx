"use client";

import * as React from "react";

import { blockComponents } from "@/components/demo/block-components";
import { applyOverrides, readRun, type TextRun } from "@/components/builder/text-runs";

/**
 * One block on the canvas: the real component, with the document's text applied.
 *
 * Three things are going on here.
 *
 * The overrides are applied to the DOM after render rather than passed as props,
 * for the reason set out in text-runs.ts. A MutationObserver re-applies them
 * whenever the block mutates its own DOM — which happens on mount (these blocks
 * arrive by dynamic import) and whenever an interactive block changes state — so
 * an edited price survives flipping to annual billing.
 *
 * In edit mode the block's own controls are inert. That is deliberate: a builder
 * where clicking a tab inside a block reshuffles the thing you were about to type
 * into is unusable, and it keeps the structural keys stable while you work.
 * Preview mode hands interactivity back.
 *
 * Typing happens on blur, never on input. Committing per keystroke would re-render
 * this component mid-word and take the caret with it.
 */
export function EditableBlock({
  instance,
  editing,
  onRuns,
  onCommit,
  onSelectRun,
  selectedRun,
}: {
  instance: { id: string; block: string; text: Record<string, string> };
  editing: boolean;
  onRuns: (runs: TextRun[]) => void;
  onCommit: (key: string, value: string) => void;
  onSelectRun: (key: string | null) => void;
  selectedRun: string | null;
}) {
  const host = React.useRef<HTMLDivElement>(null);
  const Component = blockComponents[instance.block];

  // Keep the newest values in refs: the MutationObserver below is set up once and
  // must not close over a stale document.
  const overrides = React.useRef(instance.text);
  overrides.current = instance.text;
  const report = React.useRef(onRuns);
  report.current = onRuns;

  const sync = React.useCallback(() => {
    const node = host.current;
    if (!node) return;
    // Never rewrite text while someone is typing into it. The observer below fires
    // on characterData, so without this guard every keystroke was immediately
    // reverted to the stored value — the field looked broken and dropped letters.
    // Nothing is lost by waiting: the commit on blur re-runs this.
    if (node.querySelector("[contenteditable='true']")) return;
    report.current(applyOverrides(node, overrides.current));
  }, []);

  React.useEffect(() => {
    sync();
  }, [sync, instance.text]);

  React.useEffect(() => {
    const node = host.current;
    if (!node) return;

    let queued = false;
    const observer = new MutationObserver(() => {
      // Re-applying inside the callback would fire the observer again. Defer to a
      // microtask-ish frame and coalesce, so a block that rewrites a dozen nodes
      // costs one pass.
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        sync();
      });
    });
    observer.observe(node, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [sync]);

  // Click a run to select it; double-click to type into it.
  const onPointerDown = (event: React.PointerEvent) => {
    if (!editing) return;
    const element = (event.target as HTMLElement).closest<HTMLElement>("[data-builder-run]");
    onSelectRun(element?.dataset.builderRun ?? null);
  };

  const onDoubleClick = (event: React.MouseEvent) => {
    if (!editing) return;
    const element = (event.target as HTMLElement).closest<HTMLElement>("[data-builder-run]");
    if (!element) return;
    element.contentEditable = "true";
    element.focus();
    document.getSelection()?.selectAllChildren(element);
  };

  const onBlurCapture = (event: React.FocusEvent) => {
    const element = (event.target as HTMLElement).closest<HTMLElement>("[contenteditable='true']");
    if (!element) return;
    element.contentEditable = "false";
    const run = readRun(element);
    if (run) onCommit(run.key, run.value);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    const element = (event.target as HTMLElement).closest<HTMLElement>("[contenteditable='true']");
    if (!element) return;
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      element.blur();
    }
    if (event.key === "Escape") {
      event.preventDefault();
      // Put the stored value back rather than keeping the half-typed one.
      const run = element.dataset.builderRun;
      if (run) element.textContent = overrides.current[run] ?? element.textContent;
      element.contentEditable = "false";
      element.blur();
    }
  };

  return (
    <div
      ref={host}
      data-builder-host=""
      data-block-id={instance.id}
      data-selected-run={selectedRun ?? undefined}
      onPointerDown={onPointerDown}
      onDoubleClick={onDoubleClick}
      onBlurCapture={onBlurCapture}
      onKeyDown={onKeyDown}
      className={
        editing
          ? // The block's own controls are inert while editing — except the run
            // being typed into, which needs to receive events.
            "builder-editing [&_a]:pointer-events-none [&_button]:pointer-events-none [&_input]:pointer-events-none [&_label]:pointer-events-none [&_textarea]:pointer-events-none [&_[contenteditable='true']]:pointer-events-auto"
          : undefined
      }
    >
      {Component ? (
        <Component />
      ) : (
        <p className="bg-cream-deep p-8 text-center font-mono text-sm text-muted">
          No component registered for “{instance.block}”.
        </p>
      )}
    </div>
  );
}
