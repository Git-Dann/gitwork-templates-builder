import * as React from "react";
import { z } from "zod";

import type { HeadingLevel } from "@/components/blocks/heading";
import type { KitId } from "@/lib/kits";

/**
 * What a block is, once it stops being a component with its copy baked in.
 *
 * A definition is the single contract between four things that would otherwise
 * drift apart: the component's props, the editor's form, what the database will
 * accept, and what the renderer is willing to paint. Writing the Zod schema once
 * gets all four, which is the entire reason this indirection is worth having.
 *
 * The three kinds of prop are kept apart on purpose, because conflating them is
 * what makes a CMS either unsafe or useless:
 *
 *   content    the client's words and pictures. Editable by a client user.
 *              Validated on save. Everything here ends up in the database.
 *
 *   variant    layout choices. Editable by a super admin only. Constrained to
 *              a fixed option list, so no combination can produce a broken
 *              block — which is what lets a client be given the keys at all.
 *
 *   embedding  how the block sits on the page: heading level, where a link
 *              goes. Set by the page, never by either user. Not stored on the
 *              block, because the same block on two pages needs two answers.
 */

/** A single variant axis: a named, closed set of options with a default. */
export type VariantAxis = {
  label: string;
  /** Shown next to the control. One short sentence, or nothing. */
  hint?: string;
  options: readonly (string | number)[];
  default: string | number;
};

export type VariantSpec = Record<string, VariantAxis>;

/** The resolved variant values a component receives. */
export type VariantValues<S extends VariantSpec> = {
  [K in keyof S]: S[K]["options"][number];
};

/**
 * Props every block component takes.
 *
 * `variant` arrives resolved and complete — a component never has to handle a
 * missing axis or an unknown value, because `resolveVariant` below fills and
 * clamps before render. That keeps the guard in one place rather than in
 * twenty-two components.
 */
export type BlockProps<C, S extends VariantSpec = VariantSpec> = {
  content: C;
  variant: VariantValues<S>;
  /** Set by the page so headings nest correctly. Not content, not a variant. */
  headingLevel?: HeadingLevel;
};

export type BlockDefinition<
  C extends z.ZodTypeAny = z.ZodTypeAny,
  S extends VariantSpec = VariantSpec,
> = {
  id: string;
  name: string;
  /** One line, shown in the block library. What it is for, not what it looks like. */
  summary: string;
  kits: readonly KitId[];
  content: C;
  /** Valid content for a brand-new instance. Parsed against the schema in tests. */
  defaults: z.infer<C>;
  variants: S;
  Component: React.ComponentType<BlockProps<z.infer<C>, S>>;
};

/**
 * A definition with its generics erased, so a heterogeneous list can hold them.
 *
 * `BlockDefinition<C, S>` is precise and that precision is the point at the call
 * site, but it makes a registry impossible: a component's props are
 * contravariant, so `BlockDefinition<FeatureContent, FeatureVariants>` is not
 * assignable to `BlockDefinition`. Rather than reach for `any` and lose the
 * checking everywhere, `defineBlock` closes over the typed component once and
 * hands back a `render` that takes `unknown`. The cast happens in exactly one
 * place, where the real types are still in scope.
 */
export type ErasedRender = (props: {
  content: unknown;
  variant: Record<string, string | number>;
  headingLevel?: HeadingLevel;
}) => React.ReactNode;

export type AnyBlockDefinition = {
  id: string;
  name: string;
  summary: string;
  kits: readonly KitId[];
  content: z.ZodTypeAny;
  defaults: unknown;
  variants: VariantSpec;
  render: ErasedRender;
};

/** Helper so a definition keeps its literal types without repeating them. */
export function defineBlock<C extends z.ZodTypeAny, S extends VariantSpec>(
  definition: BlockDefinition<C, S>,
): BlockDefinition<C, S> & { render: ErasedRender } {
  const Component = definition.Component;
  return {
    ...definition,
    render: ({ content, variant, headingLevel }) =>
      React.createElement(Component, {
        content: content as z.infer<C>,
        variant: variant as VariantValues<S>,
        headingLevel,
      }),
  };
}

/**
 * Fill in missing axes and reject unknown values.
 *
 * Stored variants outlive the code that wrote them: an axis gets renamed, an
 * option is dropped, an old row still says `columns: 5`. Clamping to the
 * default here means the worst case is a block that looks slightly wrong rather
 * than one that throws in a server component and takes the page down with it.
 */
export function resolveVariant<S extends VariantSpec>(
  spec: S,
  stored: Record<string, unknown> | null | undefined,
): VariantValues<S> {
  const out = {} as Record<string, string | number>;
  for (const [key, axis] of Object.entries(spec)) {
    const value = stored?.[key];
    out[key] =
      (typeof value === "string" || typeof value === "number") &&
      axis.options.includes(value)
        ? value
        : axis.default;
  }
  return out as VariantValues<S>;
}

