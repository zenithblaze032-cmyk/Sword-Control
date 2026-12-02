export type GestureMode =
  | 'PALM_LOTUS'
  | 'SWORD_FOLLOW'
  | 'INDEX_RIBBON'
  | 'FIST_VORTEX'
  | 'SWORD_ARRAY';

export const GESTURE_LABELS: Record<
  GestureMode,
  { chinese: string; title: string; subtitle: string; keyHint: string }
> = {
  PALM_LOTUS: {
    chinese: '莲华散华',
    title: 'Radial Energy Burst Sphere',
    subtitle: 'Open Palm (5 fingers)',
    keyHint: '1',
  },
  SWORD_FOLLOW: {
    chinese: '御剑随行',
    title: 'Swirling Vortex & Swarm Follow',
    subtitle: 'Sword Mudra (2 fingers)',
    keyHint: '2',
  },
  INDEX_RIBBON: {
    chinese: '青虹贯日',
    title: 'Undulating Energy Ribbon',
    subtitle: 'Single Index Point (1 finger)',
    keyHint: '3',
  },
  FIST_VORTEX: {
    chinese: '玄元剑丸',
    title: 'Woven Spiral Energy Orb',
    subtitle: 'Closed Fist',
    keyHint: '4',
  },
  SWORD_ARRAY: {
    chinese: '万剑归宗',
    title: 'Ten Thousand Swords Return to One',
    subtitle: 'Thumb, Index & Pinky',
    keyHint: '5',
  },
};

export interface LandmarkPoint {
  x: number;
  y: number;
  z: number;
}

export interface SwarmSharedState {
  mode: GestureMode;
  targetX: number;
  targetY: number;
  targetZ: number;
  handDetected: boolean;
  webcamActive: boolean;
  handVelocity: number;
  landmarks: LandmarkPoint[] | null;
  swordCount: number;
  fps: number;
  burstTimer: number;
  avgSpeed: number;
}

/**
 * Mutable shared store read directly inside R3F's useFrame loop
 * so 30-60 Hz hand tracking updates never trigger React re-renders.
 */
export const MAX_SWORDS = 1000;

export const swarmState: SwarmSharedState = {
  mode: 'PALM_LOTUS',
  targetX: 0,
  targetY: 0,
  targetZ: 0,
  handDetected: false,
  webcamActive: false,
  handVelocity: 0,
  landmarks: null,
  swordCount: 800,
  fps: 60,
  burstTimer: 0,
  avgSpeed: 0,
};

type Listener = () => void;
const listeners = new Set<Listener>();

export function subscribeSwarmUI(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notifySwarmUI(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function setSwarmMode(nextMode: GestureMode): void {
  if (swarmState.mode === nextMode) return;
  swarmState.mode = nextMode;
  swarmState.burstTimer = 1.0;
  notifySwarmUI();
}

export function setSwordCount(count: number): void {
  const clamped = Math.max(1, Math.min(MAX_SWORDS, count));
  if (swarmState.swordCount === clamped) return;
  swarmState.swordCount = clamped;
  notifySwarmUI();
}
