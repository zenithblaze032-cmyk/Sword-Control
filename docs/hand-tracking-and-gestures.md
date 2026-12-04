# Hand Tracking & Gesture Recognition

This document describes how webcam video is converted into smooth 3D control signals and stable gesture commands using **MediaPipe Tasks Vision**.

---

## 1. MediaPipe `HandLandmarker` Setup

Use `@mediapipe/tasks-vision`:
- Initialize `FilesetResolver.forVisionTasks('/mediapipe/wasm')` (served locally from `public/mediapipe/wasm/`) and `HandLandmarker.createFromOptions(...)` with automatic `'GPU'` → `'CPU'` delegate fallback.
- Configure:
  - `runningMode: "VIDEO"`
  - `numHands: 1` (can be expanded to `2` later for dual-hand split swarms)
  - `minHandDetectionConfidence: 0.45`
  - `minHandPresenceConfidence: 0.45`
  - `minTrackingConfidence: 0.5`
- Capture webcam frames via `navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480, facingMode: "user" } })`.
- Run `handLandmarker.detectForVideo(video, performance.now())` inside `requestVideoFrameCallback` (or a throttled `requestAnimationFrame` at ~30 FPS) so inference only runs when a new camera frame is actually ready.

---

## 2. Landmark Geometry & Finger Extension Rules

MediaPipe returns **21 landmarks** per hand in normalized image coordinates (`x, y` in `[0, 1]`, `z` relative depth):

- `0`: Wrist
- `1–4`: Thumb (`CMC, MCP, IP, TIP`)
- `5–8`: Index (`MCP, PIP, DIP, TIP`)
- `9–12`: Middle (`MCP, PIP, DIP, TIP`)
- `13–16`: Ring (`MCP, PIP, DIP, TIP`)
- `17–20`: Pinky (`MCP, PIP, DIP, TIP`)

### Scale-Invariant Extension Check
Comparing raw Y coordinates breaks when the hand tilts or points sideways. Instead, compare **3D Euclidean distance (`dist3D`) from the wrist (`0`)**:

- **Index extended:** `dist3D(8, 0) > dist3D(6, 0) * 1.06`
- **Middle extended:** `dist3D(12, 0) > dist3D(10, 0) * 1.06`
- **Ring extended:** `dist3D(16, 0) > dist3D(14, 0) * 1.06`
- **Pinky extended:** `dist3D(20, 0) > dist3D(18, 0) * 1.06`
- **Thumb extended:** `dist3D(4, 17) > dist3D(2, 17) * 1.12` (distance from thumb tip to pinky MCP works reliably regardless of hand rotation).

---

## 3. Gesture Mapping Table

| Gesture Name | Finger Pattern (`[Thumb, Index, Middle, Ring, Pinky]`) | Mode Enum | Behavior |
| :--- | :--- | :--- | :--- |
| **Open Palm** | Index, Middle, Ring, Pinky all extended (`>= 4` fingers up) | `PALM_LOTUS` | Radial lotus / mandala bloom centered on hand or origin |
| **Sword Finger** | Index + Middle extended; Ring + Pinky curled | `SWORD_FOLLOW` | High-speed sword stream following smoothed fingertip 3D position |
| **Closed Fist** | Index, Middle, Ring, Pinky all curled | `FIST_VORTEX` | Dense spinning vortex sphere / defensive barrier |
| **Three-Finger / Horns** | Index + Pinky (+ optional Thumb) extended; Middle + Ring curled *(or 3 fingers up)* | `SWORD_ARRAY` | Vertical sword rain formation + glowing overhead Magic Circle |

> **Note:** When no hand is detected for `> 1.0s`, smoothly fall back to an idle ambient orbit or the last active formation so the screen never freezes or snaps abruptly.

---

## 4. Coordinate Mapping (2D Webcam → 3D World)

1. Pick an anchor landmark:
   - Use **Index Tip (`8`)** (or midpoint of `8` & `12`) during `SWORD_FOLLOW` for precise pointing.
   - Use **Palm Center (`9` — Middle MCP)** for `PALM_LOTUS` and `FIST_VORTEX` stability.
2. **Mirror X** for natural webcam interaction:
   ```ts
   const ndcX = (1 - landmark.x) * 2 - 1; // [-1, 1], mirrored left/right
   const ndcY = -(landmark.y * 2 - 1);    // [-1, 1], Y-up
   ```
3. Unproject `(ndcX, ndcY)` onto the scene's target plane (e.g., `z = 0`) using the Three.js camera's viewport width/height at camera distance, or `vector.unproject(camera)` intersected with `z = 0`.
4. Clamp bounds so extreme hand edges don't fling swords completely off-screen.

---

## 5. Smoothing & Anti-Flicker Stabilization

Raw webcam landmarks contain high-frequency jitter and occasional 1-frame misclassifications during finger transitions:

- **Position Smoothing:**
  - Use a **One-Euro Filter** (adaptive cutoff: smooth when stationary, responsive when moving fast) or exponential damping (`pos.lerp(rawTarget, 1 - Math.exp(-speed * dt))`).
- **Gesture Hysteresis / Debounce:**
  - Maintain a `pendingGesture` and `pendingFrames` counter.
  - Only commit `activeGesture = pendingGesture` after the same gesture is detected for **5 consecutive frames (~150 ms)**.
  - This eliminates accidental flashes of intermediate gestures when closing an open hand into a fist.

---

## 6. Fallback Controls (No-Webcam / Debug Mode)

Always support non-webcam control for rapid shader/physics iteration:
- **Keyboard `1`, `2`, `3`, `4`:** Switch directly between `PALM_LOTUS`, `SWORD_FOLLOW`, `FIST_VORTEX`, and `SWORD_ARRAY`.
- **Mouse / Pointer move:** Drives `target3D` whenever webcam tracking is disabled or paused.

---

## 7. Lock Mode Controls (`swarmState.lockMode`)

When **Lock Mode** is enabled, formation switching is locked and hand gestures control scale and sword spacing independently:
- **Open Palm (all 4 fingers extended):** Enlarges `lockScale` (does not affect `lockGap`).
- **Closed Fist (all 4 fingers curled):** Shrinks `lockScale` (does not affect `lockGap`).
- **Pinch Spread (thumb-to-index distance, any other pose):** Adjusts `lockGap` without affecting `lockScale`.
- **Per-mode ranges:**
  - Compact modes (`FIST_VORTEX` Orb, `TORNADO_PILLAR` Tornado, `BAGUA_DOME` Bagua): `0.35` – `2.5`
  - All other formations: `0.3` – `5.0`
