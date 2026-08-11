import type { ComponentProps } from "react";

export type HeadingLevel = 1 | 2 | 3 | 4;

/**
 * Renders a block's top-level heading at whatever depth its host page needs.
 *
 * Hero blocks are the h1 of the page they are dropped into, which is right in a
 * real build. In the demo gallery, though, eleven blocks share one page that
 * already has an h1 and its own h2/h3 structure — so a block hero rendering an h1
 * there breaks heading order for screen-reader users navigating by heading.
 *
 * The default stays 1, so a kit gets correct semantics with no extra prop; the
 * gallery passes 4.
 */
export function BlockHeading({
  level = 1,
  ...props
}: { level?: HeadingLevel } & ComponentProps<"h1">) {
  const Tag = `h${level}` as const;
  return <Tag {...props} />;
}
