import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { avatarTint, defineBlock, type AvatarTint, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · Speaker cards.
 *
 * Initials on a palette tint instead of photographs: no image requests, nothing
 * to commission, and no stock faces standing in for people who do not exist. The
 * speakers are invented, and `note` says so at the bottom rather than leaving a
 * reader to work it out.
 *
 * The tint set is shared with the testimonial wall — see `avatarTint` for why a
 * tint is one field and not a background and a foreground.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  speakers: z
    .array(
      z.object({
        name: z.string().min(1).max(60),
        role: z.string().min(1).max(80),
        talk: z.string().min(1).max(120),
        tint: avatarTint.default("lime"),
      }),
    )
    .min(2)
    .max(12),
  /** Says the people are invented. Drop it once they are real. */
  note: z.string().max(60).optional(),
});

type Content = z.infer<typeof content>;

const variants = {
  columns: {
    label: "Columns",
    hint: "A maximum. Narrow frames still collapse.",
    options: [2, 3],
    default: 3,
  },
  lift: {
    label: "Hover lift",
    hint: "Cards rise out of the grid on hover.",
    options: ["on", "off"],
    default: "on",
  },
} as const;

// Background and text colour together, because the two are one decision.
const TINT_CLASS: Record<AvatarTint, string> = {
  lime: "bg-lime text-ink",
  sky: "bg-sky text-ink",
  coral: "bg-coral text-ink",
  violet: "bg-violet text-white",
  cream: "bg-cream-deep text-ink",
};

// Static strings: Tailwind scans source and never sees an interpolated class.
const COLUMN_CLASS: Record<number, string> = {
  2: "@xl:grid-cols-2",
  3: "@xl:grid-cols-2 @3xl:grid-cols-3",
};

/** First letter of the first two words. Enough to read as a person. */
function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

function Speakers({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const lifts = variant.lift === "on";

  return (
    <div className="@container bg-cream px-5 py-12 @xl:px-8 @xl:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="max-w-xl">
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

        <ul className={cn("mt-9 grid gap-4", COLUMN_CLASS[variant.columns as number])}>
          {c.speakers.map((speaker) => (
            <li key={speaker.name}>
              <article
                className={cn(
                  "flex h-full flex-col rounded-3xl border-2 border-ink bg-paper p-5",
                  lifts &&
                    "transition-[translate,box-shadow] duration-200 ease-out hover:-translate-y-1 hover:shadow-hard",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink font-display text-sm font-bold",
                      TINT_CLASS[speaker.tint],
                    )}
                    aria-hidden="true"
                  >
                    {initials(speaker.name)}
                  </span>
                  <span className="min-w-0 text-sm leading-snug">
                    <h3 className="truncate font-display text-base font-bold">{speaker.name}</h3>
                    <span className="block truncate text-muted">{speaker.role}</span>
                  </span>
                </div>
                <p className="mt-5 flex-1 border-t-2 border-dashed border-ink/12 pt-4 font-display text-lg leading-snug">
                  {speaker.talk}
                </p>
              </article>
            </li>
          ))}
        </ul>

        {c.note && (
          <p className="mt-6 font-mono text-[0.62rem] uppercase tracking-[0.12em] text-muted">
            {c.note}
          </p>
        )}
      </div>
    </div>
  );
}

export const speakersBlock = defineBlock({
  id: "marketing-speakers",
  name: "Speaker cards",
  summary: "Who is speaking, what they do, and the talk each of them is giving.",
  kits: ["marketing"],
  content,
  variants,
  Component: Speakers,
  defaults: {
    eyebrow: "Speaking",
    heading: "Eight people who ship things, talking about shipping things",
    speakers: [
      {
        name: "Priya Raman",
        role: "Founder, Rivet & Co",
        talk: "The website is not the product, except when it is",
        tint: "lime",
      },
      {
        name: "Sam Okonjo",
        role: "CTO, Halcyon Labs",
        talk: "Deleting a design system without anyone noticing",
        tint: "sky",
      },
      {
        name: "Erin Vasquez",
        role: "Head of Marketing, Tessellate",
        talk: "What marketing actually needs from a build",
        tint: "coral",
      },
      {
        name: "Douglas Fern",
        role: "Director, Northbank Studio",
        talk: "Eighteen redesigns and what survived them",
        tint: "violet",
      },
      {
        name: "Mira Adeyemi",
        role: "Principal engineer, Foundry",
        talk: "Performance work nobody has to be talked into",
        tint: "cream",
      },
      {
        name: "Tom Whitfield",
        role: "Independent",
        talk: "Accessibility as a build step, not a review",
        tint: "lime",
      },
    ],
    note: "Placeholder speakers and talk titles",
  } satisfies Content,
});

export type { Content as SpeakersContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const SpeakersBlock = withDefaults(speakersBlock);
