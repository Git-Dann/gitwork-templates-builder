import { cn } from "@/lib/utils";

/**
 * Mark is three blocks assembling into a square — the same "modularity" idea the
 * hero scene animates, so the brand and the product story rhyme.
 */
export function BlockMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden="true">
      <rect x="1" y="1" width="14" height="14" rx="4" fill="#c8f250" />
      <rect x="17" y="1" width="14" height="14" rx="4" fill="#ff5a3c" />
      <rect x="1" y="17" width="14" height="14" rx="4" fill="#3fc6e8" />
      <rect x="17" y="17" width="14" height="14" rx="4" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

export function Wordmark({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BlockMark className={tone === "light" ? "text-cream" : "text-ink"} />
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
            "whitespace-nowrap font-display text-[1.05rem] font-extrabold tracking-tight",
            tone === "light" ? "text-cream" : "text-ink",
          )}
        >
          Launch Kit
        </span>
      </span>
    </span>
  );
}