/**
 * Parse stored content, or fall back to the block's defaults.
 *
 * The renderer must never crash on bad content: a half-migrated row should cost
 * one block, not the client's whole site. `safeParse` plus defaults gives that,
 * and the boolean lets the editor show which blocks need attention rather than
 * hiding the problem.
 */
export function resolveContent<C extends z.ZodTypeAny>(
  schema: C,
  defaults: z.infer<C>,
  stored: unknown,
): { content: z.infer<C>; valid: boolean } {
  const parsed = schema.safeParse(stored);
  return parsed.success
    ? { content: parsed.data as z.infer<C>, valid: true }
    : { content: defaults, valid: false };
}

/* -------------------------------------------------------------- shared bits */

/**
 * Icons are chosen from a list, not typed in — a client cannot be asked for a
 * lucide export name, and the renderer cannot import an arbitrary string.
 */
export const ICON_NAMES = [
  "branch",
  "bolt",
  "lock",
  "chart",
  "globe",
  "boxes",
  "sparkles",
  "shield",
  "clock",
  "users",
] as const;

export const iconName = z.enum(ICON_NAMES);
export type IconName = (typeof ICON_NAMES)[number];

/**
 * The tint behind an initials avatar, for the blocks that draw people as
 * initials rather than photographs — no image requests, nothing to commission,
 * and no stock faces standing in for people who do not exist.
 *
 * A name rather than a class, and a name rather than a background and a text
 * colour as two fields: violet needs white on it where the rest need ink, and
 * two fields would let a client assemble the pairing that fails contrast and see
 * nothing wrong with it. Each block maps these to a background and a foreground
 * together.
 */
export const AVATAR_TINTS = ["lime", "sky", "coral", "violet", "cream"] as const;

export const avatarTint = z.enum(AVATAR_TINTS);
export type AvatarTint = (typeof AVATAR_TINTS)[number];

/**
 * How a wordmark is set, for the blocks that draw client names in type because
 * a demo has no logo files to fetch. Closed for the same reason icons are:
 * content that can name a class can name any class.
 *
 * The names describe the typeface treatment only, never the size. The two blocks
 * that use it size their marks differently — the logo wall uniformly, the
 * sponsor tiers by rank — so each keeps its own class map over these names.
 */
export const WORDMARK_TREATMENTS = [
  "serif",
  "mono",
  "italic",
  "lowercase",
  "tracked",
  "sans",
] as const;

export const wordmarkTreatment = z.enum(WORDMARK_TREATMENTS);
export type WordmarkTreatment = (typeof WORDMARK_TREATMENTS)[number];

/**
 * A destination the client controls. Internal path, in-page fragment or absolute
 * URL, and nothing else — `javascript:` and `data:` are the reason this is a
 * refinement rather than a plain string.
 *
 * Separate from `linkSchema` because some blocks need the destination without a
 * label: a card whose whole surface is the link takes its words from the item it
 * is showing, and the one phrase that does repeat ("Read the case study") belongs
 * to the block rather than to each of its six items.
 */
export const hrefSchema = z
  .string()
  .min(1)
  .refine(
    (value) => value.startsWith("/") || value.startsWith("#") || /^https?:\/\//.test(value),
    { message: "Links must start with /, # or http(s)://" },
  );

/** A link the client controls: where it goes, and what it says. */
export const linkSchema = z.object({
  label: z.string().min(1).max(40),
  href: hrefSchema,
});

/**
 * A call to action: either it goes somewhere, or it says what it would do.
 *
 * The schema refuses one that does neither, which puts the "nothing pretends to
 * work" rule somewhere it cannot be forgotten. The three hero and sign-off blocks
 * all have a CTA with no honest destination — no demo sells a conference ticket or
 * plays a tour that was never filmed — and the choice used to be between a link to
 * nowhere and a button that visibly does nothing. Both read as broken the moment
 * somebody presses one in front of a client.
 *
 * So a CTA with a destination renders as a link, and one without renders as a
 * control that explains itself when pressed. Content decides which by what it
 * provides, and cannot provide neither.
 */
export const ctaSchema = z
  .object({
    label: z.string().min(1).max(40),
    href: hrefSchema.optional(),
    /** Shown when there is no href. One or two sentences, in the client's voice. */
    wouldDo: z.string().min(1).max(320).optional(),
  })
  .refine((cta) => Boolean(cta.href) || Boolean(cta.wouldDo), {
    message: "A call to action needs either a destination or an explanation of what it would do",
  });

export type BlockCta = z.infer<typeof ctaSchema>;

export type BlockLink = z.infer<typeof linkSchema>;
