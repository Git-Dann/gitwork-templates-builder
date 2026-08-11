"use client";

import { motion } from "framer-motion";

import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { BlockMark } from "@/components/site/wordmark";
import { cn } from "@/lib/utils";

/**
 * The header mark, which comes apart when you point at it.
 *
 * Reason it exists: the logo is four blocks that make a square, and the product
 * is four blocks that make a site. Hovering pulls them apart and a spring snaps
 * them back — the same idea as the hero scene, at 28px, for people who never
 * scroll. It only runs on a deliberate hover, so it is never ambient noise.
 *
 * Note `attrX`/`attrY` rather than `x`/`y`: Framer Motion reads x and y as CSS
 * transforms in pixels, which on a 32-unit viewBox scaled to 28px throws the
 * tiles right out of the frame. attrX/attrY animate the SVG attributes, so the
 * movement is in viewBox units and scales with the mark.
 */
const TILES = [
  { x: 1, y: 1, fill: "#c8f250", dx: -2.5, dy: -2.5, opacity: 1 },
  { x: 17, y: 1, fill: "#ff5a3c", dx: 2.5, dy: -2.5, opacity: 1 },
  { x: 1, y: 17, fill: "#3fc6e8", dx: -2.5, dy: 2.5, opacity: 1 },
  { x: 17, y: 17, fill: "currentColor", dx: 2.5, dy: 2.5, opacity: 0.35 },
] as const;

const spring = { type: "spring", stiffness: 460, damping: 17, mass: 0.5 } as const;

export function AnimatedMark({ className }: { className?: string }) {
  const reduced = usePrefersReducedMotion();

  if (reduced) return <BlockMark className={className} />;

  return (
    <motion.svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      aria-hidden="true"
      initial="rest"
      animate="rest"
      whileHover="apart"
    >
      {TILES.map((tile) => (
        <motion.rect
          key={`${tile.x}-${tile.y}`}
          width="14"
          height="14"
          rx="1.5"
          fill={tile.fill}
          opacity={tile.opacity}
          variants={{
            rest: { attrX: tile.x, attrY: tile.y },
            apart: { attrX: tile.x + tile.dx, attrY: tile.y + tile.dy },
          }}
          transition={spring}
        />
      ))}
    </motion.svg>
  );
}
