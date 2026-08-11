import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

/**
 * The house button. The offset "hard shadow" that collapses on press is the
 * whole interaction language of the site — it makes buttons feel like physical
 * keys, and it reads as a press even with animation disabled.
 */
const buttonVariants = cva(
  [
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full",
    "font-sans font-semibold tracking-tight",
    "transition-[transform,box-shadow,background-color,color] duration-150 ease-out",
    "disabled:pointer-events-none disabled:opacity-50",
    "[&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: [
          "bg-ink text-cream border-2 border-ink shadow-hard-sm",
          "hover:-translate-y-0.5 hover:shadow-hard hover:bg-ink-soft",
          "active:translate-y-0 active:shadow-none",
        ].join(" "),
        lime: [
          "bg-lime text-ink border-2 border-ink shadow-hard-sm",
          "hover:-translate-y-0.5 hover:shadow-hard hover:bg-lime-deep",
          "active:translate-y-0 active:shadow-none",
        ].join(" "),
        coral: [
          "bg-coral text-ink border-2 border-ink shadow-hard-sm",
          "hover:-translate-y-0.5 hover:shadow-hard hover:bg-coral-deep hover:text-cream",
          "active:translate-y-0 active:shadow-none",
        ].join(" "),
        outline: [
          "bg-transparent text-ink border-2 border-ink",
          "hover:bg-ink hover:text-cream",
        ].join(" "),
        outlineLight: [
          "bg-transparent text-cream border-2 border-cream/45",
          "hover:bg-cream hover:text-ink hover:border-cream",
        ].join(" "),
        ghost: "text-ink hover:bg-ink/8",
        ghostLight: "text-cream hover:bg-cream/12",
      },
      size: {
        sm: "h-9 px-4 text-sm [&_svg]:size-4",
        default: "h-11 px-6 text-[0.95rem] [&_svg]:size-4",
        lg: "h-14 px-8 text-base md:text-lg [&_svg]:size-5",
        icon: "size-10 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, asChild = false, ...props },
  ref,
) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
  );
});

export { buttonVariants };
