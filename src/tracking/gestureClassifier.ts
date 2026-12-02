import { GestureMode, LandmarkPoint } from '../state/swarmStore';

function dist3D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
}

export interface ClassifiedHand {
  mode: GestureMode | null;
  anchor: LandmarkPoint;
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

  if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
    // Closed fist -> Woven Spiral Energy Orb
    mode = 'FIST_VORTEX';
    anchor = landmarks[9];
  } else if (indexUp && !middleUp && !ringUp && !pinkyUp) {
    // Single index finger point -> Undulating Energy Ribbon
    mode = 'INDEX_RIBBON';
    anchor = landmarks[8];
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
  } else if (indexUp && middleUp && ringUp && pinkyUp) {
    // Open palm -> Radial Energy Burst Sphere
    mode = 'PALM_LOTUS';
    anchor = landmarks[9];
  }

  return {
    mode,
    anchor,
    extendedFingers: {
      thumb: thumbUp,
      index: indexUp,
      middle: middleUp,
      ring: ringUp,
      pinky: pinkyUp,
    },
  };
}
