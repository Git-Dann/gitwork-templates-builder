"use client";

import * as React from "react";

import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/**
 * Counts a figure up when it first comes into view.
 *
 * Reason: this section's whole job is the numbers, and a figure that ticks up
 * pulls the eye to it in a way static type doesn't. It runs once, only when
 * seen, and only for the numeric part — the unit ("days", "%") never animates,
 * so the value never reads as a different quantity mid-count.
 *
 * The final value is rendered on the server and is what a reduced-motion
 * visitor, a crawler, or anyone whose JS fails sees. The animation only ever
 * replaces text that is already correct.
 */
export function CountUp({
  value,
  suffix = "",
  prefix = "",
  duration = 1100,
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const [shown, setShown] = React.useState(value);
  const [armed, setArmed] = React.useState(false);

  React.useEffect(() => {
    if (reduced || armed) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        setArmed(true);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced, armed]);

  React.useEffect(() => {
    if (!armed || reduced) return;
    let raf = 0;
    let startedAt: number | null = null;

    const tick = (now: number) => {
      startedAt ??= now;
      const t = Math.min((now - startedAt) / duration, 1);
      // Ease out, so it decelerates into the real figure rather than stopping dead.
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    setShown(0);
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [armed, reduced, value, duration]);

  return (
    <span ref={ref}>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}
