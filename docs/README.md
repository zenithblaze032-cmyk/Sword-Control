# Swords Control — Engineering Documentation

An interactive 3D web experience where **up to 1,000 glowing flying swords** (default `800`) respond in real time to **webcam hand gestures**, targeting 60+ FPS depending on the browser and GPU.

---

## Core Goals

- **Scale & Clarity:** Render and animate **50–1,000 swords** (default `800`) simultaneously in a single instanced draw call with crisp, readable blade silhouettes.
- **Responsiveness:** Low-latency webcam hand tracking mapped directly to 3D swarm formations without triggering React re-render overhead.
- **Visual Style:** Glowing jade-emerald and gold *Sword Qi* aesthetic (custom shaders, additive blending, bloom post-processing, starfield, targeting halo, and an `18 × 18` procedural magic circle).
- **Audio & Minimal HUD:** Web Audio API *Qi* wind & chime synthesis (auto-unlocked on first interaction) plus a minimal bottom-center status badge with a sword-count slider.
- **Accessibility / Testability:** Full keyboard (`1`–`5`) and mouse fallback controls when webcam tracking is off.

---

## Tech Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **App Framework** | Vite + React + TypeScript | Fast dev server, UI overlay, lifecycle management |
| **3D Engine** | Three.js + `@react-three/fiber` + `@react-three/drei` | WebGL scene, camera, instanced rendering, `useFrame` loop |
| **Post-Processing** | `@react-three/postprocessing` (`Bloom`) | Neon / energy glow around overlapping blades |
| **Hand Tracking** | `@mediapipe/tasks-vision` (`HandLandmarker`) | Local browser ML inference returning 21 3D hand landmarks |

---

## Documentation Index

1. [Architecture Overview](./architecture.md) — End-to-end data flow, mutable state pattern, and frame-time budget.
2. [Rendering & Swarm Physics](./rendering-and-physics.md) — `InstancedMesh` setup, `Float32Array` physics, shaders, magic circle, and GPGPU scaling.
3. [Hand Tracking & Gestures](./hand-tracking-and-gestures.md) — MediaPipe landmark math, gesture classification, smoothing, and debouncing.
4. [Implementation Roadmap](./implementation-roadmap.md) — Step-by-step build phases and verification checkpoints.
5. [V2 Upgrade Plan](./v2-upgrade-plan.md) — Phase-wise plan for sword trails, camera parallax, Qi themes, dual-hand control, and calibration.
6. **Knowledge Graph (`graphify-out/`):** Run `graphify . --code-only` and `graphify cluster-only .` to regenerate `graphify-out/GRAPH_REPORT.md`, `graph.json`, and `graph.html`.
