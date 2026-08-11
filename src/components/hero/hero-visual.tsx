"use client";

import * as React from "react";
import dynamic from "next/dynamic";

import { HeroStill } from "@/components/hero/hero-still";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

/**
 * Decides whether the hero gets WebGL at all, and when.
 *
 * LCP rules here: the still illustration is server-rendered and is what paints
 * first. The 3D chunk is only requested once the browser is idle (or after a
 * 1.2s ceiling), so it can never contend with the headline, fonts, or the still
 * for bandwidth on the critical path. It also cross-fades in rather than popping.
 *
 * Skipped entirely for reduced-motion visitors, touch devices, low-core machines
 * and anything without WebGL — see shouldRender3D. For all of them the still is
 * a genuine end state, not a fallback that never resolves.
 */
const BlockScene = dynamic(() => import("@/components/hero/block-scene"), {
  ssr: false,
  loading: () => null,
});

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

/**
 * Whether this device should get the 3D scene at all.
 *
 * Touch devices don't: the scene's whole interactive premise is leaning towards
 * the pointer, which doesn't exist without a mouse, and the cost is real —
 * measured on a throttled mobile profile, mounting it added about 2.9s of
 * main-thread blocking time and dropped the Lighthouse performance score from
 * 99 to 64. Phones get the static illustration, which is a finished piece of art
 * rather than a downgrade.
 *
 * Also skipped on machines reporting very few cores, where the same cost applies
 * without the throttling being simulated.
 */
function shouldRender3D() {
  if (typeof window === "undefined") return false;
  if (!window.matchMedia?.("(pointer: fine)").matches) return false;
  const cores = navigator.hardwareConcurrency;
  if (typeof cores === "number" && cores > 0 && cores < 4) return false;
  return supportsWebGL();
}

export function HeroVisual() {
  const reduced = usePrefersReducedMotion();
  const [mount3d, setMount3d] = React.useState(false);
  const [faded, setFaded] = React.useState(false);

  React.useEffect(() => {
    if (reduced) return;
    if (!shouldRender3D()) return;

    let cancelled = false;
    const arm = () => {
      if (!cancelled) setMount3d(true);
    };

    // requestIdleCallback where available, with a hard ceiling so browsers
    // without it still get the scene.
    const hasIdle = typeof window.requestIdleCallback === "function";
    const handle = hasIdle
      ? window.requestIdleCallback(arm, { timeout: 1200 })
      : window.setTimeout(arm, 700);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(handle);
      else window.clearTimeout(handle);
    };
  }, [reduced]);

  // Give the renderer a couple of frames to produce its first image before
  // fading the still out, so there is never a blank gap between the two.
  React.useEffect(() => {
    if (!mount3d) return;
    const timer = window.setTimeout(() => setFaded(true), 420);
    return () => window.clearTimeout(timer);
  }, [mount3d]);

  return (
    <div className="relative aspect-square w-full">
      <div
        className="absolute inset-0 transition-opacity duration-700 ease-out motion-reduce:transition-none"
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
