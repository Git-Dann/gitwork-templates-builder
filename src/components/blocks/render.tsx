import type { HeadingLevel } from "@/components/blocks/heading";
import {
  resolveContent,
  resolveVariant,
  type AnyBlockDefinition,
} from "@/lib/blocks/types";

/**
 * Render a block from stored data.
 *
 * Everything unsafe about rendering user content happens here rather than in
 * twenty-two components: content that no longer matches its schema falls back
 * to the block's defaults, and a variant that names an option we have since
 * removed clamps to the default. A component therefore never has to defend
 * itself, which is what keeps the components readable.
 */
export function RenderBlock({
  definition,
  content,
  variant,
  headingLevel,
}: {
  definition: AnyBlockDefinition;
  content?: unknown;
  variant?: Record<string, unknown> | null;
  headingLevel?: HeadingLevel;
}) {
  const resolved = resolveContent(
    definition.content,
    definition.defaults,
    content ?? definition.defaults,
  );
  return definition.render({
    content: resolved.content,
    variant: resolveVariant(definition.variants, variant),
    headingLevel,
  });
}

/**
 * A block bound to its own defaults, taking only a heading level.
 *
 * The block workbench — the gallery and the demo sites — renders blocks with no
 * database behind them. Rather than have every one of those call sites hand-roll
 * the defaults, each converted block exports one of these under the name it
 * always had, so the workbench keeps working through the migration instead of
 * breaking on the first block converted and staying broken until the last.
 *
 * It is scaffolding. When the editor renders from Postgres it uses RenderBlock
 * directly, and these come out.
 */
export function withDefaults(definition: AnyBlockDefinition) {
  function BoundBlock({ headingLevel }: { headingLevel?: HeadingLevel }) {
    return <RenderBlock definition={definition} headingLevel={headingLevel} />;
  }
  BoundBlock.displayName = `Bound(${definition.name})`;
  return BoundBlock;
}
