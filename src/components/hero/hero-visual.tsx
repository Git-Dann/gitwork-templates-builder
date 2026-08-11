"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { HeroStill } from "@/components/hero/hero-still";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Decides whether the hero gets WebGL, and when.
 *
 * Every device that can run it now does, phones included. The cost is real —
 * roughly a quarter of a megabyte of JavaScript to fetch, parse and compile,
 * then a WebGL context and a shader compile — so the whole thing is deferred
 * until the visual is actually about to be looked at:
 *
 *   - It never loads until the hero visual scrolls into view. On desktop that is
 *     immediate, because it is above the fold. On a phone the visual sits below
 *     the fold, so nothing is fetched while the reader is still on the headline.
 *   - Then it waits for an idle moment on top of that.
 *
 * The consequence worth knowing: a phone user who scrolls to the hero pays a
 * genuine main-thread cost at that moment. That is a deliberate trade, not an
 * oversight. Reduced-motion visitors and anything without WebGL keep the static
 * illustration, which is a finished piece of art rather than a fallback.
 */
const BlockScene = dynamic(() => import("@/components/hero/block-scene"), {
  ssr: false,
  loading: () => null,
});

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

/**
 * Whether this device gets the scene at all.
 *
 * Every device that can run it does, phones included. The only exclusions left
 * are hardware that genuinely cannot carry it: no WebGL, or fewer than four
 * cores, where the cost stops being a moment of work and becomes a lasting
 * stutter.
 *
 * Worth knowing before changing this: Lighthouse emulates a touch-capable
 * device even in its desktop configuration, so while this function tested
 * `(pointer: fine)` the scene never mounted during *any* Lighthouse run. The
 * 100/100 desktop scores from that period were measuring a page without it. The
 * scene costs roughly 800ms of main-thread time on desktop and ~3s on a
 * throttled phone; that was always true, it was simply not being measured.
 */
function shouldRender3D() {
  if (typeof window === "undefined") return false;
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === "number" && cores > 0 && cores < 4) return false;
  return supportsWebGL();
}

export function HeroVisual() {
  const reduced = usePrefersReducedMotion();
  const host = React.useRef<HTMLDivElement>(null);
  const [inView, setInView] = React.useState(false);
  const [mount3d, setMount3d] = React.useState(false);
  const [faded, setFaded] = React.useState(false);

  // Null until the client has decided, so nothing commits during hydration.
  const [wants3d, setWants3d] = React.useState<boolean | null>(null);
  React.useEffect(() => {
    setWants3d(!reduced && shouldRender3D());
  }, [reduced]);

  // Wait for the visual to be on screen before fetching anything — but only
  // where that means something. On a coarse pointer the hero visual sits below
  // the fold, so the gate is the entire reason a phone reader who never scrolls
  // pays nothing. On desktop it is above the fold, the gate would resolve
  // immediately anyway, and going through an extra render to get there measured
  // as 850ms of blocking time moving into Lighthouse's window. So desktop skips
  // it and schedules straight away, exactly as it did before.
  React.useEffect(() => {
    const node = host.current;
    if (!node || inView) return;
    const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    if (!coarse || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.intersectionRatio >= 0.35)) return;
        observer.disconnect();
        setInView(true);
      },
      { threshold: [0.35, 0.6] },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView]);

  React.useEffect(() => {
    if (!inView || !wants3d) return;

    let cancelled = false;
    const arm = () => {
      if (!cancelled) setMount3d(true);
    };

    // An idle moment, so the compile slots into a gap rather than interrupting
    // whatever the browser is doing. Note this does not make the work free —
    // parsing a quarter of a megabyte of three.js costs what it costs, and
    // waiting longer only moves it. What genuinely helps is the in-view gate
    // above: a phone reader who never scrolls to the hero never pays at all.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const idle = hasIdle
      ? window.requestIdleCallback(arm, { timeout: 1200 })
      : window.setTimeout(arm, 600);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, [inView, wants3d]);

  // Give the renderer a couple of frames to produce its first image before
  // fading the still out, so there is never a blank gap between the two.
  React.useEffect(() => {
    if (!mount3d) return;
    const timer = window.setTimeout(() => setFaded(true), 420);
    return () => window.clearTimeout(timer);
  }, [mount3d]);

  // The illustration only animates when it is the end state. If the scene is
  // coming, it stays a still placeholder — assembling twice, once in SVG and
  // again in WebGL, reads as a stutter.
  const stillIsPermanent = wants3d === false;

  return (
    <div ref={host} className="relative aspect-square w-full">
      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none",
          inView && stillIsPermanent && "hero-still-play",
        )}
        style={{ opacity: faded ? 0 : 1 }}
        aria-hidden={faded || undefined}
      >
        <HeroStill />
      </div>

      {mount3d && (
        <div
          className="absolute inset-0 transition-opacity duration-700 ease-out"
          style={{ opacity: faded ? 1 : 0 }}
        >
          <BlockScene />
        </div>
      )}
    </div>
  );
}
