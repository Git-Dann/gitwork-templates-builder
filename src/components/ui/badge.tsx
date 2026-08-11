import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border-2 font-mono text-[0.7rem] font-medium uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        ink: "border-ink bg-ink text-cream",
        lime: "border-ink bg-lime text-ink",
        coral: "border-ink bg-coral text-ink",
        violet: "border-violet-deep bg-violet text-white",
        outline: "border-ink/25 bg-transparent text-muted",
        outlineLight: "border-cream/30 bg-transparent text-cream/80",
      },
      size: {
        default: "px-3 py-1",
        sm: "px-2.5 py-0.5 text-[0.65rem]",
      },
    },
    defaultVariants: { variant: "ink", size: "default" },
  },
);

export function Badge({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant, size }), className)} {...props} />;
}

export { badgeVariants };
