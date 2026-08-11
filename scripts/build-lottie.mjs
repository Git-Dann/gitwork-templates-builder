/**
 * Authors the site's Lottie animations as plain Lottie JSON.
 *
 * Corner radii here are deliberately tiny (1–3 on a 120 canvas) to match the
 * sharpened UI. The one exception is the success disc, which is a circle by
 * intent rather than a rounded rectangle.
 *
 * Why a script rather than four checked-in blobs from a stock library: these are
 * tiny (1–3KB each), they use the exact Launch Kit palette, and when the palette
 * moves the animations move with it. Run `node scripts/build-lottie.mjs` after
 * changing a token.
 *
 * Output: public/lottie/*.json
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "lottie");

/** Palette, converted from the hex tokens in globals.css to Lottie's 0–1 floats. */
const C = {
  ink: [0.0902, 0.0706, 0.1216, 1],
  cream: [0.9843, 0.9686, 0.9412, 1],
  lime: [0.7843, 0.949, 0.3137, 1],
  coral: [1, 0.3529, 0.2353, 1],
  violet: [0.4235, 0.298, 0.949, 1],
  sky: [0.2471, 0.7765, 0.9098, 1],
};

const EASE_OUT = { i: { x: [0.16], y: [1] }, o: { x: [0.3], y: [0] } };
const EASE_IN_OUT = { i: { x: [0.42], y: [1] }, o: { x: [0.58], y: [0] } };

/** Static (non-animated) property. */
const val = (k) => ({ a: 0, k });

/** Animated property from [frame, value, ease?] tuples. */
const anim = (frames, ease = EASE_IN_OUT) => ({
  a: 1,
  k: frames.map(([t, s], idx) =>
    idx === frames.length - 1
      ? { t, s: Array.isArray(s) ? s : [s] }
      : { t, s: Array.isArray(s) ? s : [s], ...ease },
  ),
});

const doc = ({ nm, w = 120, h = 120, op = 120, layers }) => ({
  v: "5.9.6",
  fr: 60,
  ip: 0,
  op,
  w,
  h,
  nm,
  ddd: 0,
  assets: [],
  layers,
  markers: [],
});

let indCounter = 0;
const shapeLayer = ({ nm, shapes, op, p = val([60, 60, 0]), o = val(100), s = val([100, 100, 100]), r = val(0) }) => ({
  ddd: 0,
  ind: ++indCounter,
  ty: 4,
  nm,
  sr: 1,
  ks: { o, r, p, a: val([0, 0, 0]), s },
  ao: 0,
  shapes,
  ip: 0,
  op,
  st: 0,
  bm: 0,
});

/** A rounded rect + fill, wrapped in the group/transform Lottie expects. */
const roundedRect = ({ size, radius, color, position = val([0, 0]), groupTransform = {} }) => ({
  ty: "gr",
  nm: "rect-group",
  it: [
    { ty: "rc", d: 1, s: val(size), p: position, r: val(radius), nm: "rect" },
    { ty: "fl", c: color, o: val(100), r: 1, bm: 0, nm: "fill" },
    {
      ty: "tr",
      p: val([0, 0]),
      a: val([0, 0]),
      s: val([100, 100]),
      r: val(0),
      o: val(100),
      sk: val(0),
      sa: val(0),
      ...groupTransform,
    },
  ],
});

/* ---------------------------------------------------------------- 1. pick ---
   A selection outline hops between three blocks. Reads as "choose a kit".      */
function buildPick() {
  indCounter = 0;
  const OP = 180;
  const xs = [24, 60, 96];
  const blocks = ["violet", "coral", "sky"].map((tone, i) =>
    shapeLayer({
      nm: `block-${i}`,
      op: OP,
      p: val([xs[i], 68, 0]),
      shapes: [roundedRect({ size: [30, 30], radius: 2, color: val(C[tone]) })],
    }),
  );

  // The lime marker slides across, dwelling on each block.
  const marker = shapeLayer({
    nm: "marker",
    op: OP,
    p: anim(
      [
        [0, [xs[0], 68, 0]],
        [30, [xs[0], 68, 0]],
        [48, [xs[1], 68, 0]],
        [78, [xs[1], 68, 0]],
        [96, [xs[2], 68, 0]],
        [126, [xs[2], 68, 0]],
        [150, [xs[0], 68, 0]],
        [180, [xs[0], 68, 0]],
      ],
      EASE_OUT,
    ),
    shapes: [roundedRect({ size: [46, 46], radius: 3, color: val(C.lime) })],
  });

  // Small ink dot rides above the marker so the eye has something to track.
  const dot = shapeLayer({
    nm: "dot",
    op: OP,
    p: anim(
      [
        [0, [xs[0], 26, 0]],
        [30, [xs[0], 26, 0]],
        [48, [xs[1], 26, 0]],
        [78, [xs[1], 26, 0]],
        [96, [xs[2], 26, 0]],
        [126, [xs[2], 26, 0]],
        [150, [xs[0], 26, 0]],
        [180, [xs[0], 26, 0]],
      ],
      EASE_OUT,
    ),
    shapes: [roundedRect({ size: [12, 12], radius: 2, color: val(C.lime) })],
  });

  return doc({ nm: "pick", op: OP, layers: [dot, marker, ...blocks] });
}

/* ----------------------------------------------------------- 2. customise ---
   One block cycles through the palette while a slider handle tracks it.        */
