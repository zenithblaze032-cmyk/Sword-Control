# Architecture Overview

## 1. High-Level Pipeline

To maintain a steady 60+ FPS while tracking a live webcam feed and updating 10,000+ 3D objects every frame, the application is split into two decoupled loops that communicate through a **mutable shared store** (never React `useState`):

```text
+-------------------+       ~30-60 Hz       +------------------------+
|  Webcam <video>   | --------------------> | MediaPipe HandLandmarker|
+-------------------+                       +------------------------+
                                                        |
                                            21 3D Landmarks + Confidence
                                                        v
                                            +------------------------+
                                            | Gesture Classifier &   |
                                            | Smoothing (One-Euro /  |
                                            | Exponential Lerp)      |
                                            +------------------------+
                                                        |
                                         Writes to mutable ref/store
                                                        v
+-------------------+     60-120 Hz         +------------------------+
| React HUD Overlay | <--- throttled UI --- |   Mutable Swarm Store  |
| (Mode badge, FPS) |     updates (~10 Hz)  | (gesture, target3D)    |
+-------------------+                       +------------------------+
                                                        |
                                              Read directly in useFrame
                                                        v
                                            +------------------------+
                                            | Formation Solver &     |
                                            | Float32Array Physics   |
                                            +------------------------+
                                                        |
                                            Updates instanceMatrix /
                                            InstancedBufferAttribute
                                                        v
                                            +------------------------+
                                            | THREE.InstancedMesh    |
                                            | (1 Draw Call) + Bloom  |
                                            +------------------------+
```

---

## 2. Key Architectural Rules

### Decouple Tracking from React Re-renders
- **Do not** store hand coordinates, landmarks, or raw frame-by-frame positions in React state (`useState`). Triggering React reconciliation 30–60 times per second causes severe frame drops.
- Store live hand tracking data in a plain TypeScript object / `useRef` (e.g., `handStateRef.current`).
- Only update React state when a **debounced gesture mode** actually changes (e.g., switching from `"PALM_LOTUS"` to `"SWORD_FOLLOW"`), so the bottom status pill updates cleanly with near-zero cost.

### Zero-Allocation Hot Loop
- The `useFrame` loop runs every ~16.6 ms (at 60 Hz) or ~8.3 ms (at 120 Hz).
- **Never** allocate `new THREE.Vector3()`, `new THREE.Quaternion()`, `new THREE.Matrix4()`, or arrays inside the 10,000-iteration loop.
- Pre-allocate scratch math objects outside `useFrame` and store per-sword state in contiguous `Float32Array` buffers.

### Single Draw Call for All Swords
- All 10,000+ swords share **one geometry** and **one material** via `THREE.InstancedMesh`.
- Background elements (starfield `THREE.Points`, Magic Circle `THREE.Mesh`) add only 2 extra draw calls, keeping total scene draw calls under 10.

---

## 3. Target Frame Budget (60 FPS = 16.67 ms)

| Stage | Target Budget | Notes |
| :--- | :--- | :--- |
| Hand Tracking (MediaPipe) | ~4–8 ms (async / throttled) | Runs via `requestVideoFrameCallback` or capped at ~30 FPS so it doesn't starve rendering |
| Formation & Physics (`Float32Array` loop) | < 3.0 ms | Simple math over 10k–15k elements in contiguous typed arrays |
| GPU Upload (`instanceMatrix`) | < 0.5 ms | ~640 KB per frame for 10,000 `mat4` (`10000 * 16 * 4` bytes) |
| WebGL Render + Bloom Pass | < 4.0 ms | Single instanced draw call + half-res bloom pass |

---

## 4. Proposed Folder Structure

```text
src/
├── main.tsx
├── App.tsx
├── index.css
├── audio/
│   └── qiAudio.ts             # Web Audio API wind/hum & transition chime synthesizer
├── state/
│   └── swarmStore.ts          # Mutable shared state (MAX_SWORDS=1000, gesture, target3D)
├── tracking/
│   ├── useHandTracking.ts     # MediaPipe HandLandmarker lifecycle & video loop
│   ├── gestureClassifier.ts   # Landmark distances -> GestureMode enum
│   └── filters.ts             # One-Euro smoothing & GestureDebouncer
├── three/
│   ├── SwordScene.tsx         # R3F Canvas, camera, Bloom post-processing
│   ├── SwordSwarm.tsx         # InstancedMesh + Float32Array physics & formations
│   ├── swordGeometry.ts       # Low-poly merged blade/crossguard/hilt geometry
│   ├── formations.ts          # Target position/orientation math per GestureMode
│   ├── MagicCircle.tsx        # Procedural GLSL magic circle halo
│   ├── TargetCursor.tsx       # Glowing 3D hand/pointer targeting halo
│   ├── Starfield.tsx          # Background ambient particle field
│   └── shaders/
│       ├── swordShader.ts     # Custom emerald-gold Sword Qi shader
│       └── magicCircleShader.ts
└── components/
    ├── HudOverlay.tsx         # Mode bar, sword count (250-1000), Zen Mode (Z), audio & webcam
    └── WebcamPip.tsx          # Mirrored camera feed + 21-landmark skeleton overlay
```
