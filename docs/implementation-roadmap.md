# Implementation Roadmap

A staged plan to build, verify, and polish **Swords Control**.

---

## Phase 1 — Project Scaffold & 10,000+ Instanced Swords
- **Tasks:**
  - Initialize Vite + React + TypeScript project.
  - Install `three`, `@types/three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`, `postprocessing`.
  - Build the custom low-poly merged sword `BufferGeometry`.
  - Render `12,000` instances via `THREE.InstancedMesh` on a deep dark background with `Starfield`.
  - Add `<Bloom />` post-processing and a lightweight FPS counter.
- **Done Criteria:**
  - 12,000 swords render smoothly at **60+ FPS** in Chrome/Edge with 1 instanced draw call.

---

## Phase 2 — Formation Physics & Custom Shaders
- **Tasks:**
  - Create `swarmStore.ts` (mutable ref/store) and `Float32Array` buffers (`pos`, `vel`, `seeds`).
  - Implement custom emerald-to-gold additive `ShaderMaterial` for the *Sword Qi* look.
  - Implement the 4 formation target solvers in `formations.ts`:
    1. `PALM_LOTUS` (radial expanding/rotating mandala)
    2. `SWORD_FOLLOW` (curl-noise ribbon following pointer/hand 3D target)
    3. `FIST_VORTEX` (tight spinning Fibonacci sphere)
    4. `SWORD_ARRAY` (vertical sword rain + overhead procedural `MagicCircle`)
  - Bind keyboard keys `1`–`4` and mouse pointer movement for instant testing.
- **Done Criteria:**
  - Pressing `1`–`4` smoothly morphs all 12,000 swords between all 4 formations with velocity-aligned rotation and zero stutter.

---

## Phase 3 — Webcam Hand Tracking & Gesture Control
- **Tasks:**
  - Install `@mediapipe/tasks-vision`.
  - Build `useHandTracking.ts` to acquire webcam permissions, run `HandLandmarker` on ready video frames, and handle cleanup on unmount.
  - Implement scale-invariant finger extension checks in `gestureClassifier.ts`.
  - Add One-Euro / exponential smoothing for `(x, y)` and 5-frame hysteresis debouncing for gesture transitions.
  - Build minimal `HudOverlay.tsx` (active formation label pill, sword count selector `5k / 10k / 15k / 20k`, webcam toggle, and optional corner PIP preview).
- **Done Criteria:**
  - Showing Open Palm, Two-Finger Sword Sign, Closed Fist, and Horns/3-Finger reliably switches formations in real time, and moving your hand steers the swarm with low latency.

---

## Phase 4 — Polish & Performance Tuning (Optional Enhancements)
- **Tasks:**
  - Add smooth formation transition bursts (brief radial impulse when switching modes).
  - Add a **20,000–50,000+ GPGPU mode** using `GPUComputationRenderer` if desired.
  - Add optional Web Audio API wind/hum synthesis modulated by average swarm velocity.
  - Handle edge cases: camera permission denied, dark lighting fallback warning, and automatic quality scaling if FPS drops below 45.
