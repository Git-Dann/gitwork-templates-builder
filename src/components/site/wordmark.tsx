import { cn } from "@/lib/utils";

/**
 * Mark is four blocks assembling into a square — the same "modularity" idea the
 * hero scene animates, so the brand and the product story rhyme.
 *
 * Corners are nearly square to match the rest of the UI. AnimatedMark wraps this
 * for the header, where it comes apart on hover.
 */
export function BlockMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden="true">
      <rect x="1" y="1" width="14" height="14" rx="1.5" fill="#c8f250" />
      <rect x="17" y="1" width="14" height="14" rx="1.5" fill="#ff5a3c" />
      <rect x="1" y="17" width="14" height="14" rx="1.5" fill="#3fc6e8" />
      <rect x="17" y="17" width="14" height="14" rx="1.5" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

export function Wordmark({
  className,
  tone = "light",
  mark,
}: {
  className?: string;
  tone?: "light" | "dark";
  /** Swap in AnimatedMark where a hover interaction is wanted. */
  mark?: React.ReactNode;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {mark ?? <BlockMark className={tone === "light" ? "text-cream" : "text-ink"} />}
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-mono text-[0.6rem] uppercase tracking-[0.22em]",
            tone === "light" ? "text-cream/60" : "text-muted",
          )}
        >
          Gitwork
        </span>
        <span
          className={cn(
            "whitespace-nowrap font-display text-[1.1rem] font-bold tracking-[-0.01em]",
            tone === "light" ? "text-cream" : "text-ink",
          )}
        >
          Launch Kit
        </span>
      </span>
    </span>
  );
}
