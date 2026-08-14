import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { NewsletterForm } from "@/components/blocks/marketing/newsletter-form";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Marketing · Newsletter capture.
 *
 * The definition and the copy; the form is a client island in
 * newsletter-form.tsx, which is where the reasoning about the split lives.
 *
 * The success copy is content rather than a string in the form, which is the
 * point worth keeping: this block validates an address and sends nothing, and
 * saying so is the client's sentence to write. A confirmation baked into the
 * component is one nobody edits when a real mailing list arrives, and "check your
 * inbox" for an email that will never come is the exact failure the honesty rule
 * exists to prevent.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  blurb: z.string().max(240).optional(),
  form: z.object({
    label: z.string().min(1).max(40),
    placeholder: z.string().min(1).max(40),
    submit: z.string().min(1).max(24),
    /** Under the field, always visible. Says what the form really does. */
    disclaimer: z.string().min(1).max(160),
  }),
  errors: z.object({
    empty: z.string().min(1).max(120),
    invalid: z.string().min(1).max(120),
  }),
  success: z.object({
    title: z.string().min(1).max(40),
    /** Shown under the address. Must not claim anything was sent. */
    body: z.string().min(1).max(240),
    retry: z.string().min(1).max(24),
  }),
});

type Content = z.infer<typeof content>;

const variants = {
  tone: { label: "Tone", options: ["violet", "ink"], default: "violet" },
  layout: {
    label: "Layout",
    hint: "Form beside the copy, or under it.",
    options: ["beside", "under"],
    default: "beside",
  },
} as const;

function Newsletter({
  content: c,
  variant,
  headingLevel = 2,
}: BlockProps<Content, typeof variants>) {
  const onViolet = variant.tone === "violet";

  return (
    // Both tones are pairings already measured elsewhere in the palette: white
    // on violet as the block shipped, cream on ink as the figures band uses. The
    // text colour rides with the background rather than sitting in the base
    // class, so neither can be changed without the other.
    <div
      className={cn(
        "@container px-5 py-12 @xl:px-8 @xl:py-16",
        onViolet ? "bg-violet text-white" : "on-ink grain bg-ink text-cream",
      )}
    >
      <div
        className={cn(
          "mx-auto grid max-w-4xl items-center gap-9",
          variant.layout === "beside" && "@3xl:grid-cols-[1.1fr_0.9fr]",
        )}
      >
        <div>
          {c.eyebrow && (
            <Badge
              variant="outlineLight"
              className={cn(onViolet && "border-white/55 text-white")}
            >
              {c.eyebrow}
            </Badge>
          )}
          <BlockHeading
            level={headingLevel}
            className={cn(
              "font-display text-3xl leading-tight @xl:text-4xl",
              c.eyebrow && "mt-5",
            )}
          >
            {c.heading}
          </BlockHeading>
          {/* No text colour of its own: it inherits the tone's, so the two
              cannot drift apart. */}
          {c.blurb && (
            <p className="mt-4 max-w-md text-[0.95rem] leading-relaxed">{c.blurb}</p>
          )}
        </div>

        <div className="rounded-3xl border-2 border-ink bg-cream p-6 text-ink">
          <NewsletterForm
            labels={{
              formLabel: c.form.label,
              placeholder: c.form.placeholder,
              submit: c.form.submit,
              disclaimer: c.form.disclaimer,
              emptyError: c.errors.empty,
              invalidError: c.errors.invalid,
              successTitle: c.success.title,
              successBody: c.success.body,
              retry: c.success.retry,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export const newsletterBlock = defineBlock({
  id: "marketing-newsletter",
  name: "Newsletter capture",
  summary: "An email field that validates properly and says what it does with the address.",
  kits: ["marketing"],
  content,
  variants,
  Component: Newsletter,
  defaults: {
    eyebrow: "Monthly, not weekly",
    heading: "One email a month about building faster",
    blurb:
      "What we shipped, what broke, and the bits of the process worth stealing. No sequences, no webinars.",
    form: {
      label: "Get the next one",
      placeholder: "you@studio.com",
      submit: "Subscribe",
      disclaimer:
        "Demo block — the address is validated in the browser and never sent anywhere.",
    },
    errors: {
      empty: "Enter an email address to continue.",
      invalid: "That doesn’t look like an email address.",
    },
    success: {
      title: "Validated, not subscribed",
      body: "That address passed validation. This is a demo block with no mailing list behind it, so nothing was sent.",
      retry: "Try another address",
    },
  } satisfies Content,
});

export type { Content as NewsletterContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const NewsletterBlock = withDefaults(newsletterBlock);
