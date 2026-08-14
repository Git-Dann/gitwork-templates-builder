import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { AgendaSchedule } from "@/components/blocks/marketing/agenda-schedule";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · Agenda.
 *
 * The definition and the copy; the filter and the list are a client island in
 * agenda-schedule.tsx, which is where the reasoning about the split lives.
 *
 * The filter's own words are content, not strings in the island. "Whole day" and
 * "Talks only" are as much the client's copy as the talk titles are, and a block
 * that can be re-worded everywhere except its controls is a block that ends up
 * half translated.
 */

const slotSchema = z.object({
  /** As displayed: "09.00", "9am", whatever the client writes. */
  time: z.string().min(1).max(12),
  /** Machine-readable, for the time element. 24-hour HH:MM. */
  iso: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { message: "Use a 24-hour time, like 14:15" }),
  title: z.string().min(1).max(120),
  who: z.string().max(80).optional(),
  kind: z.enum(["talk", "break"]),
});

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  slots: z.array(slotSchema).min(2).max(24),
  filters: z.object({
    /** Names the button group for screen readers. */
    label: z.string().min(1).max(40),
    all: z.string().min(1).max(24),
    talks: z.string().min(1).max(24),
  }),
  /** The nouns in the count line under the filter. Plural. */
  counts: z.object({
    talks: z.string().min(1).max(16),
    breaks: z.string().min(1).max(16),
  }),
  note: z.string().max(160).optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["plain", "warm"], default: "plain" },
} as const;

function Agenda({ content: c, variant, headingLevel = 2 }: BlockProps<Content, typeof variants>) {
  return (
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        variant.tone === "warm" ? "bg-cream-deep" : "bg-paper",
      )}
    >
      <div className="mx-auto max-w-4xl">
        <AgendaSchedule
          slots={c.slots}
          note={c.note}
          labels={{
            filterLabel: c.filters.label,
            allLabel: c.filters.all,
            talksLabel: c.filters.talks,
            talksNoun: c.counts.talks,
            breaksNoun: c.counts.breaks,
          }}
        >
          {/* Passed as children so the heading stays on the server even though it
              shares a row with the filter, which cannot. */}
          <div>
            {c.eyebrow && <Badge variant="outline">{c.eyebrow}</Badge>}
            <BlockHeading
              level={headingLevel}
              className={cn(
                "font-display text-3xl leading-tight @xl:text-4xl",
                c.eyebrow && "mt-4",
              )}
            >
              {c.heading}
            </BlockHeading>
          </div>
        </AgendaSchedule>
      </div>
    </div>
  );
}

export const agendaBlock = defineBlock({
  id: "marketing-agenda",
  name: "Agenda",
  summary: "The running order of a day, filterable down to just the talks.",
  kits: ["marketing"],
  content,
  variants,
  Component: Agenda,
  defaults: {
    eyebrow: "Agenda",
    heading: "Saturday, doors at nine",
    filters: { label: "Filter the agenda", all: "Whole day", talks: "Talks only" },
    counts: { talks: "talks", breaks: "breaks" },
    slots: [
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
      {
        time: "13.00",
        iso: "13:00",
        title: "Lunch, sitting down, an actual hour",
        kind: "break",
      },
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
      {
        time: "15.45",
        iso: "15:45",
        title: "Tea, and the raffle nobody asked for",
        kind: "break",
      },
      {
        time: "16.10",
        iso: "16:10",
        title: "Closing: what we all quietly agree on",
        who: "The whole line-up",
        kind: "talk",
      },
      { time: "17.00", iso: "17:00", title: "Pub, five minutes' walk", kind: "break" },
    ],
    note: "Every talk is recorded and released at no charge the following week. Placeholder line-up.",
  } satisfies Content,
});

export type { Content as AgendaContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const AgendaBlock = withDefaults(agendaBlock);
