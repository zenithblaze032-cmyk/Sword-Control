import { GestureMode } from '../state/swarmStore';

export interface FormationTarget {
  tx: number;
  ty: number;
  tz: number;
  dx: number;
  dy: number;
  dz: number;
  /** How strongly the sword aligns toward (dx, dy, dz) vs its velocity vector (0..1) */
  orientWeight: number;
}

const GOLDEN_ANGLE = 2.399963229728653;

/**
 * Writes a column-major 4x4 transformation matrix directly into a Float32Array
 * aligning local +Y with unit direction (dx, dy, dz) without allocating objects.
 */
export function writeSwordMatrix(
  array: Float32Array,
  index: number,
  px: number,
  py: number,
  pz: number,
  dx: number,
  dy: number,
  dz: number,
  sx: number,
  sy: number,
  sz: number
): void {
  // Normalize direction (fallback to +Y if near zero)
  const dLen = Math.hypot(dx, dy, dz);
  let uy = 1;
  let ux = 0;
  let uz = 0;
  if (dLen > 1e-5) {
    const inv = 1 / dLen;
    ux = dx * inv;
    uy = dy * inv;
    uz = dz * inv;
  }

  // Pick a stable reference vector not parallel to U
  let rx = 0;
  let ry = 0;
  let rz = 1;
  if (Math.abs(uz) > 0.96) {
    rx = 1;
    ry = 0;
    rz = 0;
  }

  // X = normalize(U x R)
  let xx = uy * rz - uz * ry;
  let xy = uz * rx - ux * rz;
  let xz = ux * ry - uy * rx;
  const xLen = Math.hypot(xx, xy, xz) || 1;
  const invX = 1 / xLen;
  xx *= invX;
  xy *= invX;
  xz *= invX;

  // Z = X x U (unit length since X and U are orthonormal)
  const zx = xy * uz - xz * uy;
  const zy = xz * ux - xx * uz;
  const zz = xx * uy - xy * ux;

  const o = index * 16;
  array[o] = xx * sx;
  array[o + 1] = xy * sx;
  array[o + 2] = xz * sx;
  array[o + 3] = 0;

  array[o + 4] = ux * sy;
  array[o + 5] = uy * sy;
  array[o + 6] = uz * sy;
  array[o + 7] = 0;

  array[o + 8] = zx * sz;
  array[o + 9] = zy * sz;
  array[o + 10] = zz * sz;
  array[o + 11] = 0;

  array[o + 12] = px;
  array[o + 13] = py;
  array[o + 14] = pz;
  array[o + 15] = 1;
}

/**
 * Computes the desired target position & orientation for sword `i` of `count`.
 * Mutates `out` in-place to stay allocation-free inside useFrame.
 */
export function computeFormationTarget(
  mode: GestureMode,
  i: number,
  count: number,
  time: number,
  seed: number,
  handX: number,
  handY: number,
  handZ: number,
  trailX: Float32Array,
  trailY: Float32Array,
  trailZ: Float32Array,
  trailLen: number,
  out: FormationTarget
): void {
  const ratio = i / Math.max(count - 1, 1);

  switch (mode) {
    case 'PALM_LOTUS': {
      // Flat, dense radial sunburst mandala (golden inner core -> emerald outer rim)
      const cx = handX * 0.45;
      const cy = handY * 0.45;
      const ringRadius = 0.8 + Math.sqrt(ratio) * 7.8;
      const spin = time * 0.25 * (i % 2 === 0 ? 1 : -0.5);
      const angle = i * GOLDEN_ANGLE + spin;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      const wave = Math.sin(ringRadius * 1.1 - time * 2.0 + seed * 6.28) * 0.14;
      out.tx = cx + cosA * ringRadius;
      out.ty = cy + sinA * ringRadius;
      out.tz = handZ * 0.35 + (seed - 0.5) * 0.35 + wave;

      // Point strictly radially outward from center
      out.dx = cosA;
      out.dy = sinA;
      out.dz = 0;
      out.orientWeight = 0.96;
      break;
    }

    case 'SWORD_FOLLOW': {
      // Wide, sweeping murmuration/flock trailing the smoothed fingertip path
      const trailFloat = ratio * (trailLen - 1);
      const idx0 = Math.min(trailLen - 1, Math.floor(trailFloat));
      const idx1 = Math.min(trailLen - 1, idx0 + 1);
      const frac = trailFloat - idx0;

      const bx = trailX[idx0] + (trailX[idx1] - trailX[idx0]) * frac;
      const by = trailY[idx0] + (trailY[idx1] - trailY[idx0]) * frac;
      const bz = trailZ[idx0] + (trailZ[idx1] - trailZ[idx0]) * frac;

      // Broader flock spread with gentle wave instead of tight corkscrew
      const spread = 1.4 + ratio * 5.2;
      const flowAngle = ratio * 16.0 - time * 2.4 + seed * 6.28318;
      const radial = (0.25 + 0.75 * seed) * spread;

      out.tx = bx + Math.cos(flowAngle) * radial;
      out.ty = by + Math.sin(flowAngle * 0.85) * radial * 0.75;
      out.tz = bz + Math.sin(flowAngle * 0.6 + seed * 12.0) * spread * 0.5;

      // Velocity-driven alignment creates crisp swooping sword streams
      out.dx = 0;
      out.dy = 1;
      out.dz = 0;
      out.orientWeight = 0.05;
      break;
    }

    case 'FIST_VORTEX': {
      // Crisp, tightly woven spiral-band Fibonacci sphere
      const cx = handX * 0.55;
      const cy = handY * 0.55;
      const yNorm = 1 - 2 * ratio;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = i * GOLDEN_ANGLE + time * 2.1;

      const shellRadius = 3.4 + (seed - 0.5) * 0.25;
      const rx = Math.cos(theta) * radiusAtY;
      const rz = Math.sin(theta) * radiusAtY;

      out.tx = cx + rx * shellRadius;
      out.ty = cy + yNorm * shellRadius;
      out.tz = handZ * 0.4 + rz * shellRadius;

      // Tangent direction around Y-axis for woven vortex bands
      out.dx = -rz;
      out.dy = 0.12 * Math.sin(theta * 2.0);
      out.dz = rx;
      out.orientWeight = 0.85;
      break;
    }

    case 'SWORD_ARRAY': {
      // Heaven's Sword Rain: thousands of vertical swords beneath overhead Magic Circle
      const cx = handX * 0.35;
      const angle = i * GOLDEN_ANGLE + time * 0.12;
      const radial = 0.6 + Math.sqrt(ratio) * 12.5;
      const hover = Math.sin(time * 2.2 + seed * 18.0) * 0.45;

      out.tx = cx + Math.cos(angle) * radial;
      out.ty = -4.5 + seed * 9.2 + hover;
      out.tz = -1.5 + Math.sin(angle) * radial * 0.65;

      // Straight upward formation
      out.dx = 0;
      out.dy = 1;
      out.dz = 0;
      out.orientWeight = 0.94;
      break;
    }
  }
}
