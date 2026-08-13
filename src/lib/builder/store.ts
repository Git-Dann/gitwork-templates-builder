"use client";

import * as React from "react";

import { defaultDoc } from "@/lib/builder/presets";
import { HOUSE_THEME, type Doc, type Theme, type ThemeColors } from "@/lib/builder/types";
import { styleById, styleColors, type StyleId } from "@/lib/styles";

/**
 * Document state, undo history, and the two places a design can live.
 *
 * There is no database in this project and there is not going to be one for a
 * proof of concept, so a design persists in two ways that need no backend:
 * localStorage keeps the thing you were working on, and the URL hash carries an
 * entire document so a design can be sent to someone. That second one is the
 * feature that makes this usable for iterating with a client — a link is the
 * whole artefact.
 */
const STORAGE_KEY = "gitwork-builder-doc-v1";
const HISTORY_LIMIT = 60;

export type Action =
  | { type: "add"; block: string; at?: number }
  | { type: "remove"; id: string }
  | { type: "duplicate"; id: string }
  | { type: "move"; id: string; to: number }
  | { type: "nudge"; id: string; by: -1 | 1 }
  | { type: "setText"; id: string; key: string; value: string }
  | { type: "clearText"; id: string; key?: string }
  | { type: "setColor"; key: keyof ThemeColors; value: string }
  | { type: "setRadius"; value: number }
  | { type: "setTheme"; theme: Theme }
  | { type: "applyStyle"; id: StyleId }
  | { type: "rename"; name: string }
  | { type: "load"; doc: Doc }
  | { type: "undo" }
  | { type: "redo" };

type State = {
  doc: Doc;
  past: Doc[];
  future: Doc[];
  /** The last action kind, so successive edits of one kind coalesce into one undo. */
  lastKind?: Action["type"];
};

/** Actions that should not each land their own undo step. */
const COALESCE = new Set(["setText", "setColor", "setRadius"]);

function newId(block: string) {
  const suffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : String(Date.now()).slice(-8);
  return `${block}-${suffix}`;
}

function reduceDoc(doc: Doc, action: Action): Doc {
  switch (action.type) {
    case "add": {
      const instance = { id: newId(action.block), block: action.block, text: {} };
      const blocks = [...doc.blocks];
      blocks.splice(action.at ?? blocks.length, 0, instance);
      return { ...doc, blocks };
    }
    case "remove":
      return { ...doc, blocks: doc.blocks.filter((b) => b.id !== action.id) };
    case "duplicate": {
      const index = doc.blocks.findIndex((b) => b.id === action.id);
      if (index < 0) return doc;
      const source = doc.blocks[index];
      const blocks = [...doc.blocks];
      blocks.splice(index + 1, 0, {
        id: newId(source.block),
        block: source.block,
        text: { ...source.text },
      });
      return { ...doc, blocks };
    }
    case "move": {
      const from = doc.blocks.findIndex((b) => b.id === action.id);
      if (from < 0 || action.to < 0 || action.to >= doc.blocks.length) return doc;
      const blocks = [...doc.blocks];
      const [moved] = blocks.splice(from, 1);
      blocks.splice(action.to, 0, moved);
      return { ...doc, blocks };
    }
    case "nudge": {
      const from = doc.blocks.findIndex((b) => b.id === action.id);
      return from < 0 ? doc : reduceDoc(doc, { type: "move", id: action.id, to: from + action.by });
    }
    case "setText":
      return {
        ...doc,
        blocks: doc.blocks.map((b) =>
          b.id === action.id ? { ...b, text: { ...b.text, [action.key]: action.value } } : b,
        ),
      };
    case "clearText":
      return {
        ...doc,
        blocks: doc.blocks.map((b) => {
          if (b.id !== action.id) return b;
          if (!action.key) return { ...b, text: {} };
          const text = { ...b.text };
          delete text[action.key];
          return { ...b, text };
        }),
      };
    case "setColor":
      return {
        ...doc,
        theme: { ...doc.theme, colors: { ...doc.theme.colors, [action.key]: action.value } },
      };
    case "setRadius":
      return { ...doc, theme: { ...doc.theme, radius: action.value } };
    case "setTheme":
      return { ...doc, theme: action.theme };
    case "applyStyle": {
      // A style sets everything the builder models — the colours and the radius —
      // and keeps its id so the typography it also carries survives someone
      // editing a swatch afterwards.
      const style = styleById(action.id);
      return {
        ...doc,
        theme: {
          colors: styleColors(style, HOUSE_THEME.colors) as ThemeColors,
          radius: style.builderRadius,
          style: action.id,
        },
      };
    }
    case "rename":
      return { ...doc, name: action.name };
    case "load":
      return action.doc;
    default:
      return doc;
  }
}

