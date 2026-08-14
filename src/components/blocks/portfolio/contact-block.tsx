import { z } from "zod";

import { BlockHeading } from "@/components/blocks/heading";
import { ContactForm } from "@/components/blocks/portfolio/contact-form";
import { withDefaults } from "@/components/blocks/render";
import { Badge } from "@/components/ui/badge";
import { defineBlock, type BlockProps } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

/**
 * Portfolio · Project enquiry form.
 *
 * The definition and the intro copy; the form is a client island in
 * contact-form.tsx, which is where the reasoning about the split lives.
 *
 * Every label, placeholder and error message is content. A form is the block a
 * client is most likely to want re-worded — the budget bands especially, which
 * are theirs and nobody else's — and one whose validation messages are baked in
 * is one that answers in our voice instead of theirs.
 *
 * The block is fixed to ink rather than offering a tone axis. The metadata list
 * uses `text-cream/55` and `text-cream/70`, alphas that were measured against
 * ink; the same alphas on another background are a different ratio and would need
 * measuring again before they could be offered as a choice.
 */

const content = z.object({
  eyebrow: z.string().max(24).optional(),
  heading: z.string().min(1).max(90),
  blurb: z.string().max(280).optional(),
  meta: z
    .array(
      z.object({
        term: z.string().min(1).max(28),
        detail: z.string().min(1).max(60),
      }),
    )
    .max(4)
    .optional(),
  form: z.object({
    nameLabel: z.string().min(1).max(30),
    namePlaceholder: z.string().max(40),
    emailLabel: z.string().min(1).max(30),
    emailPlaceholder: z.string().max(40),
    budgetLegend: z.string().min(1).max(30),
    /** The client's own bands. Two to five, and the middle one starts selected. */
    budgets: z.array(z.string().min(1).max(16)).min(2).max(5),
    briefLabel: z.string().min(1).max(60),
    briefPlaceholder: z.string().max(160),
    submit: z.string().min(1).max(24),
    /** Under the button, always visible. Says what the form really does. */
    disclaimer: z.string().min(1).max(160),
  }),
  errors: z.object({
    name: z.string().min(1).max(120),
    email: z.string().min(1).max(120),
    emailInvalid: z.string().min(1).max(120),
    brief: z.string().min(1).max(120),
  }),
  success: z.object({
    title: z.string().min(1).max(40),
    /** Must not claim anything was sent. */
    body: z.string().min(1).max(240),
    retry: z.string().min(1).max(24),
  }),
});

type Content = z.infer<typeof content>;

const variants = {
  layout: {
    label: "Layout",
    hint: "Form beside the copy, or under it.",
    options: ["beside", "under"],
    default: "beside",
  },
} as const;

function Contact({ content: c, variant, headingLevel = 2 }: BlockProps<Content, typeof variants>) {
  return (
    <div className="@container on-ink bg-ink px-5 py-12 text-cream @xl:px-8 @xl:py-16">
      <div
        className={cn(
          "mx-auto grid max-w-4xl gap-10",
          variant.layout === "beside" && "@3xl:grid-cols-[0.9fr_1.1fr]",
        )}
      >
        <div>
          {c.eyebrow && <Badge variant="outlineLight">{c.eyebrow}</Badge>}
          <BlockHeading
            level={headingLevel}
            className={cn(
              "font-display text-3xl leading-tight @xl:text-4xl",
              c.eyebrow && "mt-5",
            )}
          >
            {c.heading}
          </BlockHeading>
          {c.blurb && (
            <p className="mt-4 max-w-sm text-[0.95rem] leading-relaxed text-cream/70">
              {c.blurb}
            </p>
          )}

          {c.meta && c.meta.length > 0 && (
            <dl className="mt-8 space-y-4 border-t border-ink-line pt-6 text-sm">
              {c.meta.map((item) => (
                <div key={item.term}>
                  <dt className="font-mono text-[0.62rem] uppercase tracking-[0.12em] text-cream/55">
                    {item.term}
                  </dt>
                  <dd className="mt-1 font-semibold">{item.detail}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="rounded-3xl border-2 border-ink bg-cream p-6 text-ink">
          <ContactForm
            labels={{
              nameLabel: c.form.nameLabel,
              namePlaceholder: c.form.namePlaceholder,
              emailLabel: c.form.emailLabel,
              emailPlaceholder: c.form.emailPlaceholder,
              budgetLegend: c.form.budgetLegend,
              budgets: c.form.budgets,
              briefLabel: c.form.briefLabel,
              briefPlaceholder: c.form.briefPlaceholder,
              submit: c.form.submit,
              disclaimer: c.form.disclaimer,
              nameError: c.errors.name,
              emailError: c.errors.email,
              emailInvalidError: c.errors.emailInvalid,
              briefError: c.errors.brief,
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

export const contactBlock = defineBlock({
  id: "portfolio-contact",
  name: "Enquiry form",
  summary: "Name, email, budget and a brief, validated properly and sent nowhere.",
  kits: ["portfolio"],
  content,
  variants,
  Component: Contact,
  defaults: {
    eyebrow: "Enquiries",
    heading: "Tell me what you are trying to fix",
    blurb:
      "I reply to everything within two working days, including the ones I turn down — usually with a suggestion of who would be better for it.",
    meta: [
      { term: "Next availability", detail: "March, two projects" },
      { term: "Based in", detail: "Leeds, working anywhere in the UK" },
    ],
    form: {
      nameLabel: "Your name",
      namePlaceholder: "Rachel Coombe",
      emailLabel: "Email",
      emailPlaceholder: "you@practice.co.uk",
      budgetLegend: "Rough budget",
      budgets: ["£5–10k", "£10–20k", "£20k+"],
      briefLabel: "What are you trying to fix?",
      briefPlaceholder:
        "We take bookings through a six-step form and lose most people at step three.",
      submit: "Send it",
      disclaimer:
        "Demo block — everything is validated in the browser and nothing is sent anywhere.",
    },
    errors: {
      name: "Tell me who you are.",
      email: "I need somewhere to reply.",
      emailInvalid: "That doesn’t look like an email address.",
      brief: "A sentence or two is plenty — just not one word.",
    },
    success: {
      title: "Validated, not sent",
      body: "Everything you entered passed validation. This is a demo block with no inbox behind it, so the enquiry went nowhere.",
      retry: "Fill it in again",
    },
  } satisfies Content,
});

export type { Content as ContactContent };

/** Bound to its defaults for the block workbench. See render.tsx. */
export const ContactBlock = withDefaults(contactBlock);
