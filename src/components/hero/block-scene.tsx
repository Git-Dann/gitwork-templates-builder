"use client";

import * as React from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { AdaptiveDpr, Float, PerformanceMonitor } from "@react-three/drei";
import type { Group, Mesh } from "three";
import { MathUtils, Vector3 } from "three";

import { createRoundedBoxGeometry } from "@/components/hero/rounded-box-geometry";

/**
 * The hero object: eight blocks that make up one cube, plus a ninth sitting
 * outside it. That is the product in one image — a fixed set of parts, one of
 * which is the piece you swap for the client. It slowly turns so you read it as
 * an object, leans towards the pointer so it feels responsive, and comes apart
 * as you scroll away from the hero.
 *
 * Everything here is opt-in: the module is only ever fetched by HeroVisual after
 * first paint, and never for reduced-motion visitors.
 */

const ASSEMBLED = [
  { at: [-0.62, -0.62, -0.62], color: "#6c4cf2", scale: 1 },
  { at: [0.62, -0.62, -0.62], color: "#3fc6e8", scale: 1 },
  { at: [-0.62, 0.62, -0.62], color: "#f2ebdf", scale: 1 },
  { at: [0.62, 0.62, -0.62], color: "#ff5a3c", scale: 1 },
  { at: [-0.62, -0.62, 0.62], color: "#c8f250", scale: 1 },
  { at: [0.62, -0.62, 0.62], color: "#2a2233", scale: 1 },
  { at: [-0.62, 0.62, 0.62], color: "#ff5a3c", scale: 1 },
  { at: [0.62, 0.62, 0.62], color: "#3fc6e8", scale: 1 },
] as const;

/** The odd one out — the block being swapped in. */
const SWAP_BLOCK = { at: [2.35, 0.95, 0.35], color: "#c8f250", scale: 0.82 } as const;

type Pointer = { x: number; y: number };

function Blocks({ pointer, progress }: { pointer: React.RefObject<Pointer>; progress: React.RefObject<number> }) {
  // Two nested groups on purpose: the outer one carries the pointer lean (an
  // absolute, lerped target) and the inner one carries the continuous spin (an
  // accumulating value). Mixing both on one group makes the lean feed back into
  // the spin speed.
  const tilt = React.useRef<Group>(null);
  const spin = React.useRef<Group>(null);
  const swap = React.useRef<Mesh>(null);
  const geometry = React.useMemo(() => createRoundedBoxGeometry({ size: 1.15, cornerRadius: 0.26 }), []);

  React.useEffect(() => () => geometry.dispose(), [geometry]);

  const basis = React.useMemo(() => ASSEMBLED.map((b) => new Vector3(...b.at)), []);
  const meshes = React.useRef<(Mesh | null)[]>([]);

  useFrame((state, delta) => {
    const p = pointer.current;
    const scrolled = progress.current;

    // Pointer lean — lerped so a fast mouse flick doesn't snap the object.
    if (tilt.current) {
      tilt.current.rotation.x = MathUtils.lerp(tilt.current.rotation.x, -0.18 + p.y * 0.28, 0.05);
      tilt.current.rotation.y = MathUtils.lerp(tilt.current.rotation.y, p.x * 0.38, 0.05);
      tilt.current.rotation.z = MathUtils.lerp(tilt.current.rotation.z, p.x * -0.06, 0.05);
    }

    // Continuous slow turn, so it reads as an object rather than a picture.
    if (spin.current) spin.current.rotation.y += delta * 0.16;

    // Blocks drift apart on scroll: assembled at rest, coming apart as the
    // reader leaves the hero.
    const spread = 1 + scrolled * 1.25;
    for (let i = 0; i < basis.length; i += 1) {
      const mesh = meshes.current[i];
      if (!mesh) continue;
      mesh.position.set(basis[i].x * spread, basis[i].y * spread, basis[i].z * spread);
      mesh.rotation.y = scrolled * (i % 2 === 0 ? 0.5 : -0.5);
    }

    // The swap block eases in towards the empty slot as you scroll, then away.
    if (swap.current) {
      const t = state.clock.elapsedTime;
      swap.current.position.x = SWAP_BLOCK.at[0] - scrolled * 0.5;
      swap.current.position.y = SWAP_BLOCK.at[1] + Math.sin(t * 0.7) * 0.12;
      swap.current.rotation.y = t * 0.35;
      swap.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    }
  });

  return (
    <group ref={tilt} scale={1.02}>
      <group ref={spin}>
        {ASSEMBLED.map((block, i) => (
          <mesh
            key={i}
            ref={(node) => {
              meshes.current[i] = node;
            }}
            geometry={geometry}
            position={[block.at[0], block.at[1], block.at[2]]}
          >
            <meshStandardMaterial color={block.color} roughness={0.38} metalness={0.06} />
          </mesh>
        ))}
      </group>

      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.5}>
        <mesh
          ref={swap}
          geometry={geometry}
          scale={SWAP_BLOCK.scale}
          position={[SWAP_BLOCK.at[0], SWAP_BLOCK.at[1], SWAP_BLOCK.at[2]]}
        >
          <meshStandardMaterial
            color={SWAP_BLOCK.color}
            roughness={0.3}
            metalness={0.08}
            emissive="#4a6b12"
            emissiveIntensity={0.25}
          />
        </mesh>
      </Float>
    </group>
  );
}

export default function BlockScene() {
  const pointer = React.useRef<Pointer>({ x: 0, y: 0 });
  const progress = React.useRef(0);
  const wrapper = React.useRef<HTMLDivElement>(null);
  const [dpr, setDpr] = React.useState(1.5);
  const [visible, setVisible] = React.useState(true);

  // Pointer is read from the whole window rather than the canvas: the object
  // should acknowledge the cursor even while the reader is over the headline.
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
    const observer = new IntersectionObserver((entries) => setVisible(entries[0]?.isIntersecting ?? true), {
      threshold: 0,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={wrapper} className="size-full">
      <Canvas
        // 'never' while off screen: no GPU work for a hero nobody is looking at.
        frameloop={visible ? "always" : "never"}
        dpr={dpr}
        camera={{ position: [0, 0, 6.6], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        style={{ pointerEvents: "none" }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr(1)}
          onIncline={() => setDpr(Math.min(1.75, window.devicePixelRatio))}
        />
        <AdaptiveDpr />

        <ambientLight intensity={0.62} />
        <directionalLight position={[4.5, 6, 5]} intensity={2.1} />
        <pointLight position={[-5, -2.5, 3]} intensity={22} distance={14} color="#ff5a3c" />
        <pointLight position={[4, -3.5, -2]} intensity={18} distance={14} color="#6c4cf2" />

        <Blocks pointer={pointer} progress={progress} />
      </Canvas>
    </div>
  );
}
