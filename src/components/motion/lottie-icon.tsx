"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";

type LottieComponent = React.ComponentType<{
  animationData: unknown;
  loop?: boolean;
  autoplay?: boolean;
  lottieRef?: React.MutableRefObject<{ goToAndPlay: (v: number, isFrame?: boolean) => void } | null>;
  className?: string;
  rendererSettings?: { preserveAspectRatio?: string };
  "aria-hidden"?: boolean;
}>;

/**
 * lottie-web is ~250KB of JS. Nothing on first paint needs it, so both the
 * player and the animation JSON are fetched only once the icon is actually
 * near the viewport (or hovered), and never at all for reduced-motion users —
 * they get the `fallback` element instead, which is a real static illustration
 * rather than a frozen animation.
 */
let playerPromise: Promise<LottieComponent> | null = null;
function loadPlayer() {
  playerPromise ??= import("lottie-react").then((m) => m.default as unknown as LottieComponent);
  return playerPromise;
}

const dataCache = new Map<string, Promise<unknown>>();
function loadData(src: string) {
  if (!dataCache.has(src)) {
    dataCache.set(
      src,
      fetch(src)
        .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Lottie ${r.status}`))))
        .catch(() => null),
    );
  }
  return dataCache.get(src)!;
}

export type LottieIconProps = {
  /** Path under /public, e.g. "/lottie/pick.json". */
  src: string;
  /** Static equivalent shown to reduced-motion users and before load. */
  fallback: React.ReactNode;
  className?: string;
  /**
   * loop    — plays continuously while on screen (ambient detail)
   * hover   — idles on frame 0, plays through on hover/focus of the parent group
   * trigger — plays once each time `playKey` changes (success states)
   */
  mode?: "loop" | "hover" | "trigger";
  /** Increment to replay in `trigger` mode. */
  playKey?: number;
  /** Set when the parent group is hovered/focused, for `hover` mode. */
  active?: boolean;
};

export function LottieIcon({
  src,
  fallback,
  className,
  mode = "loop",
  playKey = 0,
  active = false,
}: LottieIconProps) {
  const reduced = useReducedMotion();
  const hostRef = React.useRef<HTMLDivElement>(null);
  const lottieRef = React.useRef<{ goToAndPlay: (v: number, isFrame?: boolean) => void } | null>(null);

  const [Player, setPlayer] = React.useState<LottieComponent | null>(null);
  const [data, setData] = React.useState<unknown>(null);
  const [shouldLoad, setShouldLoad] = React.useState(false);

  // Only arm the loader when the icon is close to being seen.
  React.useEffect(() => {
    if (reduced || shouldLoad) return;
    const node = hostRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced, shouldLoad]);

  React.useEffect(() => {
    if (!shouldLoad || reduced) return;
    let alive = true;
    void Promise.all([loadPlayer(), loadData(src)]).then(([player, json]) => {
      if (!alive || !json) return;
      setPlayer(() => player);
      setData(json);
    });
    return () => {
      alive = false;
    };
  }, [shouldLoad, reduced, src]);

  // trigger mode: replay from the top whenever the key advances.
  React.useEffect(() => {
    if (mode !== "trigger" || playKey === 0) return;
    lottieRef.current?.goToAndPlay(0, true);
  }, [mode, playKey]);

  // hover mode: play through on hover, then rest on the last frame.
  React.useEffect(() => {
    if (mode !== "hover" || !active) return;
    lottieRef.current?.goToAndPlay(0, true);
  }, [mode, active]);

  const showPlayer = !reduced && Player && data;

  return (
    <div ref={hostRef} className={cn("relative", className)}>
      {showPlayer ? (
        <Player
          animationData={data}
          loop={mode === "loop"}
          autoplay={mode === "loop"}
          lottieRef={lottieRef}
          className="size-full"
          rendererSettings={{ preserveAspectRatio: "xMidYMid meet" }}
          aria-hidden
        />
      ) : (
        fallback
      )}
    </div>
  );
}
