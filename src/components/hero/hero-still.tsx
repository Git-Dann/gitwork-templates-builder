import { cn } from "@/lib/utils";

/**
 * The twin of the 3D hero, drawn as isometric cubes so it sits in the same
 * visual world as the render.
 *
 * It has three jobs: the first paint on every device while the WebGL chunk is
 * still being fetched, the permanent hero for reduced-motion visitors, and —
 * the reason it animates — the permanent hero on touch devices, which never get
 * WebGL at all.
 *
 * That last case is why each cube carries `--dx`/`--dy` and an index. On a
 * coarse pointer the cubes assemble and then breathe, driven entirely by the
 * CSS in globals.css: same idea as the 3D scene, no three.js, no JavaScript,
 * and nothing to wait for after first paint. On a fine pointer the stylesheet
 * leaves it still, because there it is only a placeholder for the real scene.
 */

/** Each tone carries three shades: top face, left face, right face. */
const TONES = {
  lime: ["#daf87d", "#c8f250", "#a9d92f"],
  coral: ["#ff8069", "#ff5a3c", "#e6421f"],
  violet: ["#8b71f6", "#6c4cf2", "#5433e0"],
  sky: ["#6ed6f0", "#3fc6e8", "#24a9cb"],
  cream: ["#ffffff", "#f2ebdf", "#dbd0bd"],
  inkSoft: ["#3f3550", "#2a2233", "#1b1524"],
} as const;

type Tone = keyof typeof TONES;

const S = 58; // cube edge, in user units
const GAP = 1.36; // explosion factor between block centres
const ORIGIN = { x: 196, y: 148 };

// Isometric basis. `a` runs right-and-down, `b` left-and-down, `y` straight up.
const A = { x: 0.866 * S, y: 0.5 * S };
const B = { x: -0.866 * S, y: 0.5 * S };

type Block = { gx: number; gy: number; gz: number; tone: Tone; scale?: number };

const BLOCKS: Block[] = [
  { gx: 0, gy: 0, gz: 0, tone: "violet" },
  { gx: 1, gy: 0, gz: 0, tone: "sky" },
  { gx: 0, gy: 0, gz: 1, tone: "inkSoft" },
  { gx: 1, gy: 0, gz: 1, tone: "lime" },
  { gx: 0, gy: 1, gz: 0, tone: "cream" },
  { gx: 1, gy: 1, gz: 0, tone: "coral" },
  { gx: 0, gy: 1, gz: 1, tone: "coral" },
  { gx: 1, gy: 1, gz: 1, tone: "sky" },
  // The detached block — the piece being swapped in.
  { gx: 2.15, gy: 1.5, gz: 0.15, tone: "lime", scale: 0.78 },
];

function pt(x: number, y: number) {
  return `${x.toFixed(1)},${y.toFixed(1)}`;
}

function Cube({ block, index }: { block: Block; index: number }) {
  const k = block.scale ?? 1;
  const s = S * k;
  const a = { x: 0.866 * s, y: 0.5 * s };
  const b = { x: -0.866 * s, y: 0.5 * s };

  // Apex of the cube (top-back vertex), positioned on the exploded grid.
  const tx = ORIGIN.x + block.gx * A.x * GAP + block.gz * B.x * GAP;
  const ty = ORIGIN.y + block.gx * A.y * GAP + block.gz * B.y * GAP - block.gy * S * GAP;

  const [top, left, right] = TONES[block.tone];

  const topFace = [pt(tx, ty), pt(tx + a.x, ty + a.y), pt(tx + a.x + b.x, ty + a.y + b.y), pt(tx + b.x, ty + b.y)].join(" ");
  const leftFace = [
    pt(tx + b.x, ty + b.y),
    pt(tx + a.x + b.x, ty + a.y + b.y),
    pt(tx + a.x + b.x, ty + a.y + b.y + s),
    pt(tx + b.x, ty + b.y + s),
  ].join(" ");
  const rightFace = [
    pt(tx + a.x, ty + a.y),
    pt(tx + a.x + b.x, ty + a.y + b.y),
    pt(tx + a.x + b.x, ty + a.y + b.y + s),
    pt(tx + a.x, ty + a.y + s),
  ].join(" ");

  // Direction to fly in from: outward from the cluster's centre, so the
  // assembly reads as parts converging rather than a random scatter.
  const dx = (block.gx - block.gz) * 34 + (block.scale ? 90 : 0);
  const dy = (1 - block.gy) * 40 + 26;

  return (
    <g
      className="hero-cube"
      style={
        {
          "--dx": `${dx.toFixed(0)}px`,
          "--dy": `${dy.toFixed(0)}px`,
          "--i": index,
        } as React.CSSProperties
      }
      strokeLinejoin="round"
      strokeWidth={2}
      stroke="#17121f"
    >
      <polygon points={leftFace} fill={left} />
      <polygon points={rightFace} fill={right} />
      <polygon points={topFace} fill={top} />
    </g>
  );
}

export function HeroStill({ className }: { className?: string }) {
  // Painter's order: furthest cube first. Nearest is max((gx + gz) - gy).
  const ordered = [...BLOCKS].sort((p, q) => p.gx + p.gz - p.gy - (q.gx + q.gz - q.gy));

  return (
    <svg
      viewBox="0 0 480 430"
      className={cn("size-full", className)}
      role="img"
      aria-label="Eight coloured blocks arranged as a single cube, with a ninth block floating alongside it, ready to be swapped in."
    >
      <defs>
        <radialGradient id="hero-still-glow" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#6c4cf2" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#6c4cf2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="215" cy="215" rx="215" ry="200" fill="url(#hero-still-glow)" />
      {ordered.map((block, i) => (
        <Cube key={i} block={block} index={i} />
      ))}
    </svg>
  );
}
