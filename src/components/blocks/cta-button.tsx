import type * as React from "react";

import { DemoActionButton } from "@/components/blocks/demo-action-button";
import { Button } from "@/components/ui/button";
import type { BlockCta } from "@/lib/blocks/types";

/**
 * Renders a `ctaSchema` value: a link if it has a destination, a control that
 * explains itself if it does not.
 *
 * One component rather than the same ternary in three blocks. It stays a server
 * component — only the branch that needs a dialog reaches for the client one, so a
 * CTA with a real href ships no JavaScript at all.
 */
export function CtaButton({
  cta,
  variant,
  size = "lg",
  icon,
  className,
}: {
  cta: BlockCta;
  variant: "primary" | "outline" | "outlineLight" | "lime";
  size?: "sm" | "default" | "lg";
  icon?: React.ReactNode;
  className?: string;
}) {
  if (cta.href) {
    return (
      <Button asChild variant={variant} size={size} className={className}>
        <a href={cta.href}>
          {cta.label}
          {icon}
        </a>
      </Button>
    );
  }

  return (
    <DemoActionButton
      variant={variant}
      size={size}
      className={className}
      icon={icon}
      // Non-empty whenever href is absent: ctaSchema refuses a CTA with neither,
      // so the fallback is unreachable through a parsed block.
      wouldDo={cta.wouldDo ?? ""}
    >
      {cta.label}
    </DemoActionButton>
  );
}
