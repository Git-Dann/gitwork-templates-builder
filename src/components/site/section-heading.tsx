import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  blurb,
  tone = "dark",
  align = "left",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  blurb?: React.ReactNode;
  /** "dark" = ink type on a light ground; "light" = cream type on ink. */
  tone?: "dark" | "light";
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className,
      )}
    >
      <Badge variant={tone === "dark" ? "outline" : "outlineLight"}>{eyebrow}</Badge>
      <h2
        className={cn(
          "mt-5 font-display text-3xl leading-[1.05] sm:text-4xl md:text-[2.85rem]",
          tone === "light" && "text-cream",
        )}
      >
        {title}
      </h2>
      {blurb ? (
        <p
          className={cn(
            "mt-5 text-lg leading-relaxed",
            tone === "dark" ? "text-muted" : "text-cream/70",
          )}
        >
          {blurb}
        </p>
      ) : null}
    </div>
  );
}
