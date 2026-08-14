"use client";

import * as React from "react";
import { motion, type Variants } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/**
 * Scroll reveal. Purpose: a long marketing page reads as one undifferentiated
 * wall when everything arrives at once — a short rise on entry tells the reader
 * where one idea ends and the next begins.
 *
 * The trigger is a shared scroll listener rather than `whileInView`. That was a
 * deliberate swap: with `whileInView` some elements stayed at opacity 0 after
 * being scrolled past, and variant propagation to staggered children was
 * inconsistent. Content must never depend on an animation firing, so the trigger
 * is now a plain geometry check that cannot miss, and the animation itself is
 * still Framer Motion driving an explicit `animate` state (which also propagates
 * to children reliably).
 *
 * Safety nets, in order: reduced-motion renders a plain element with no opacity
 * at all; a missing scroll event still resolves on the mount-time check; and if
 * scripts never run, the <noscript> rule in the root layout forces
 * [data-reveal] visible.
 */

const variants: Variants = {
  hidden: { opacity: 0, y: 18 },
  shown: { opacity: 1, y: 0 },
};

const EASE = [0.16, 1, 0.3, 1] as const;

// One listener for the whole page, rAF-throttled, rather than an observer per
// element. Subscribers remove themselves as soon as they have been shown.
type Subscriber = () => void;
const subscribers = new Set<Subscriber>();
let listening = false;
let frame = 0;

function flush() {
  frame = 0;
  for (const check of subscribers) check();
}

function scheduleFlush() {
  if (frame) return;
  frame = requestAnimationFrame(flush);
}

function subscribe(check: Subscriber) {
  subscribers.add(check);
  if (!listening) {
    listening = true;
    window.addEventListener("scroll", scheduleFlush, { passive: true });
    window.addEventListener("resize", scheduleFlush, { passive: true });
  }
  return () => {
    subscribers.delete(check);
  };
}

/** True once the element's top edge has come far enough up the viewport. */
function useShown(ref: React.RefObject<HTMLElement | null>, enabled: boolean) {
  const [shown, setShown] = React.useState(false);

  React.useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node) {
      setShown(true);
      return;
    }

    let done = false;
    const check = () => {
      if (done) return;
      const rect = node.getBoundingClientRect();
      // Fires when the element is inside the viewport *or* already above it, so
      // a fast or programmatic scroll can never skip past it unseen.
      if (rect.top < window.innerHeight - 48) {
        done = true;
        setShown(true);
      }
    };

    // The first check goes through the shared rAF too, rather than reading
    // layout here. Two dozen components each measuring in their own mount
    // effect is a forced reflow during hydration, right when the LCP element is
    // trying to paint; batching them into one frame reads layout once.
    const unsubscribe = subscribe(check);
    scheduleFlush();
    return unsubscribe;
  }, [ref, enabled]);

  return shown;
}

const TAGS = {
  div: motion.div,
  section: motion.section,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  span: motion.span,
};

type TagName = keyof typeof TAGS;

function useTag(as: TagName) {
  // Indexed so the JSX call site sees one concrete component type, not a union.
  return TAGS[as] as typeof motion.div;
}

export function Reveal({
  children,
  className,
  delay = 0,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  as?: TagName;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const shown = useShown(ref, !reduced);
  const MotionTag = useTag(as);
  const Tag = as;

  if (reduced) return <Tag className={className}>{children}</Tag>;

  return (
    <MotionTag
      ref={ref}
      className={className}
      data-reveal=""
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      transition={{ duration: 0.55, delay, ease: EASE }}
      variants={variants}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Staggers direct children (each wrapped in RevealItem) so sibling cards read as
 * a sequence rather than one block appearing.
 */
export function RevealGroup({
  children,
  className,
  stagger = 0.07,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  as?: TagName;
}) {
  const reduced = usePrefersReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const shown = useShown(ref, !reduced);
  const MotionTag = useTag(as);
  const Tag = as;

  if (reduced) return <Tag className={className}>{children}</Tag>;

  return (
    <MotionTag
      ref={ref}
      className={className}
      data-reveal=""
      initial="hidden"
      animate={shown ? "shown" : "hidden"}
      variants={{ hidden: {}, shown: { transition: { staggerChildren: stagger } } }}
    >
      {children}
    </MotionTag>
  );
}

export function RevealItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: TagName;
}) {
  const reduced = usePrefersReducedMotion();
  const MotionTag = useTag(as);
  const Tag = as;

  if (reduced) return <Tag className={className}>{children}</Tag>;

  // No trigger of its own — it inherits `shown` from the RevealGroup above it.
  return (
    <MotionTag
      className={className}
      data-reveal=""
      variants={variants}
      transition={{ duration: 0.5, ease: EASE }}
    >
      {children}
    </MotionTag>
  );
}
