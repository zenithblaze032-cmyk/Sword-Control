import { GestureMode, LandmarkPoint } from '../state/swarmStore';

function dist2D(a: LandmarkPoint, b: LandmarkPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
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

  const indexUp = dist2D(landmarks[8], wrist) > dist2D(landmarks[6], wrist) * 1.08;
  const middleUp = dist2D(landmarks[12], wrist) > dist2D(landmarks[10], wrist) * 1.08;
  const ringUp = dist2D(landmarks[16], wrist) > dist2D(landmarks[14], wrist) * 1.08;
  const pinkyUp = dist2D(landmarks[20], wrist) > dist2D(landmarks[18], wrist) * 1.08;
  const thumbUp = dist2D(landmarks[4], landmarks[17]) > dist2D(landmarks[2], landmarks[17]) * 1.15;

  let mode: GestureMode | null = null;
  let anchor: LandmarkPoint = landmarks[9]; // Middle MCP (stable palm center)

  if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
    // Closed fist -> tight defensive vortex sphere
    mode = 'FIST_VORTEX';
    anchor = landmarks[9];
  } else if (indexUp && middleUp && !ringUp && !pinkyUp) {
    // Two-finger sword sign (Jianzhi) -> follow stream
    mode = 'SWORD_FOLLOW';
    anchor = landmarks[8]; // Index tip for precise pointing
  } else if (
    (indexUp && pinkyUp && !middleUp && !ringUp) ||
    (indexUp && middleUp && ringUp && !pinkyUp)
  ) {
    // Horns / 3-finger -> Heaven's Sword Array + Magic Circle
    mode = 'SWORD_ARRAY';
    anchor = landmarks[9];
  } else if (indexUp && middleUp && ringUp && pinkyUp) {
    // Open palm -> Radial Lotus Mandala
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
