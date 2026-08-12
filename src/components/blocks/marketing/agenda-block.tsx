"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Marketing · Agenda.
 *
 * Two real switchable views of the same day, because a schedule is the one block
 * where a visitor genuinely wants to filter: everything, or just the talks. The
 * control is a pair of buttons with aria-pressed, and the list below is rebuilt
 * from state rather than rows being hidden with CSS — a screen reader should not
 * have to walk past breaks it asked not to see.
 *
 * Times are <time datetime> so they are machine-readable.
 */
type Slot = {
  time: string;
  iso: string;
  title: string;
  who?: string;
  kind: "talk" | "break";
};

const schedule: Slot[] = [
  { time: "09.00", iso: "09:00", title: "Doors, coffee, pastries", kind: "break" },
  {
    time: "09.45",
    iso: "09:45",
    title: "The website is not the product, except when it is",
    who: "Priya Raman",
    kind: "talk",
  },
  {
    time: "10.30",
    iso: "10:30",
    title: "Deleting a design system without anyone noticing",
    who: "Sam Okonjo",
    kind: "talk",
  },
  { time: "11.15", iso: "11:15", title: "Break, and the good biscuits", kind: "break" },
  {
    time: "11.40",
    iso: "11:40",
    title: "What marketing actually needs from a build",
    who: "Erin Vasquez",
    kind: "talk",
  },
  {
    time: "12.20",
    iso: "12:20",
    title: "Performance work nobody has to be talked into",
    who: "Mira Adeyemi",
    kind: "talk",
  },
  { time: "13.00", iso: "13:00", title: "Lunch, sitting down, an actual hour", kind: "break" },
  {
    time: "14.15",
    iso: "14:15",
    title: "Eighteen redesigns and what survived them",
    who: "Douglas Fern",
    kind: "talk",
  },
  {
    time: "15.00",
    iso: "15:00",
    title: "Accessibility as a build step, not a review",
    who: "Tom Whitfield",
    kind: "talk",
  },
  { time: "15.45", iso: "15:45", title: "Tea, and the raffle nobody asked for", kind: "break" },
  {
    time: "16.10",
    iso: "16:10",
    title: "Closing: what we all quietly agree on",
    who: "The whole line-up",
    kind: "talk",
  },
  { time: "17.00", iso: "17:00", title: "Pub, five minutes' walk", kind: "break" },
];

const views = [
  { id: "all", label: "Whole day" },
  { id: "talks", label: "Talks only" },
] as const;

export function AgendaBlock() {
  const [view, setView] = React.useState<(typeof views)[number]["id"]>("all");
  const shown = view === "all" ? schedule : schedule.filter((slot) => slot.kind === "talk");

  return (
    <div className="@container bg-paper px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-4xl">
        <div className="flex flex-col gap-5 @xl:flex-row @xl:items-end @xl:justify-between">
          <div>
            <Badge variant="outline">Agenda</Badge>
            <h2 className="mt-4 font-display text-3xl leading-tight @xl:text-4xl">
              Saturday, doors at nine
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter the agenda"
            className="inline-flex w-fit items-center gap-1 rounded-sm border-2 border-ink bg-cream p-1"
          >
            {views.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setView(option.id)}
                aria-pressed={view === option.id}
                className={cn(
                  "rounded-xs px-3.5 py-1.5 text-sm font-semibold transition-colors",
                  view === option.id ? "bg-ink text-cream" : "text-muted hover:text-ink",
                )}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 font-mono text-[0.65rem] uppercase tracking-[0.12em] text-muted">
          {shown.filter((slot) => slot.kind === "talk").length} talks
          {view === "all"
            ? ` · ${shown.filter((slot) => slot.kind === "break").length} breaks`
            : ""}
        </p>

        <ol className="mt-6">
          {shown.map((slot) => (
            <li
              key={slot.iso}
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
                  <p className="mt-1 text-sm text-muted">{slot.who}</p>
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-muted">{slot.title}</p>
              )}
            </li>
          ))}
        </ol>

        <p className="mt-7 rounded-2xl border-2 border-dashed border-ink/20 bg-cream px-4 py-3 text-sm leading-relaxed text-muted">
          Every talk is recorded and released free the following week. Placeholder line-up.
        </p>
      </div>
    </div>
  );
}
