/**
 * Finding, keying and overriding the text inside a rendered block.
 *
 * The kit's blocks hold their copy in module constants. That is the right shape
 * for a kit and the wrong shape for a builder, and rewriting 22 components to take
 * content props would be a week of work that also makes every block worse to read.
 * So the builder edits the rendered output instead: after a block renders, walk its
 * text nodes, key each one, and apply the document's overrides.
 *
 * The key is the part worth thinking about. An index ("the 7th text node") breaks
 * the moment a block changes shape — and several of these blocks do change shape,
 * because they are interactive: the pricing switch rewrites its prices, the agenda
 * filter drops half its rows. So the key is a structural path of tag names and
 * sibling positions from the block root down, which only changes for the subtree
 * that actually changed. An override whose path is currently absent stays in the
 * document and reappears when that shape does; it is dormant, not lost.
 */
export type TextRun = {
  /** Structural path, stable across renders that do not change the shape. */
  key: string;
  /** What the block itself renders here — the reset value. */
  original: string;
  /** What is on screen now. */
  current: string;
  /** Tag of the owning element, for labelling in the inspector. */
  tag: string;
  /** Prominence, so the inspector can lead with headings rather than fine print. */
  weight: number;
  /** Whether this run can be typed into directly on the canvas. */
  inline: boolean;
  /** Visually hidden text — real content, but only a screen reader reads it. */
  screenReaderOnly: boolean;
};

const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "SVG", "NOSCRIPT", "TEMPLATE"]);
const WEIGHTS: Record<string, number> = { H1: 6, H2: 5, H3: 4, H4: 3, BUTTON: 2, A: 2 };

function isMeaningfulText(node: Node): node is Text {
  return node.nodeType === Node.TEXT_NODE && Boolean(node.nodeValue?.trim());
}

function editable(node: Text): boolean {
  if (!isMeaningfulText(node)) return false;
  for (let el = node.parentElement; el; el = el.parentElement) {
    if (SKIP_TAGS.has(el.tagName)) return false;
    if (el.hasAttribute("data-builder-skip")) return false;
  }
  return true;
}

/** Path from the block root to this node: tag names and sibling positions. */
function pathFor(root: Element, node: Text): string {
  const parts: string[] = [];
  let current: Node | null = node;

  while (current && current !== root) {
    const parent: Node | null = current.parentNode;
    if (!parent) break;
    const siblings = Array.from(parent.childNodes).filter(
      (sibling) => sibling.nodeType === Node.ELEMENT_NODE || isMeaningfulText(sibling),
    );
    const index = siblings.indexOf(current as ChildNode);
    const name = current.nodeType === Node.TEXT_NODE ? "#t" : (current as Element).tagName;
    parts.unshift(`${name}${index}`);
    current = parent;
  }

  return parts.join("/");
}

function walk(root: Element): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      editable(node as Text) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
  });
  const found: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) found.push(node as Text);
  return found;
}

/**
 * Apply a document's overrides to a rendered block and report what is editable.
 *
 * Runs after every render and on every mutation of the block's own making, so it
 * is idempotent and does no work when nothing has changed. The first time it sees
 * an element it stashes the text the component rendered, which is what makes
 * "reset to original" possible after the visible text has been replaced.
 *
 * Only elements holding exactly one text node are marked for in-place typing.
 * Mixed content — a paragraph with a bold span inside it — is editable from the
 * inspector one run at a time instead, because committing `textContent` back to a
 * mixed element would flatten the markup.
 */
export function applyOverrides(root: Element, overrides: Record<string, string>): TextRun[] {
  const runs: TextRun[] = [];

  for (const node of walk(root)) {
    const element = node.parentElement;
    if (!element) continue;

    const key = pathFor(root, node);
    const slot = String(Array.from(element.childNodes).indexOf(node));

    const stored: Record<string, string> = element.dataset.builderOriginal
      ? JSON.parse(element.dataset.builderOriginal)
      : {};
    if (!(slot in stored)) {
      stored[slot] = node.nodeValue ?? "";
      element.dataset.builderOriginal = JSON.stringify(stored);
    }
    const original = stored[slot];

    const value = key in overrides ? overrides[key] : original;
    if (node.nodeValue !== value) node.nodeValue = value;

    // Visually hidden text cannot be clicked on the canvas, so it is inspector
    // only — but it is still content, and a caption a screen reader reads out is
    // worth being able to change.
    const screenReaderOnly = Boolean(element.closest(".sr-only"));
    const inline = element.childNodes.length === 1 && !screenReaderOnly;
    if (inline) element.dataset.builderRun = key;
    else delete element.dataset.builderRun;

    runs.push({
      key,
      original,
      current: value,
      tag: element.tagName,
      weight: screenReaderOnly ? 0 : (WEIGHTS[element.tagName] ?? 1),
      inline,
      screenReaderOnly,
    });
  }

  return runs;
}

/** Read text back out of an element that was just typed into on the canvas. */
export function readRun(element: HTMLElement): { key: string; value: string } | null {
  const key = element.dataset.builderRun;
  if (!key) return null;
  return { key, value: (element.textContent ?? "").replace(/\s+/g, " ").trim() };
}