function reducer(state: State, action: Action): State {
  if (action.type === "undo") {
    if (!state.past.length) return state;
    const past = [...state.past];
    const previous = past.pop()!;
    return { doc: previous, past, future: [state.doc, ...state.future].slice(0, HISTORY_LIMIT) };
  }
  if (action.type === "redo") {
    if (!state.future.length) return state;
    const [next, ...future] = state.future;
    return { doc: next, past: [...state.past, state.doc].slice(-HISTORY_LIMIT), future };
  }

  const doc = reduceDoc(state.doc, action);
  if (doc === state.doc) return state;

  // Typing a headline should be one undo step, not forty. Successive edits of the
  // same kind replace the top of the stack instead of pushing onto it.
  const coalesce =
    COALESCE.has(action.type) && state.past.length > 0 && state.lastKind === action.type;
  const past = coalesce ? state.past : [...state.past, state.doc].slice(-HISTORY_LIMIT);

  return { doc, past, future: [], lastKind: action.type };
}

export function encodeDoc(doc: Doc): string {
  const json = JSON.stringify(doc);
  // btoa cannot take non-Latin-1, and this copy is full of en dashes and pounds.
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeDoc(encoded: string): Doc | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/");
    const binary = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Doc;
    if (!parsed || !Array.isArray(parsed.blocks)) return null;
    // A document from a link is untrusted input: fill in anything missing rather
    // than letting an undefined theme reach the canvas.
    return {
      name: typeof parsed.name === "string" ? parsed.name : "Untitled page",
      kit: parsed.kit ?? "blank",
      theme: {
        colors: { ...HOUSE_THEME.colors, ...(parsed.theme?.colors ?? {}) },
        radius: Number.isFinite(parsed.theme?.radius) ? parsed.theme.radius : HOUSE_THEME.radius,
        // Documents saved before styles existed have no id; they are the house one.
        style: styleById(parsed.theme?.style as StyleId).id,
      },
      blocks: parsed.blocks
        .filter((block) => block && typeof block.block === "string")
        .map((block, index) => ({
          id: typeof block.id === "string" ? block.id : `${block.block}-${index}`,
          block: block.block,
          text: block.text && typeof block.text === "object" ? block.text : {},
        })),
    };
  } catch {
    return null;
  }
}

export function useBuilder() {
  const [state, dispatch] = React.useReducer(reducer, {
    doc: defaultDoc,
    past: [],
    future: [],
  } satisfies State);

  const [restored, setRestored] = React.useState(false);

  // A document in the URL wins over the one in storage: someone following a link
  // is asking to see that design, not to resume their own.
  React.useEffect(() => {
    const hash = window.location.hash.replace(/^#d=/, "");
    const fromHash = hash && hash !== window.location.hash ? decodeDoc(hash) : null;
    if (fromHash) {
      dispatch({ type: "load", doc: fromHash });
      setRestored(true);
      return;
    }
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const doc = decodeDoc(stored);
      if (doc) dispatch({ type: "load", doc });
    }
    setRestored(true);
  }, []);

  React.useEffect(() => {
    if (!restored) return;
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, encodeDoc(state.doc));
      } catch {
        // Storage full or blocked — the design is still in memory, and the share
        // link still works. Not worth interrupting anyone over.
      }
    }, 400);
    return () => window.clearTimeout(timer);
  }, [state.doc, restored]);

  return {
    doc: state.doc,
    dispatch,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  };
}
