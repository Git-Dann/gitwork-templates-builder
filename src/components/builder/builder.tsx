"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Eye,
  Link2,
  Monitor,
  MousePointer2,
  Redo2,
  Smartphone,
  Tablet,
  TabletSmartphone,
  Undo2,
} from "lucide-react";

import { AppShell, type AppDevice } from "@/components/builder/app-shell";
import { EditableBlock } from "@/components/builder/editable-block";
import { ExportDialog } from "@/components/builder/export-dialog";
import { Inspector } from "@/components/builder/inspector";
import { Library } from "@/components/builder/library";
import type { TextRun } from "@/components/builder/text-runs";
import { blockById } from "@/components/demo/registry";
import { Button } from "@/components/ui/button";
import { presets } from "@/lib/builder/presets";
import { encodeDoc, useBuilder } from "@/lib/builder/store";
import { themeVars } from "@/lib/builder/types";
import { cn } from "@/lib/utils";

const WIDTHS = [
  { id: "phone", label: "Phone", width: 390, Icon: Smartphone },
  { id: "tablet", label: "Tablet", width: 820, Icon: Tablet },
  { id: "full", label: "Full width", width: 0, Icon: Monitor },
] as const;

type WidthId = (typeof WIDTHS)[number]["id"];

/**
 * edit — rails, selection, typing.
 * preview — the page on its own, interactive, as a visitor would meet it.
 * app — the same page inside a device chassis with mock app chrome, to answer
 *   "what would this look like as an app". A preview and nothing more.
 */
type View = "edit" | "preview" | "app";

/**
 * What the canvas sits inside: a plain column at a width, or a device.
 *
 * Split out so the canvas element itself — the container-query root, and the
 * element the export reads — is identical in every view. That is what guarantees a
 * device frame can never end up in a built page.
 */
function Frame({
  view,
  device,
  width,
  name,
  children,
}: {
  view: View;
  device: AppDevice;
  width: number;
  name: string;
  children: React.ReactNode;
}) {
  if (view === "app") {
    return (
      <AppShell name={name} device={device}>
        {children}
      </AppShell>
    );
  }

  return (
    <div
      className="mx-auto transition-[max-width] duration-300 ease-out"
      style={width ? { maxWidth: width } : undefined}
    >
      {children}
    </div>
  );
}

/**
 * The builder.
 *
 * Three columns and a canvas in the middle. The canvas is the real components at
 * the real width, with the document's theme applied as CSS custom properties on the
 * wrapper — which is why changing a colour recolours 22 blocks at once and costs
 * nothing: the blocks were already written against tokens.
 *
 * The width control narrows the canvas rather than scaling it, and the canvas is a
 * container-query root, so the blocks reflow exactly as they would on a device.
 */
