"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, Float, PerformanceMonitor } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { MathUtils, Vector3 } from "three";

import { createRoundedBoxGeometry } from "@/components/hero/rounded-box-geometry";

/**
 * The hero object: eight blocks that make up one cube, plus a ninth sitting
 * outside it — a fixed set of parts, one of which is the piece you swap for the
 * client.
 *
 * Four things move, each for a reason:
 *
 *   1. On load the blocks fly in from outside the frame and lock together. The
 *      product's whole pitch is "assembled from parts you already have", and
 *      watching it happen says that faster than the headline does. It runs once.
 *   2. It turns slowly, so you read it as an object rather than a picture.
 *   3. It leans towards the pointer, and each block leans by a slightly
 *      different amount, which is what gives the cluster depth instead of
 *      looking like a flat sprite being rotated.
 *   4. It comes apart as you scroll away — back to parts, which is where the
 *      rest of the page picks up.
 *
 * Everything here is opt-in: the module is only fetched by HeroVisual once the
 * visual is on screen, and never on low-core or reduced-motion devices.
 *
 * Shading is Lambert rather than Standard. These are flat-faced blocks under a
 * hard key light — there is no roughness or metalness worth reading here, and
 * the PBR shader costs a slower compile and more per-fragment work for a
 * difference nobody can see.
 */

type BlockSpec = {
  /** Final position in the assembled cube. */
  at: readonly [number, number, number];
  /** Where it flies in from. Deliberately hand-placed, not random. */
  from: readonly [number, number, number];
  color: string;
  /** Pointer-parallax multiplier — varies per block to build depth. */
  depth: number;
};

const GAP = 0.62;


const ASSEMBLED: BlockSpec[] = [
  { at: [-GAP, -GAP, -GAP], from: [-6.5, -3.2, -5], color: "#6c4cf2", depth: 0.5 },
  { at: [GAP, -GAP, -GAP], from: [6.2, -4.4, -4.4], color: "#3fc6e8", depth: 0.45 },
  { at: [-GAP, GAP, -GAP], from: [-5.4, 5.2, -4], color: "#f2ebdf", depth: 0.55 },
  { at: [GAP, GAP, -GAP], from: [5.8, 5.6, -5.2], color: "#ff5a3c", depth: 0.5 },
  { at: [-GAP, -GAP, GAP], from: [-7.2, -1.4, 4.6], color: "#c8f250", depth: 1 },
  { at: [GAP, -GAP, GAP], from: [4.6, -6, 4.2], color: "#2a2233", depth: 0.95 },
  { at: [-GAP, GAP, GAP], from: [-4.2, 6.4, 3.8], color: "#ff5a3c", depth: 1.05 },
  { at: [GAP, GAP, GAP], from: [7, 3.4, 4.4], color: "#3fc6e8", depth: 1 },
];

/**
 * The odd one out — the block being swapped in.
 *
 * Placed up-and-right rather than straight out to the side. The canvas is
 * square, and a cube with a block beside it is a wide, short composition: it
 * left a quarter of the frame empty underneath and pushed the ninth block into
 * the right edge. On the diagonal it uses the corner that was dead space and the
 * whole group reads roughly square.
 */
const SWAP_BLOCK = { at: [1.22, 1.18, 0.3] as const, color: "#c8f250", scale: 0.8 };

const BLOCK_SIZE = 1.15;
const GROUP_SCALE = 1.02;

/**
 * How far the scene can ever reach from its centre, in world units.
 *
 * Derived rather than eyeballed, because eyeballing is what put the ninth block
 * through the edge of the frame: it only clipped at certain rotations, so it
 * looked fine in a screenshot and broken in motion. Worst case for the cube is a
 * corner block rotated 45 degrees about Y; worst case overall is the ninth
 * block, which also drifts vertically under Float.
 */
const FLOAT_SLACK = 0.4;

/** Half-diagonal for a cube spinning about one axis, and about two. */
const halfDiagonal2d = (size: number) => (size * Math.SQRT2) / 2;
const halfDiagonal3d = (size: number) => (size * Math.sqrt(3)) / 2;

const CONTENT_RADIUS =
  GROUP_SCALE *
  Math.max(
    // Cube blocks turn about Y only.
    Math.hypot(GAP, GAP) + halfDiagonal2d(BLOCK_SIZE),
    // The ninth block turns about X and Y, and drifts under Float.
    Math.hypot(SWAP_BLOCK.at[0], SWAP_BLOCK.at[1] + FLOAT_SLACK) +
      halfDiagonal3d(BLOCK_SIZE * SWAP_BLOCK.scale),
  );

const FOV = 40;

