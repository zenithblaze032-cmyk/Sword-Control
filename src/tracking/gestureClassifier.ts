import { GestureMode, LandmarkPoint } from '../state/swarmStore';

function dist3D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export interface ClassifiedHand {
  mode: GestureMode | null;
  anchor: LandmarkPoint;
  ribbonDirection?: 1 | -1;
  extendedFingers: {
    thumb: boolean;
    index: boolean;
    middle: boolean;
    ring: boolean;
    pinky: boolean;
  };
}

/**
 * Classifies MediaPipe's 21 hand landmarks into a Sword Control GestureMode
 * using scale-invariant wrist-to-tip vs wrist-to-PIP ratios.
 */
export function classifyHandGesture(landmarks: LandmarkPoint[]): ClassifiedHand {
  const wrist = landmarks[0];

  const indexUp = dist3D(landmarks[8], wrist) > dist3D(landmarks[6], wrist) * 1.06;
  const middleUp = dist3D(landmarks[12], wrist) > dist3D(landmarks[10], wrist) * 1.06;
  const ringUp = dist3D(landmarks[16], wrist) > dist3D(landmarks[14], wrist) * 1.06;
  const pinkyUp = dist3D(landmarks[20], wrist) > dist3D(landmarks[18], wrist) * 1.06;
  const thumbUp = dist3D(landmarks[4], landmarks[17]) > dist3D(landmarks[2], landmarks[17]) * 1.12;

  let mode: GestureMode | null = null;
  let anchor: LandmarkPoint = landmarks[9]; // Middle MCP (stable palm center)
  let ribbonDirection: 1 | -1 | undefined;

  if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
    // Lateral sword-grip fist (knuckles stacked vertically/laterally as if holding a sword) -> Sovereign Giant Blade
    const knuckleDx = Math.abs(landmarks[5].x - landmarks[17].x);
    const knuckleDy = Math.abs(landmarks[5].y - landmarks[17].y);
    if (knuckleDy > knuckleDx * 1.15) {
      mode = 'SOVEREIGN_BLADE';
    } else {
      // Closed fist -> Woven Spiral Energy Orb
      mode = 'FIST_VORTEX';
    }
    anchor = landmarks[9];
  } else if (indexUp && middleUp && !ringUp && !pinkyUp) {
    // Two-finger sword mudra (Jian Jue) -> Swirling Vortex & Swarm Follow
    mode = 'SWORD_FOLLOW';
    anchor = landmarks[8]; // Index tip for precise pointing
  } else if (
    (thumbUp && indexUp && pinkyUp && !middleUp && !ringUp) ||
    (indexUp && pinkyUp && !middleUp && !ringUp) ||
    (indexUp && middleUp && ringUp && !pinkyUp)
  ) {
    // Thumb, Index & Pinky (Rock-on / Spider-Man) -> Ascending Swords & Golden Halo
    mode = 'SWORD_ARRAY';
    anchor = landmarks[9];
  } else if (thumbUp && indexUp && !middleUp && !ringUp && !pinkyUp) {
    // Finger Gun (Thumb + Index) -> Tornado / Sky-Piercing Pillar
    mode = 'TORNADO_PILLAR';
    anchor = landmarks[8];
  } else if (
    middleUp &&
    ringUp &&
    pinkyUp &&
    dist3D(landmarks[4], landmarks[8]) < Math.max(dist3D(wrist, landmarks[9]), 0.001) * 0.45
  ) {
    // OK Sign (Thumb-Index pinch + 3 fingers up) -> Bagua Shield Dome
    mode = 'BAGUA_DOME';
    anchor = landmarks[9];
  } else if (indexUp && middleUp && ringUp && pinkyUp) {
    // Check if all 4 fingers are held together & hand is facing left or right -> Energy Ribbon
    const palmSize = Math.max(dist3D(wrist, landmarks[9]), 0.001);
    const fingerSpread =
      (dist3D(landmarks[8], landmarks[12]) +
        dist3D(landmarks[12], landmarks[16]) +
        dist3D(landmarks[16], landmarks[20])) /
      3;
    const dx = landmarks[12].x - wrist.x;
    const dy = landmarks[12].y - wrist.y;
    const isHorizontal = Math.abs(dx) > Math.abs(dy) * 0.85;

    if (fingerSpread < palmSize * 0.58 && isHorizontal) {
      mode = 'INDEX_RIBBON';
      anchor = landmarks[12];
      // Mirrored webcam: smaller x = right side of screen (+1), larger x = left side (-1)
      ribbonDirection = dx < 0 ? 1 : -1;
    } else if (!thumbUp) {
      // 4 Fingers (Thumb Tucked) -> Lotus Orbit
      mode = 'LOTUS_ORBIT';
      anchor = landmarks[9];
    } else {
      // Open palm (all 5) -> Radial Energy Burst Sphere
      mode = 'PALM_LOTUS';
      anchor = landmarks[9];
    }
  }

  return {
    mode,
    anchor,
    ribbonDirection,
    extendedFingers: {
      thumb: thumbUp,
      index: indexUp,
      middle: middleUp,
      ring: ringUp,
      pinky: pinkyUp,
    },
  };
}