export function Builder() {
  const { doc, dispatch, canUndo, canRedo } = useBuilder();
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [selectedRun, setSelectedRun] = React.useState<string | null>(null);
  const [runs, setRuns] = React.useState<Record<string, TextRun[]>>({});
  const [width, setWidth] = React.useState<WidthId>("full");
  // One mode rather than two booleans: "editing while in the app frame" is not a
  // state worth having, and a union cannot represent it by accident.
  const [view, setView] = React.useState<View>("edit");
  const [shared, setShared] = React.useState(false);
  const canvas = React.useRef<HTMLDivElement>(null);

  const editing = view === "edit";
  const active = WIDTHS.find((option) => option.id === width)!;
  // In the app frame the width control picks the device, so "full width" has
  // nothing to mean.
  const widthOptions = view === "app" ? WIDTHS.filter((option) => option.width) : WIDTHS;
  const appDevice: AppDevice = width === "tablet" ? "tablet" : "phone";
  const selected = doc.blocks.find((block) => block.id === selectedId) ?? null;

  // Keep selection valid when blocks come and go.
  React.useEffect(() => {
    if (selectedId && !doc.blocks.some((block) => block.id === selectedId)) {
      setSelectedId(null);
      setSelectedRun(null);
    }
  }, [doc.blocks, selectedId]);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.isContentEditable ||
        ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName ?? "");
      if (typing) return;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") {
        event.preventDefault();
        dispatch({ type: event.shiftKey ? "redo" : "undo" });
      }
      if (event.key === "Escape") {
        setSelectedRun(null);
        setSelectedId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [dispatch]);

  const share = async () => {
    const url = `${window.location.origin}${window.location.pathname}#d=${encodeDoc(doc)}`;
    window.history.replaceState(null, "", `#d=${encodeDoc(doc)}`);
    try {
      await navigator.clipboard.writeText(url);
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch {
      setShared(false);
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-ink text-cream">
      {/* Top bar */}
      <header className="flex shrink-0 flex-wrap items-center gap-2 border-b-2 border-ink-line px-3 py-2 md:gap-3">
        <Link
          href="/demo"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xs px-1.5 py-1 text-sm font-medium text-cream/65 transition-colors hover:text-lime"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">Kit</span>
        </Link>

        <span className="h-5 w-px shrink-0 bg-ink-line" aria-hidden="true" />

        {/* The name field needs room to be worth having; below sm the toolbar's
            controls matter more, so it gives up its space rather than collapsing to
            a two-character sliver. */}
        <label className="hidden min-w-0 flex-1 sm:block">
          <span className="sr-only">Page name</span>
          <input
            value={doc.name}
            onChange={(event) => dispatch({ type: "rename", name: event.target.value })}
            className="w-full min-w-0 rounded-xs bg-transparent px-1.5 py-1 font-display text-lg font-bold text-cream"
          />
        </label>
        <span className="flex-1 sm:hidden" aria-hidden="true" />

        {/* Undo, redo and the canvas width are editing tools, and below md there
            is no editing — the rails are hidden and the notice below says so. They
            were wrapping the toolbar onto three rows on a phone for no use. */}
        <div className="hidden shrink-0 items-center gap-0.5 rounded-sm border border-ink-line p-0.5 md:flex">
          <button
            type="button"
            onClick={() => dispatch({ type: "undo" })}
            disabled={!canUndo}
            aria-label="Undo"
            className="grid size-8 place-items-center rounded-xs text-cream/65 transition-colors hover:bg-cream/10 hover:text-cream disabled:opacity-25"
          >
            <Undo2 className="size-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: "redo" })}
            disabled={!canRedo}
            aria-label="Redo"
            className="grid size-8 place-items-center rounded-xs text-cream/65 transition-colors hover:bg-cream/10 hover:text-cream disabled:opacity-25"
          >
            <Redo2 className="size-4" aria-hidden="true" />
          </button>
        </div>

        <div
          role="group"
          aria-label={view === "app" ? "Device" : "Canvas width"}
          className="hidden shrink-0 items-center gap-0.5 rounded-sm border border-ink-line p-0.5 md:flex"
        >
          {widthOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => setWidth(option.id)}
              aria-pressed={width === option.id}
              aria-label={option.label}
              className={cn(
                "grid size-8 place-items-center rounded-xs transition-colors",
                width === option.id
                  ? "bg-cream text-ink"
                  : "text-cream/60 hover:bg-cream/10 hover:text-cream",
              )}
            >
              <option.Icon className="size-4" aria-hidden="true" />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setView(view === "preview" ? "edit" : "preview")}
          aria-pressed={view === "preview"}
          aria-label="Preview"
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-sm border-2 px-3 py-1.5 text-sm font-semibold transition-colors",
            view === "preview"
              ? "border-lime bg-lime text-ink"
              : "border-ink-line text-cream/75 hover:text-cream",
          )}
        >
          {view === "preview" ? (
            <MousePointer2 className="size-4" aria-hidden="true" />
          ) : (
            <Eye className="size-4" aria-hidden="true" />
          )}
          <span className="hidden sm:inline">{view === "preview" ? "Editing off" : "Preview"}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (view === "app") {
              setView("edit");
              return;
            }
            // A device frame at "full width" is a contradiction, so entering the
            // app view picks a device if one is not already chosen.
            if (width === "full") setWidth("phone");
            setView("app");
          }}
          aria-pressed={view === "app"}
          aria-label="App view"
          className={cn(
            "inline-flex shrink-0 items-center gap-2 rounded-sm border-2 px-3 py-1.5 text-sm font-semibold transition-colors",
            view === "app"
              ? "border-lime bg-lime text-ink"
              : "border-ink-line text-cream/75 hover:text-cream",
          )}
        >
          <TabletSmartphone className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">App</span>
        </button>

        <Button
          variant="outlineLight"
          size="sm"
          type="button"
          onClick={share}
          className="hidden md:inline-flex"
        >
          {shared ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
          {shared ? "Link copied" : "Share"}
        </Button>

        <ExportDialog doc={doc} canvas={canvas} />
      </header>

      {/* Said once, plainly, rather than leaving someone on a phone to work out why
          there is nothing to drag. The canvas below is still worth having there. */}
      {editing && (
        <p className="shrink-0 border-b-2 border-ink-line bg-violet px-4 py-2 text-center text-xs leading-relaxed text-white md:hidden">
          Editing needs a wider screen — this is a preview on a phone.
        </p>
      )}

      <div className="flex min-h-0 flex-1">
        {editing && (
          <div className="hidden w-72 shrink-0 lg:block">
            <Library
              doc={doc}
              dispatch={dispatch}
              selectedId={selectedId}
              onSelect={(id) => {
                setSelectedId(id);
                setSelectedRun(null);
              }}
            />
          </div>
        )}

        {/* Canvas */}
        <div
          className={cn(
            "min-w-0 flex-1 overflow-y-auto bg-ink-soft p-3 md:p-6",
            // The device is shorter than the canvas area, so centre it rather than
            // leaving it hanging from the top of a dark field.
            view === "app" && "flex items-center justify-center",
          )}
        >
          {doc.blocks.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-3xl border-2 border-dashed border-ink-line px-6 py-14 text-center">
              <h2 className="font-display text-2xl">Nothing on the page yet</h2>
              <p className="mt-3 text-sm leading-relaxed text-cream/60">
                Add blocks from the left, or start from one of the kits.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => dispatch({ type: "load", doc: preset.doc })}
                    className="rounded-sm border-2 border-ink-line px-3 py-2 text-sm font-semibold transition-colors hover:border-lime hover:text-lime"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            /*
              The theme lives on this wrapper rather than on the canvas itself, so it
              reaches the app chassis too — the device's status bar, title bar and
              tabs are themed from the document and read as the client's app rather
              than as a generic frame.
            */
            <div className="text-ink" style={themeVars(doc.theme) as React.CSSProperties}>
              <Frame view={view} device={appDevice} width={active.width} name={doc.name}>
                {/*
                  The container-query root, and the element the export reads. The app
                  chassis sits outside it, which is what keeps a device frame out of a
                  built page.
                */}
                <div
                  ref={canvas}
                  // text-ink is not decoration. The editor shell around this is ink
                  // with text-cream, and a block that sets a background but no text
                  // colour — the feature grid, the steps, the agenda — inherits from
                  // its ancestor. On the real site that ancestor is body, which is
                  // ink. In here it was the editor chrome, so every heading and icon
                  // on a white block rendered cream on white: invisible, and only
                  // below the fold, which is why the first screenshots missed it.
                  // The canvas has to restate what body states.
                  className={cn(
                    "@container bg-cream text-ink",
                    view === "app"
                      ? "min-h-full"
                      : "overflow-hidden rounded-2xl border-2 border-ink-line",
                  )}
                >
                  {doc.blocks.map((instance) => {
                    const meta = blockById(instance.block);
                    const isSelected = instance.id === selectedId;
                    return (
                      <div
                        key={instance.id}
                        className={cn("relative", editing && "cursor-pointer")}
                        onPointerDownCapture={() => {
                          if (editing) setSelectedId(instance.id);
                        }}
                      >
                        {/* data-builder-chrome: the export strips these, otherwise a
                          built page ships with a selection outline drawn on it. */}
                        {editing && (
                          <span
                            aria-hidden="true"
                            data-builder-chrome=""
                            className={cn(
                              "pointer-events-none absolute inset-0 z-10 border-2 transition-colors",
                              isSelected ? "border-lime" : "border-transparent",
                            )}
                          />
                        )}
                        {editing && isSelected && meta && (
                          <span
                            data-builder-chrome=""
                            className="pointer-events-none absolute left-0 top-0 z-20 rounded-br-sm bg-lime px-2 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-ink"
                          >
                            {meta.name}
                          </span>
                        )}
                        <EditableBlock
                          instance={instance}
                          editing={editing}
                          selectedRun={isSelected ? selectedRun : null}
                          onRuns={(next) =>
                            setRuns((current) =>
                              current[instance.id] === next
                                ? current
                                : { ...current, [instance.id]: next },
                            )
                          }
                          onSelectRun={setSelectedRun}
                          onCommit={(key, value) =>
                            dispatch({ type: "setText", id: instance.id, key, value })
                          }
                        />
                      </div>
                    );
                  })}
                </div>
              </Frame>
            </div>
          )}
        </div>

        {editing && (
          <div className="hidden w-80 shrink-0 md:block">
            <Inspector
              doc={doc}
              dispatch={dispatch}
              selectedId={selectedId}
              runs={selected ? (runs[selected.id] ?? []) : []}
              selectedRun={selectedRun}
              onSelectRun={setSelectedRun}
            />
          </div>
        )}
      </div>
    </div>
  );
}
