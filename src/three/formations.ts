import { GestureMode, swarmState } from '../state/swarmStore';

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

  if (swarmState.doubleHandMode && i % 2 === 1) {
    handX = swarmState.secondHandDetected ? swarmState.secondHandX : -handX;
    handY = swarmState.secondHandDetected ? swarmState.secondHandY : handY;
    handZ = swarmState.secondHandDetected ? swarmState.secondHandZ : handZ;
  }

  if (swarmState.lockMode) {
    time = time * swarmState.lockSpin;
  }

  switch (mode) {
    case 'PALM_LOTUS': {
      // 3D Radial Energy Burst Sphere: every particle points radially outward from center
      const cx = handX * 0.45;
      const cy = handY * 0.45;
      const cz = handZ * 0.35;
      const yNorm = 1 - 2 * ratio;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const theta = i * GOLDEN_ANGLE + time * 0.18;

      const rx = Math.cos(theta) * radiusAtY;
      const ry = yNorm;
      const rz = Math.sin(theta) * radiusAtY;

      const pulse = Math.sin(time * 2.2 + seed * 6.28318) * 0.18;
      const sphereRadius = 1.4 + Math.pow(seed, 0.65) * 3.6 + pulse;

      out.tx = cx + rx * sphereRadius;
      out.ty = cy + ry * sphereRadius;
      out.tz = cz + rz * sphereRadius;

      // Point strictly radially outward from the exact center of the sphere
      out.dx = rx;
      out.dy = ry;
      out.dz = rz;
      out.orientWeight = 0.96;
      break;
    }

    case 'SWORD_FOLLOW': {
      // Swirling Vortex & Swarm Follow around the smoothed fingertip path
      const trailFloat = ratio * (trailLen - 1);
      const idx0 = Math.min(trailLen - 1, Math.floor(trailFloat));
      const idx1 = Math.min(trailLen - 1, idx0 + 1);
      const frac = trailFloat - idx0;

      const bx = trailX[idx0] + (trailX[idx1] - trailX[idx0]) * frac;
      const by = trailY[idx0] + (trailY[idx1] - trailY[idx0]) * frac;
      const bz = trailZ[idx0] + (trailZ[idx1] - trailZ[idx0]) * frac;

      // Counter-clockwise concentric vortex ring with hollow center + flocking trail
      const ringRadius = 1.5 + ratio * 4.6;
      const vortexAngle = ratio * 18.0 + time * 2.6 + seed * 6.28318;
      const cosV = Math.cos(vortexAngle);
      const sinV = Math.sin(vortexAngle);

      out.tx = bx + cosV * ringRadius;
      out.ty = by + sinV * ringRadius * 0.82;
      out.tz = bz + Math.sin(vortexAngle * 0.5 + seed * 10.0) * 1.1;

      // Tangential counter-clockwise orientation blended with velocity
      out.dx = -sinV;
      out.dy = cosV * 0.82;
      out.dz = 0;
      out.orientWeight = 0.35;
      break;
    }

    case 'INDEX_RIBBON': {
      // Undulating Energy Ribbon stretching horizontally across the monitor
      const dir = swarmState.ribbonDirection;
      const xSpan = (ratio - 0.5) * 24.0 * dir;
      const wavePhase = xSpan * 0.45 - time * 3.2 * dir + handX * 0.35;
      const primaryWave = Math.sin(wavePhase) * (1.4 + Math.abs(handX) * 0.15);
      const secondaryWave = Math.cos(xSpan * 0.25 + time * 1.8) * 0.55;

      // Dense luminous spine in center, looser emerald streaks along upper/lower edges
      const edgeSpread = (seed - 0.5) * 2.6;
      const spineTightness = seed < 0.45 ? 0.35 : 1.0;

      out.tx = xSpan + handX * 0.25;
      out.ty = handY * 0.55 + primaryWave + secondaryWave + edgeSpread * spineTightness;
      out.tz = handZ * 0.3 + Math.sin(wavePhase * 0.7 + seed * 6.28) * 0.9;

      // Flow tangentially along the undulating ribbon
      const slope = Math.cos(wavePhase) * 0.65;
      out.dx = dir;
      out.dy = slope * dir;
      out.dz = 0;
      out.orientWeight = 0.55;
      break;
    }

    case 'FIST_VORTEX': {
      // Woven Spiral Energy Orb: particles fold flat onto sphere along interlocking S-curve bands
      const cx = handX * 0.55;
      const cy = handY * 0.55;
      const yNorm = 1 - 2 * ratio;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - yNorm * yNorm));
      const bandOffset = Math.sin(yNorm * Math.PI * 2.0) * 0.85;
      const theta = i * GOLDEN_ANGLE + time * 2.2 + bandOffset;

      const shellRadius = 3.2 + (seed - 0.5) * 0.18;
      const rx = Math.cos(theta) * radiusAtY;
      const rz = Math.sin(theta) * radiusAtY;

      out.tx = cx + rx * shellRadius;
      out.ty = cy + yNorm * shellRadius;
      out.tz = handZ * 0.4 + rz * shellRadius;

      // Tangent direction along interlocking diagonal S-curve bands
      out.dx = -rz;
      out.dy = 0.35 * Math.cos(yNorm * Math.PI * 2.0 + theta * 0.5);
      out.dz = rx;
      out.orientWeight = 0.9;
      break;
    }

    case 'SWORD_ARRAY': {
      // Heaven's Sword Rain: vertical swords moving through a rotating radial field,
      // spread wider apart for clear separation.
      const cx = handX * 0.35;
      const angle = i * GOLDEN_ANGLE + time * 0.12;
      const radial = 0.9 + Math.sqrt(ratio) * 16.5;
      const hover = Math.sin(time * 2.2 + seed * 18.0) * 0.45;

      out.tx = cx + Math.cos(angle) * radial;
      out.ty = -4.5 + seed * 9.2 + hover;
      out.tz = -1.5 + Math.sin(angle) * radial * 0.7;

      // Straight upward formation
      out.dx = 0;
      out.dy = 1;
      out.dz = 0;
      out.orientWeight = 0.94;
      break;
    }

    case 'SOVEREIGN_BLADE': {
      // Sovereign Giant Blade (万剑合一): all swords converge into one colossal greatsword
      // following the hand/cursor.
      const sway = Math.sin(time * 1.4) * 0.12;
      let lx = 0;
      let ly = 0;
      let lz = 0;

      if (ratio < 0.08) {
        // Hilt / Pommel
        const hRatio = ratio / 0.08;
        lx = Math.cos(i * 2.4) * 0.28;
        ly = -5.5 + hRatio * 2.2;
        lz = Math.sin(i * 2.4) * 0.28;
      } else if (ratio < 0.2) {
        // Crossguard
        const gRatio = (ratio - 0.08) / 0.12;
        lx = (gRatio - 0.5) * 4.6;
        ly = -3.2 + Math.cos((gRatio - 0.5) * Math.PI) * 0.35;
        lz = Math.sin(i * 1.7) * 0.35;
      } else {
        // Massive tapering blade body & tip
        const bRatio = (ratio - 0.2) / 0.8;
        const width = (1.0 - Math.pow(bRatio, 1.4)) * 1.15;
        const side = i % 2 === 0 ? 1 : -1;
        lx = side * width * (0.25 + 0.75 * seed);
        ly = -2.9 + bRatio * 10.5;
        lz = (seed - 0.5) * 0.45 * (1.0 - bRatio * 0.6);
      }

      // Apply subtle tilt around Z
      const cosS = Math.cos(sway);
      const sinS = Math.sin(sway);
      out.tx = handX * 0.75 + lx * cosS - ly * sinS;
      out.ty = handY * 0.75 + lx * sinS + ly * cosS;
      out.tz = handZ * 0.6 + lz;

      out.dx = -sinS;
      out.dy = cosS;
      out.dz = 0;
      out.orientWeight = 0.98;
      break;
    }

    case 'TORNADO_PILLAR': {
      // Tornado / Sky-Piercing Pillar (剑气冲霄):
      // A tall, narrow vertical vortex spiraling upward from the floor to the sky, widening at the top
      const heightRatio = ratio;
      const y = -5.5 + heightRatio * 11.5;
      const radius = 0.6 + Math.pow(heightRatio, 1.35) * 4.2 + seed * 0.35;
      const spinSpeed = 3.8 - heightRatio * 1.4;
      const angle = heightRatio * Math.PI * 10.0 - time * spinSpeed + seed * 1.2;

      const tx = Math.cos(angle) * radius;
      const tz = Math.sin(angle) * radius;

      out.tx = handX * 0.65 + tx;
      out.ty = handY * 0.4 + y;
      out.tz = handZ * 0.5 + tz;

      // Spiral upward tangent
      out.dx = -Math.sin(angle) * radius;
      out.dy = 2.6;
      out.dz = Math.cos(angle) * radius;
      out.orientWeight = 0.92;
      break;
    }

    case 'BAGUA_DOME': {
      // Bagua / Eight-Trigram Shield Dome (八卦剑盾):
      // Rotating protective hemisphere with alternating counter-rotating rings
      const ringCount = 4;
      const ringIdx = i % ringCount;
      const ringRatio = (ringIdx + 0.45) / ringCount;
      const spinDir = ringIdx % 2 === 0 ? 1 : -1;
      const spinSpeed = (0.7 + (ringCount - ringIdx) * 0.28) * spinDir;
      const theta = ratio * Math.PI * 2 * 13 + time * spinSpeed;
      const phi = ringRatio * (Math.PI * 0.48); // Hemisphere from apex to rim
      const radius = 5.4 + Math.sin(time * 2.0 + ringIdx) * 0.18;

      const sinPhi = Math.sin(phi);
      const lx = Math.cos(theta) * sinPhi * radius;
      const ly = Math.sin(theta) * sinPhi * radius;
      const lz = Math.cos(phi) * radius - 1.2;

      out.tx = handX * 0.65 + lx;
      out.ty = handY * 0.65 + ly;
      out.tz = handZ * 0.5 + lz;

      // Point radially outward from dome center
      out.dx = lx;
      out.dy = ly;
      out.dz = lz + 1.2;
      out.orientWeight = 0.95;
      break;
    }

    case 'LOTUS_ORBIT': {
      // Lotus Orbit / Constellation (星罗棋布):
      // Multiple smaller sword rings orbiting each other like an armillary sphere
      const orbitCount = 6;
      const orbitIdx = i % orbitCount;
      const orbitPhase = (orbitIdx / orbitCount) * Math.PI * 2;
      const ringRadius = 2.6 + (orbitIdx % 3) * 1.1;
      const angle = ratio * Math.PI * 2 * 11 + time * (1.2 + orbitIdx * 0.22) * (orbitIdx % 2 === 0 ? 1 : -1);

      // Base circle in XY
      const cx = Math.cos(angle) * ringRadius;
      const cy = Math.sin(angle) * ringRadius;

      // Tangent direction in XY
      const tx0 = -Math.sin(angle);
      const ty0 = Math.cos(angle);

      // Tilt each ring uniquely in 3D
      const tiltX = orbitPhase + time * 0.35;
      const tiltY = orbitPhase * 0.7 - time * 0.25;
      const cosX = Math.cos(tiltX);
      const sinX = Math.sin(tiltX);
      const cosY = Math.cos(tiltY);
      const sinY = Math.sin(tiltY);

      // Rotate position by X then Y
      const y1 = cy * cosX;
      const z1 = cy * sinX;
      const rx = cx * cosY + z1 * sinY;
      const ry = y1;
      const rz = -cx * sinY + z1 * cosY;

      // Rotate tangent by X then Y
      const dy1 = ty0 * cosX;
      const dz1 = ty0 * sinX;
      const rdx = tx0 * cosY + dz1 * sinY;
      const rdy = dy1;
      const rdz = -tx0 * sinY + dz1 * cosY;

      out.tx = handX * 0.65 + rx;
      out.ty = handY * 0.65 + ry;
      out.tz = handZ * 0.5 + rz;

      out.dx = rdx;
      out.dy = rdy;
      out.dz = rdz;
      out.orientWeight = 0.9;
      break;
    }
  }

  if (swarmState.lockMode) {
    const cx = handX * 0.7;
    const cy = handY * 0.7;
    const cz = handZ * 0.55;
    const totalScale = swarmState.lockScale * (0.7 + 0.3 * swarmState.lockGap);
    out.tx = cx + (out.tx - cx) * totalScale;
    out.ty = cy + (out.ty - cy) * totalScale;
    out.tz = cz + (out.tz - cz) * totalScale;
  }
}
