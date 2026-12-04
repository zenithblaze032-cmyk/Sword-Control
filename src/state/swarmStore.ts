export type GestureMode =
  | 'PALM_LOTUS'
  | 'SWORD_FOLLOW'
  | 'INDEX_RIBBON'
  | 'FIST_VORTEX'
  | 'SWORD_ARRAY'
  | 'SOVEREIGN_BLADE'
  | 'TORNADO_PILLAR'
  | 'BAGUA_DOME'
  | 'LOTUS_ORBIT';

export const GESTURE_LABELS: Record<
  GestureMode,
  { chinese: string; title: string; subtitle: string; keyHint: string }
> = {
  PALM_LOTUS: {
    chinese: '莲华盛放',
    title: 'Radial Energy Burst Sphere',
    subtitle: 'Open Palm (5 fingers)',
    keyHint: '1',
  },
  SWORD_FOLLOW: {
    chinese: '剑舞追星',
    title: 'Blade Surge',
    subtitle: 'Sword Mudra (2 fingers)',
    keyHint: '2',
  },
  INDEX_RIBBON: {
    chinese: '能量纹龙',
    title: 'Energy Ribbon',
    subtitle: 'Single Index Point (1 finger)',
    keyHint: '3',
  },
  FIST_VORTEX: {
    chinese: '龙息 spiral',
    title: 'Dragon Orb',
    subtitle: 'Closed Fist',
    keyHint: '4',
  },
  SWORD_ARRAY: {
    chinese: '千军万剑',
    title: 'Sword Storm',
    subtitle: 'Thumb, Index & Pinky',
    keyHint: '5',
  },
  SOVEREIGN_BLADE: {
    chinese: '万剑合一',
    title: 'Sovereign Giant Blade',
    subtitle: 'Press 6 / Mega Sword',
    keyHint: '6',
  },
  TORNADO_PILLAR: {
    chinese: '剑气冲霄',
    title: 'Tornado Pillar',
    subtitle: 'Press 7 / Sky-Piercing Vortex',
    keyHint: '7',
  },
  BAGUA_DOME: {
    chinese: '八卦剑盾',
    title: 'Eight-Trigram Shield Dome',
    subtitle: 'Press 8 / Bagua Barrier',
    keyHint: '8',
  },
  LOTUS_ORBIT: {
    chinese: '星罗棋布',
    title: 'Lotus Orbit',
    subtitle: 'Press 9 / Armillary Rings',
    keyHint: '9',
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
  doubleHandMode: boolean;
  zenMode: boolean;
  lockMode: boolean;
  lockScale: number;
  lockGap: number;
  lockSpin: number;
  bladeSurgeLocked: boolean;
  ribbonDirection: 1 | -1;
  secondHandDetected: boolean;
  secondHandX: number;
  secondHandY: number;
  secondHandZ: number;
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
  doubleHandMode: false,
  zenMode: true,
  lockMode: false,
  lockScale: 1.0,
  lockGap: 1.0,
  lockSpin: 1.0,
  bladeSurgeLocked: false,
  ribbonDirection: 1,
  secondHandDetected: false,
  secondHandX: 0,
  secondHandY: 0,
  secondHandZ: 0,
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

export function toggleDoubleHandMode(): void {
  swarmState.doubleHandMode = !swarmState.doubleHandMode;
  swarmState.burstTimer = 0.7;
  notifySwarmUI();
}

export function toggleZenMode(): void {
  swarmState.zenMode = !swarmState.zenMode;
  notifySwarmUI();
}

export function toggleLockMode(): void {
  swarmState.lockMode = !swarmState.lockMode;
  if (!swarmState.lockMode) {
    swarmState.lockScale = 1.0;
    swarmState.lockGap = 1.0;
    swarmState.lockSpin = 1.0;
  }
  notifySwarmUI();
}

export function toggleBladeSurgeLock(): void {
  swarmState.bladeSurgeLocked = !swarmState.bladeSurgeLocked;
  if (swarmState.bladeSurgeLocked && swarmState.mode !== 'SWORD_FOLLOW') {
    swarmState.mode = 'SWORD_FOLLOW';
    swarmState.burstTimer = 1.0;
  }
  notifySwarmUI();
}