function buildCustomise() {
  indCounter = 0;
  const OP = 180;

  const swatch = shapeLayer({
    nm: "swatch",
    op: OP,
    p: val([60, 46, 0]),
    r: anim([
      [0, 0],
      [60, 4],
      [120, -4],
      [180, 0],
    ]),
    shapes: [
      {
        ty: "gr",
        nm: "swatch-group",
        it: [
          { ty: "rc", d: 1, s: val([58, 58]), p: val([0, 0]), r: val(3), nm: "rect" },
          {
            ty: "fl",
            c: anim(
              [
                [0, C.violet],
                [55, C.coral],
                [110, C.lime],
                [165, C.violet],
                [180, C.violet],
              ],
              EASE_IN_OUT,
            ),
            o: val(100),
            r: 1,
            bm: 0,
            nm: "fill",
          },
          {
            ty: "tr",
            p: val([0, 0]),
            a: val([0, 0]),
            s: val([100, 100]),
            r: val(0),
            o: val(100),
            sk: val(0),
            sa: val(0),
          },
        ],
      },
    ],
  });

  const track = shapeLayer({
    nm: "track",
    op: OP,
    p: val([60, 96, 0]),
    shapes: [roundedRect({ size: [84, 8], radius: 1, color: val(C.cream), groupTransform: { o: val(28) } })],
  });

  const handle = shapeLayer({
    nm: "handle",
    op: OP,
    p: anim(
      [
        [0, [24, 96, 0]],
        [55, [60, 96, 0]],
        [110, [96, 96, 0]],
        [165, [24, 96, 0]],
        [180, [24, 96, 0]],
      ],
      EASE_IN_OUT,
    ),
    shapes: [roundedRect({ size: [22, 22], radius: 2, color: val(C.cream) })],
  });

  return doc({ nm: "customise", op: OP, layers: [handle, track, swatch] });
}

/* -------------------------------------------------------------- 3. deploy ---
   Blocks lift off the baseline one after another. Reads as "ship it".          */
function buildDeploy() {
  indCounter = 0;
  const OP = 150;

  const lift = (delay, tone, x) =>
    shapeLayer({
      nm: `lift-${delay}`,
      op: OP,
      p: anim(
        [
          [delay, [x, 90, 0]],
          [delay + 50, [x, 20, 0]],
          [delay + 51, [x, 90, 0]],
          [OP, [x, 90, 0]],
        ],
        EASE_OUT,
      ),
      o: anim(
        [
          [delay, 0],
          [delay + 7, 100],
          [delay + 42, 100],
          [delay + 50, 0],
          [OP, 0],
        ],
        EASE_OUT,
      ),
      shapes: [roundedRect({ size: [28, 28], radius: 2, color: val(C[tone]) })],
    });

  const baseline = shapeLayer({
    nm: "baseline",
    op: OP,
    p: val([60, 106, 0]),
    shapes: [roundedRect({ size: [92, 8], radius: 1, color: val(C.cream) })],
  });

  return doc({
    nm: "deploy",
    op: OP,
    layers: [lift(0, "lime", 28), lift(24, "coral", 60), lift(48, "sky", 92), baseline],
  });
}

/* ------------------------------------------------------------- 4. success ---
   Circle pops, tick draws on via a trim path. Plays once on demand.            */
function buildSuccess() {
  indCounter = 0;
  const OP = 60;

  const disc = shapeLayer({
    nm: "disc",
    op: OP,
    p: val([60, 60, 0]),
    s: anim(
      [
        [0, [0, 0, 100]],
        [16, [112, 112, 100]],
        [26, [100, 100, 100]],
        [OP, [100, 100, 100]],
      ],
      EASE_OUT,
    ),
    shapes: [roundedRect({ size: [84, 84], radius: 42, color: val(C.lime) })],
  });

  const tick = shapeLayer({
    nm: "tick",
    op: OP,
    p: val([60, 60, 0]),
    shapes: [
      {
        ty: "gr",
        nm: "tick-group",
        it: [
          {
            ty: "sh",
            d: 1,
            ks: val({
              i: [
                [0, 0],
                [0, 0],
                [0, 0],
              ],
              o: [
                [0, 0],
                [0, 0],
                [0, 0],
              ],
              v: [
                [-19, 2],
                [-6, 15],
                [19, -13],
              ],
              c: false,
            }),
            nm: "tick-path",
          },
          {
            ty: "st",
            c: val(C.ink),
            o: val(100),
            w: val(9),
            lc: 2,
            lj: 2,
            bm: 0,
            nm: "stroke",
          },
          {
            ty: "tm",
            s: val(0),
            e: anim(
              [
                [14, 0],
                [38, 100],
                [OP, 100],
              ],
              EASE_OUT,
            ),
            o: val(0),
            m: 1,
            nm: "trim",
          },
          {
            ty: "tr",
            p: val([0, 0]),
            a: val([0, 0]),
            s: val([100, 100]),
            r: val(0),
            o: val(100),
            sk: val(0),
            sa: val(0),
          },
        ],
      },
    ],
  });

  return doc({ nm: "success", op: OP, layers: [tick, disc] });
}

mkdirSync(OUT_DIR, { recursive: true });

const files = {
  "pick.json": buildPick(),
  "customise.json": buildCustomise(),
  "deploy.json": buildDeploy(),
  "success.json": buildSuccess(),
};

for (const [name, data] of Object.entries(files)) {
  const json = JSON.stringify(data);
  writeFileSync(join(OUT_DIR, name), json);
  console.log(`${name.padEnd(16)} ${(json.length / 1024).toFixed(1)}KB`);
}
