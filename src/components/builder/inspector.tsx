"use client";

import * as React from "react";
import { RotateCcw } from "lucide-react";

import type { TextRun } from "@/components/builder/text-runs";
import type { Action } from "@/lib/builder/store";
import {
  HOUSE_THEME,
  PRIMARY_COLOR_KEYS,
  THEME_COLOR_KEYS,
  type Doc,
  type ThemeColors,
} from "@/lib/builder/types";
import { styles } from "@/lib/styles";
import { cn } from "@/lib/utils";

const LABELS: Record<string, string> = {
  H1: "Heading 1",
  H2: "Heading 2",
  H3: "Heading 3",
  H4: "Heading 4",
  P: "Paragraph",
  SPAN: "Label",
  BUTTON: "Button",
  A: "Link",
  LI: "List item",
  DT: "Term",
  DD: "Value",
  TIME: "Time",
  LEGEND: "Legend",
  TD: "Cell",
  TH: "Column",
  BLOCKQUOTE: "Quote",
  FIGCAPTION: "Caption",
  LABEL: "Field label",
};

/** Text of the selected block, heaviest runs first. */
function TextPanel({
  runs,
  overrides,
  selectedRun,
  onSelectRun,
  onChange,
  onReset,
}: {
  runs: TextRun[];
  overrides: Record<string, string>;
  selectedRun: string | null;
  onSelectRun: (key: string) => void;
  onChange: (key: string, value: string) => void;
  onReset: (key: string) => void;
}) {
  const ordered = React.useMemo(
    () => [...runs].sort((a, b) => b.weight - a.weight || a.key.localeCompare(b.key)),
    [runs],
  );

  if (!runs.length) {
    return (
      <p className="text-sm leading-relaxed text-cream/60">
        Nothing editable found in this block yet — it may still be loading.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {ordered.map((run) => {
        const edited = run.key in overrides;
        const active = selectedRun === run.key;
        return (
          <div key={run.key}>
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor={`run-${run.key}`}
                className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-cream/55"
              >
                {run.screenReaderOnly
                  ? "Screen-reader text"
                  : (LABELS[run.tag] ?? run.tag.toLowerCase())}
                {run.inline ? "" : " · inspector only"}
              </label>
              {edited && (
                <button
                  type="button"
                  onClick={() => onReset(run.key)}
                  className="inline-flex items-center gap-1 rounded-xs px-1 font-mono text-[0.6rem] uppercase tracking-[0.1em] text-lime transition-opacity hover:opacity-70"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                  reset
                </button>
              )}
            </div>
            {run.current.length > 60 ? (
              <textarea
                id={`run-${run.key}`}
                rows={3}
                value={run.current}
                onFocus={() => onSelectRun(run.key)}
                onChange={(event) => onChange(run.key, event.target.value)}
                className={cn(
                  "mt-1.5 w-full resize-y rounded-sm border-2 bg-ink px-3 py-2 text-[0.85rem] leading-relaxed text-cream",
                  active ? "border-lime" : "border-ink-line",
                )}
              />
            ) : (
              <input
                id={`run-${run.key}`}
                value={run.current}
                onFocus={() => onSelectRun(run.key)}
                onChange={(event) => onChange(run.key, event.target.value)}
                className={cn(
                  "mt-1.5 w-full rounded-sm border-2 bg-ink px-3 py-2 text-[0.85rem] text-cream",
                  active ? "border-lime" : "border-ink-line",
                )}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Swatch({
  token,
  value,
  onChange,
}: {
  token: keyof ThemeColors;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      {/* A native colour input: it is the one control every platform already knows
          how to open, and a hand-rolled picker in a proof of concept is a day
          spent on the wrong thing. */}
      <input
        type="color"
        id={`color-${token}`}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="size-8 shrink-0 cursor-pointer rounded-sm border-2 border-ink-line bg-ink"
      />
      <label htmlFor={`color-${token}`} className="min-w-0 flex-1">
        <span className="block font-mono text-[0.62rem] uppercase tracking-[0.1em] text-cream/55">
          {token}
        </span>
        <span className="block font-mono text-[0.72rem] text-cream/80">{value}</span>
      </label>
    </div>
  );
}

export function Inspector({
  doc,
  dispatch,
  selectedId,
  runs,
  selectedRun,
  onSelectRun,
}: {
  doc: Doc;
  dispatch: React.Dispatch<Action>;
  selectedId: string | null;
  runs: TextRun[];
  selectedRun: string | null;
  onSelectRun: (key: string | null) => void;
}) {
  const [tab, setTab] = React.useState<"text" | "theme">("text");
  const [allColors, setAllColors] = React.useState(false);
  const selected = doc.blocks.find((block) => block.id === selectedId) ?? null;
  const keys = allColors ? THEME_COLOR_KEYS : PRIMARY_COLOR_KEYS;

  return (
    <aside className="flex h-full min-h-0 flex-col border-l-2 border-ink-line bg-ink-soft text-cream">
      <div className="flex shrink-0 gap-1 border-b-2 border-ink-line p-2">
        {(
          [
            ["text", "Content"],
            ["theme", "Theme"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setTab(value)}
            aria-pressed={tab === value}
            className={cn(
              "flex-1 rounded-xs px-3 py-2 text-sm font-semibold transition-colors",
              tab === value ? "bg-lime text-ink" : "text-cream/65 hover:bg-cream/10",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tab === "text" ? (
          selected ? (
            <>
              <p className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
                Double-click any text on the canvas to type into it
              </p>
              <TextPanel
                runs={runs}
                overrides={selected.text}
                selectedRun={selectedRun}
                onSelectRun={onSelectRun}
                onChange={(key, value) =>
                  dispatch({ type: "setText", id: selected.id, key, value })
                }
                onReset={(key) => dispatch({ type: "clearText", id: selected.id, key })}
              />
              {Object.keys(selected.text).length > 0 && (
                <button
                  type="button"
                  onClick={() => dispatch({ type: "clearText", id: selected.id })}
                  className="mt-6 w-full rounded-sm border-2 border-ink-line px-3 py-2 text-sm font-semibold text-cream/70 transition-colors hover:border-coral hover:text-cream"
                >
                  Reset all text in this block
                </button>
              )}
            </>
          ) : (
            <p className="text-sm leading-relaxed text-cream/60">
              Select a block on the canvas to edit its text.
            </p>
          )
        ) : (
          <div className="flex flex-col gap-6">
            <div>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
                Start from a style
              </p>
              {/* The same four presets the demo sites use. Applying one sets the
                  palette and the radius — both of which stay editable underneath —
                  and records the id, because the fonts and heading tracking it also
                  carries are not modelled here and would otherwise be lost the
                  moment someone nudged a swatch. */}
              <div className="mt-3 grid grid-cols-2 gap-2">
                {styles.map((style) => {
                  const active = doc.theme.style === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => dispatch({ type: "applyStyle", id: style.id })}
                      aria-pressed={active}
                      className={cn(
                        "flex flex-col gap-2 rounded-sm border-2 px-3 py-2.5 text-left transition-colors",
                        active ? "border-lime bg-lime/10" : "border-ink-line hover:border-cream/40",
                      )}
                    >
                      <span className="flex overflow-hidden rounded-xs" aria-hidden="true">
                        {style.swatch.map((colour) => (
                          <span
                            key={colour}
                            className="h-3 flex-1"
                            style={{ background: colour }}
                          />
                        ))}
                      </span>
                      <span className="text-sm font-semibold leading-tight">{style.name}</span>
                      <span className="font-mono text-[0.55rem] uppercase leading-tight tracking-[0.08em] text-cream/55">
                        {style.fonts}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
                Palette
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {keys.map((token) => (
                  <Swatch
                    key={token}
                    token={token}
                    value={doc.theme.colors[token]}
                    onChange={(value) => dispatch({ type: "setColor", key: token, value })}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAllColors((value) => !value)}
                className="mt-3 rounded-xs font-mono text-[0.62rem] uppercase tracking-[0.1em] text-lime transition-opacity hover:opacity-70"
              >
                {allColors ? "Show the main five" : `Show all ${THEME_COLOR_KEYS.length}`}
              </button>
            </div>

            <div>
              <label
                htmlFor="radius"
                className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55"
              >
                Corner radius · {doc.theme.radius}px base
              </label>
              <input
                id="radius"
                type="range"
                min={0}
                max={16}
                step={1}
                value={doc.theme.radius}
                onChange={(event) =>
                  dispatch({ type: "setRadius", value: Number(event.target.value) })
                }
                className="mt-3 w-full accent-lime"
              />
              <p className="mt-2 text-xs leading-relaxed text-cream/55">
                Drives the whole named scale at once — 1 is the house style, 16 is fully rounded.
                Circles stay circles.
              </p>
            </div>

            <button
              type="button"
              onClick={() => dispatch({ type: "setTheme", theme: HOUSE_THEME })}
              className="rounded-sm border-2 border-ink-line px-3 py-2 text-sm font-semibold text-cream/70 transition-colors hover:border-lime hover:text-cream"
            >
              Back to the house theme
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
