"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether the visitor has asked their OS to reduce motion.
 *
 * This exists instead of Framer Motion's `useReducedMotion` because that hook
 * returns `null` on its first render and does not always schedule a re-render
 * when it resolves — so a component that *branches* on it during render (rather
 * than reading it inside an effect) can silently keep the animated path forever.
 * That is exactly what happened here: scroll reveals stayed at opacity 0 for
 * reduced-motion visitors.
 *
 * useSyncExternalStore gives a value that is correct on the first client render
 * and updates if the OS setting changes mid-session.
 */
const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const list = window.matchMedia(QUERY);
  list.addEventListener("change", onChange);
  return () => list.removeEventListener("change", onChange);
}

function getSnapshot() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(QUERY).matches;
}

// The server cannot know the preference, so it renders the animated markup. The
// stylesheet rule on [data-reveal] covers the gap before hydration resolves.
const getServerSnapshot = () => false;

export function usePrefersReducedMotion() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
