import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · Testimonial wall.
 *
 * Avatars are initials on a palette tint rather than photographs — no image
 * requests, no stock-photo faces standing in for real customers, and the
 * initials stay legible at any size. Quotes are illustrative and labelled as
 * such in the demo gallery.
 *
 * `tint` is a closed set, and each option pairs a background with the text
 * colour that passes on it. Violet needs white and the other three need ink;
 * splitting those into two fields would let a client pick the pairing that fails
 * and see nothing wrong with it.
 *
 * The tint is per-quote, which is why it lives in content rather than in a
 * variant: a variant is one answer for the whole block, and the point of the
 * wall is that the four avatars differ.
 */

const tints = ["lime", "sky", "coral", "violet"] as const;

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  quotes: z
    .array(
      z.object({
        quote: z.string().min(1).max(280),
        name: z.string().min(1).max(60),
        role: z.string().min(1).max(80),
        tint: z.enum(tints).default("lime"),
      }),
    )
    .min(2)
    .max(6),
});

type Content = z.infer<typeof content>;

const variants = {
  columns: {
    label: "Columns",
    hint: "A maximum. Narrow frames still collapse.",
    options: [1, 2],
    default: 2,
  },
  tone: { label: "Tone", options: ["warm", "plain"], default: "warm" },
} as const;

// Background and text colour together, because the two are one decision.
const TINT_CLASS: Record<(typeof tints)[number], string> = {
  lime: "bg-lime text-ink",
  sky: "bg-sky text-ink",
  coral: "bg-coral text-ink",
  violet: "bg-violet text-white",
};

// Static strings: an interpolated grid-cols-N compiles to nothing.
const COLUMN_CLASS: Record<number, string> = {
  1: "",
  2: "@xl:grid-cols-2",
};

/** First letter of the first two words. Enough to read as a person. */
function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("");
}

function TestimonialWall({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const warm = variant.tone === "warm";

  return (
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        warm ? "bg-cream-deep" : "bg-paper",
      )}
    >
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
          {c.quotes.map((item) => (
            <li key={item.name}>
              <figure
                className={cn(
                  "flex h-full flex-col rounded-3xl border-2 border-ink p-6",
                  warm ? "bg-paper" : "bg-cream",
                )}
              >
                <blockquote className="opsz-md flex-1 font-display text-lg leading-snug @xl:text-xl">
                  &ldquo;{item.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t-2 border-dashed border-ink/12 pt-5">
                  <span
                    className={cn(
                      "inline-flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-sm font-bold",
                      TINT_CLASS[item.tint],
                    )}
                    aria-hidden="true"
                  >
                    {initials(item.name)}
                  </span>
                  <span className="text-sm leading-snug">
                    <span className="block font-semibold">{item.name}</span>
                    <span className="block text-muted">{item.role}</span>
                  </span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export const testimonialWallBlock = defineBlock({
  id: "marketing-testimonials",
  name: "Testimonial wall",
  summary: "Client quotes with an initials avatar, two across where there is room.",
  kits: ["marketing"],
  content,
  variants,
  Component: TestimonialWall,
  defaults: {
    eyebrow: "What clients say",
    heading: "Nobody has asked for a rebuild yet",
    quotes: [
      {
        quote:
          "They shipped a working preview in four days. Our previous agency spent four weeks on wireframes we never used.",
        name: "Erin Vasquez",
        role: "Head of Marketing, Tessellate",
        tint: "lime",
      },
      {
        quote: "The handover document was better than most of the code I inherit.",
        name: "Sam Okonjo",
        role: "CTO, Halcyon Labs",
        tint: "sky",
      },
      {
        quote:
          "Everything is typed, so when I changed the pricing model the build told me exactly which four files to touch.",
        name: "Priya Raman",
        role: "Founder, Rivet & Co",
        tint: "coral",
      },
      {
        quote:
          "It looks like us, not like a template. That was the bit I was most worried about and it turned out to be the easy part.",
        name: "Douglas Fern",
        role: "Director, Northbank Studio",
        tint: "violet",
      },
    ],
  } satisfies Content,
});

export type { Content as TestimonialWallContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const TestimonialWallBlock = withDefaults(testimonialWallBlock);
