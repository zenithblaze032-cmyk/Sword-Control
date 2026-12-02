# Implementation Roadmap

All 4 phases are **implemented and verified**:

- **Phase 1 — Project Scaffold & Instanced Swords (Done):** Vite + React + TypeScript, `THREE.InstancedMesh` (`MAX_SWORDS = 1000`, default `800`), `Starfield`, and `Bloom` post-processing.
- **Phase 2 — Formation Physics & Custom Shaders (Done):** Mutable `swarmStore`, `Float32Array` physics, emerald-to-gold `swordShader`, `MagicCircle`, and 4 formations (`PALM_LOTUS`, `SWORD_FOLLOW`, `FIST_VORTEX`, `SWORD_ARRAY`).
- **Phase 3 — Webcam Hand Tracking & Gesture Control (Done):** Local MediaPipe WASM (`public/mediapipe/wasm/`), `OneEuroFilter`, `GestureDebouncer`, `WebcamPip`, and `HudOverlay` with keyboard `1`–`4` + mouse fallback.
- **Phase 4 — Polish & Audio (Done):** Mode transition bursts, `TargetCursor` 3D halo, Web Audio API `qiAudio` wind/chime synthesizer, and **Zen Mode (`Z`)** minimalist HUD.