/**
 * Camera distance that fits CONTENT_RADIUS with room to spare.
 *
 * Kept tight (8%) on purpose. A generous margin guarantees no clipping but
 * retreats the camera and leaves the object small and lost in the frame, which
 * looks no better than clipping it. The composition above is what was tightened
 * instead — the ninth block sits closer in, so the whole group fits without the
 * camera having to back off.
 */
const SAFE_MARGIN = 1.08;
const CAMERA_Z =
  (CONTENT_RADIUS * SAFE_MARGIN) / Math.tan((FOV / 2) * (Math.PI / 180)) + SWAP_BLOCK.at[2];

/**
 * Resting rotation, and how far it swings either side of it.
 *
 * The spin used to run continuously, which meant it periodically presented a
 * face straight at the camera — eight blocks flattening into a 2x2 grid of
 * squares, which is the single thing that made the scene look cheap. It now
 * oscillates around a three-quarter view instead, so two faces and the tops are
 * always visible and the object always reads as solid.
 */
const YAW = { base: 0.68, swing: 0.3, period: 13 };

/** Assembly timing, in seconds. */
const FLY_IN = { duration: 1.15, stagger: 0.075 };

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

type Pointer = { x: number; y: number };

function Blocks({
  pointer,
  progress,
}: {
  pointer: React.RefObject<Pointer>;
  progress: React.RefObject<number>;
}) {
  // Two nested groups on purpose: the outer one carries the pointer lean (an
  // absolute, lerped target) and the inner one carries the continuous spin (an
  // accumulating value). Mixing both on one group makes the lean feed back into
  // the spin speed.
  const tilt = React.useRef<Group>(null);
  const spin = React.useRef<Group>(null);
  const swap = React.useRef<Mesh>(null);

  // A near-square box. The bevel is small enough to catch a highlight on the
  // edge without reading as a rounded corner — matching the rest of the UI.
  const geometry = React.useMemo(
    () => createRoundedBoxGeometry({ size: 1.15, cornerRadius: 0.05, bevel: 0.02 }),
    [],
  );
  React.useEffect(() => () => geometry.dispose(), [geometry]);

  const target = React.useMemo(() => ASSEMBLED.map((b) => new Vector3(...b.at)), []);
  const origin = React.useMemo(() => ASSEMBLED.map((b) => new Vector3(...b.from)), []);
  const meshes = React.useRef<(Mesh | null)[]>([]);
  const start = React.useRef<number | null>(null);

  useFrame((state) => {
    const p = pointer.current;
    const scrolled = progress.current;
    start.current ??= state.clock.elapsedTime;
    const since = state.clock.elapsedTime - start.current;

    if (tilt.current) {
      // Looking down on it a little more than before: seeing the top faces is
      // most of what stops a cube reading as flat squares.
      tilt.current.rotation.x = MathUtils.lerp(tilt.current.rotation.x, -0.26 + p.y * 0.22, 0.05);
      // Deliberately small on Y: a bigger value could cancel the yaw above and
      // swing the object face-on, which is what it must never do.
      tilt.current.rotation.y = MathUtils.lerp(tilt.current.rotation.y, p.x * 0.16, 0.05);
      tilt.current.rotation.z = MathUtils.lerp(tilt.current.rotation.z, p.x * -0.05, 0.05);
    }

    // Eased in as the assembly finishes, so the two motions don't fight on load.
    if (spin.current) {
      const settled = Math.min(since / (FLY_IN.duration + 0.6), 1);
      const swing = Math.sin((state.clock.elapsedTime / YAW.period) * Math.PI * 2) * YAW.swing;
      spin.current.rotation.y = YAW.base * settled + swing * settled;
    }

    const spread = 1 + scrolled * 1.35;

    for (let i = 0; i < target.length; i += 1) {
      const mesh = meshes.current[i];
      if (!mesh) continue;

      const t = MathUtils.clamp((since - i * FLY_IN.stagger) / FLY_IN.duration, 0, 1);
      const e = easeOutCubic(t);
      const spec = ASSEMBLED[i];

      // Where the block belongs right now: its slot, pushed outwards by scroll,
      // nudged by the pointer according to its depth layer.
      const tx = target[i].x * spread + p.x * 0.16 * spec.depth;
      const ty = target[i].y * spread + p.y * 0.16 * spec.depth;
      const tz = target[i].z * spread;

      mesh.position.set(
        MathUtils.lerp(origin[i].x, tx, e),
        MathUtils.lerp(origin[i].y, ty, e),
        MathUtils.lerp(origin[i].z, tz, e),
      );

      // Tumble on the way in, then hold the scroll-driven rotation.
      const tumble = (1 - e) * (i % 2 === 0 ? 2.4 : -2.1);
      mesh.rotation.set(tumble * 0.6, tumble, tumble * 0.35 + scrolled * (i % 2 ? -0.5 : 0.5));
      mesh.scale.setScalar(0.35 + 0.65 * e);
    }

    if (swap.current) {
      const t = state.clock.elapsedTime;
      const in9 = MathUtils.clamp((since - 8 * FLY_IN.stagger) / FLY_IN.duration, 0, 1);
      const e = easeOutCubic(in9);
      swap.current.position.x = MathUtils.lerp(8, SWAP_BLOCK.at[0] - scrolled * 0.5, e);
      swap.current.position.y = SWAP_BLOCK.at[1] + Math.sin(t * 0.7) * 0.12;
      swap.current.rotation.y = t * 0.4;
      swap.current.rotation.x = Math.sin(t * 0.5) * 0.22;
      swap.current.scale.setScalar(SWAP_BLOCK.scale * e);
    }
  });

  return (
    <group ref={tilt} scale={GROUP_SCALE} position={[-0.24, -0.18, 0]}>
      <group ref={spin}>
        {ASSEMBLED.map((block, i) => (
          <mesh
            key={i}
            ref={(node) => {
              meshes.current[i] = node;
            }}
            geometry={geometry}
            position={[block.from[0], block.from[1], block.from[2]]}
            scale={0.35}
          >
            <meshLambertMaterial color={block.color} />
          </mesh>
        ))}
      </group>

      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.5}>
        <mesh ref={swap} geometry={geometry} scale={0} position={[8, SWAP_BLOCK.at[1], SWAP_BLOCK.at[2]]}>
          <meshLambertMaterial color={SWAP_BLOCK.color} emissive="#3d5a0f" emissiveIntensity={0.4} />
        </mesh>
      </Float>
    </group>
  );
}

