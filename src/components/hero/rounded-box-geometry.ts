import { ExtrudeGeometry, Shape } from "three";

/**
 * A rounded box built from an extruded rounded-rect profile.
 *
 * drei ships a RoundedBox, but it imports `toCreasedNormals` from three-stdlib,
 * which drags a large barrel module into the hero chunk for one function. This
 * is ~20 lines and keeps the 3D chunk to `three` core plus fiber.
 *
 * One geometry is created and shared by every block in the scene; per-block
 * variety comes from mesh scale.
 */
export function createRoundedBoxGeometry({
  size = 1,
  cornerRadius = 0.2,
  bevel = 0.06,
  curveSegments = 6,
}: {
  size?: number;
  cornerRadius?: number;
  bevel?: number;
  curveSegments?: number;
} = {}) {
  const half = size / 2 - bevel;
  const r = Math.min(cornerRadius, half);

  const shape = new Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  const geometry = new ExtrudeGeometry(shape, {
    depth: size - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments,
  });

  geometry.center();
  geometry.computeVertexNormals();
  return geometry;
}
