"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * The interactive half of the agenda block.
 *
 * Split from the definition because a block definition has to stay
 * server-importable — see faq-accordion.tsx for the failure that rule comes
 * from. The badge and the heading arrive as `children` rather than as props, so
 * they still render on the server even though they sit in the same flex row as
 * the filter, which does not.
 *
 * Two real switchable views of the same day, because a schedule is the one block
 * where a visitor genuinely wants to filter: everything, or just the talks. The
 * control is a pair of buttons with aria-pressed, and the list below is rebuilt
 * from state rather than rows being hidden with CSS — a screen reader should not
 * have to walk past breaks it asked not to see.
 *
 * Times are <time datetime> so they are machine-readable.
 */

export type AgendaSlot = {
  time: string;
  iso: string;
  title: string;
  who?: string;
  kind: "talk" | "break";
};

export type AgendaLabels = {
  filterLabel: string;
  allLabel: string;
  talksLabel: string;
  talksNoun: string;
  breaksNoun: string;
};

export function AgendaSchedule({
  slots,
  labels,
  note,
  children,
}: {
  slots: readonly AgendaSlot[];
  labels: AgendaLabels;
  note?: string;
  children: React.ReactNode;
}) {
  const [talksOnly, setTalksOnly] = React.useState(false);
  const shown = talksOnly ? slots.filter((slot) => slot.kind === "talk") : slots;

  const talks = shown.filter((slot) => slot.kind === "talk").length;
  const breaks = shown.length - talks;

  return (
    <>
      <div className="flex flex-col gap-5 @xl:flex-row @xl:items-end @xl:justify-between">
        {children}

        <div
          role="group"
          aria-label={labels.filterLabel}
          className="inline-flex w-fit items-center gap-1 rounded-sm border-2 border-ink bg-cream p-1"
        >
          {[
            { label: labels.allLabel, pressed: !talksOnly, next: false },
            { label: labels.talksLabel, pressed: talksOnly, next: true },
          ].map((option) => (
            <button
              key={option.label}
              type="button"
              onClick={() => setTalksOnly(option.next)}
              aria-pressed={option.pressed}
              className={cn(
                "rounded-xs px-3.5 py-1.5 text-sm font-semibold transition-colors",
                option.pressed ? "bg-ink text-cream" : "text-muted hover:text-ink",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
        {talks} {labels.talksNoun}
        {talksOnly ? "" : ` · ${breaks} ${labels.breaksNoun}`}
      </p>

      <ol className="mt-6">
        {shown.map((slot, index) => (
          <li
            key={`${slot.iso}-${index}`}
            className={cn(
              "grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 border-t-2 py-4 @xl:grid-cols-[6rem_1fr]",
              slot.kind === "break" ? "border-ink/10" : "border-ink/20",
            )}
          >
            <time
              dateTime={slot.iso}
              className={cn(
                "font-mono text-sm tracking-tight",
                slot.kind === "break" ? "text-muted" : "font-semibold text-ink",
              )}
            >
              {slot.time}
            </time>

            {slot.kind === "talk" ? (
              <div>
                <h3 className="font-display text-lg leading-snug @xl:text-xl">{slot.title}</h3>
                {slot.who && <p className="mt-1 text-sm text-muted">{slot.who}</p>}
              </div>
            ) : (
              <p className="text-sm leading-relaxed text-muted">{slot.title}</p>
            )}
          </li>
        ))}
      </ol>

      {note && (
        <p className="mt-7 rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-3 text-sm leading-relaxed text-muted">
          {note}
        </p>
      )}
    </>
  );
}
