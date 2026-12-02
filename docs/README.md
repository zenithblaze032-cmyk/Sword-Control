# Swords Control — Engineering Documentation

An interactive 3D web experience where **10,000+ glowing flying swords** respond in real time to **webcam hand gestures** at 60+ FPS.

---

## Core Goals

- **Scale:** Render and animate **10,000–20,000+ swords** simultaneously in the browser with minimal CPU/GPU bottleneck.
- **Responsiveness:** Low-latency webcam hand tracking mapped directly to 3D swarm formations without triggering React re-render overhead.
- **Visual Style:** Glowing jade-emerald and gold *Sword Qi* aesthetic (custom shaders, additive blending, bloom post-processing, starfield, and a procedural magic circle).
- **Accessibility / Testability:** Full keyboard and mouse fallback modes so formations and physics can be developed and tested even without a camera.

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