/**
 * Phones get a different renderer setup, not a different scene.
 *
 * MSAA is expensive on tile-based mobile GPUs and largely wasted here: the
 * canvas is ~300 CSS px, so rendering at the device's own pixel ratio already
 * gives edges more samples than antialiasing would. Desktop takes the opposite
 * deal — a lower pixel ratio with MSAA on, because the canvas is five times the
 * area.
 */
function rendererProfile() {
  if (typeof window === "undefined") return { dpr: 1.5, antialias: true, coarse: false };
  const coarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
  const ratio = window.devicePixelRatio || 1;
  return coarse
    ? { dpr: Math.min(ratio, 2), antialias: false, coarse: true }
    : { dpr: Math.min(ratio, 1.75), antialias: true, coarse: false };
}

export default function BlockScene() {
  const pointer = React.useRef<Pointer>({ x: 0, y: 0 });
  const progress = React.useRef(0);
  const wrapper = React.useRef<HTMLDivElement>(null);
  const profile = React.useMemo(rendererProfile, []);
  const [dpr, setDpr] = React.useState(profile.dpr);
  const [visible, setVisible] = React.useState(true);

  // Pointer is read from the whole window rather than the canvas: the object
  // should acknowledge the cursor even while the reader is over the headline.
  // On touch there is no hover, so this simply never fires and the object keeps
  // its slow turn — the scroll-driven spread is what phones interact with.
  React.useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current = {
        x: (event.clientX / window.innerWidth) * 2 - 1,
        y: -((event.clientY / window.innerHeight) * 2 - 1),
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  React.useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const node = wrapper.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        const travel = rect.height + window.innerHeight * 0.4;
        progress.current = Math.min(Math.max(-rect.top / travel, 0), 1);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  React.useEffect(() => {
    const node = wrapper.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => setVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      <Canvas
        // 'never' while off screen: no GPU work for a hero nobody is looking at.
        frameloop={visible ? "always" : "never"}
        dpr={dpr}
        camera={{ position: [0, 0, CAMERA_Z], fov: FOV }}
        gl={{
          antialias: profile.antialias,
          alpha: true,
          powerPreference: profile.coarse ? "default" : "high-performance",
        }}
        style={{ pointerEvents: "none" }}
      >
        {/* Drops resolution if the device cannot hold frame rate. This is the
            safety valve for the phones that accepted the scene but struggle
            with it. */}
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(profile.dpr)}
        />
        <AdaptiveDpr />

        {/* Low ambient and a hard key light: flat corners need a strong
            light/shadow split to read as solid. The two coloured points pick the
            palette back up in the shadows, and the lime rim from behind catches
            the top edges so the silhouette doesn't dissolve into the ink. */}
        <ambientLight intensity={0.42} />
        <directionalLight position={[4.5, 6, 5]} intensity={2.6} />
        <directionalLight position={[-2, 4, -6]} intensity={1.5} color="#c8f250" />
        <pointLight position={[-5, -2.5, 3]} intensity={24} distance={14} color="#ff5a3c" />
        <pointLight position={[4, -3.5, -2]} intensity={18} distance={14} color="#6c4cf2" />

        <Blocks pointer={pointer} progress={progress} />
      </Canvas>
    </div>
  );
}
