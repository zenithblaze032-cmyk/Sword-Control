# Reference Comparison & Implementation Roadmap

This document compares the current Swords Control implementation with the supplied `reference_video.mp4` and lists the work needed to bring the experience closer to it.

## Current Comparison

**Estimated similarity: about 70% after Phase 2 visual tuning (about 65% at the Phase 1 baseline).** This is a subjective estimate based on sampled moments in the 28-second reference clip and same-viewport browser captures, not a frame-by-frame image metric. The clip is a phone recording of a monitor, so camera perspective, screen size, and exposure make exact visual scoring unreliable.

| Area                      | Estimate | What matches / what differs                                                                                                                                                                                                          |
| :------------------------ | :------: | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Core idea and color       |   80%    | Both show hand-controlled, glowing green-and-gold swords on a dark background.                                                                                                                                                       |
| Gesture and mode coverage |   80%    | The app has open-palm bloom, two-finger follow, fist vortex, and horns/three-finger array modes. The reference demonstrates these same kinds of interactions.                                                                        |
| Formation appearance      |   60%    | All four formation families exist, but the reference uses a tighter spiral shield, a more coherent sweeping ribbon, a compact radial bloom, and an orderly vertical rain. Current formations are broader and less visually distinct. |
| Sword silhouette and glow |   72%    | Slimmer swords and reduced bloom now retain more individual green/gold strokes; dense overlaps and the circle still glow strongly.                                                                                                   |
| Composition and UI        |   50%    | Formation radii are more controlled, but the HUD remains prominent and the array still spans much of the view.                                                                                                                       |

### Strongest visual gaps

- **Scale and density:** Lotus and array radii have been reduced, but the array still spans much of the viewport and each state needs final shape tuning.
- **Glow and contrast:** Sword detail is clearer after reducing shader intensity and bloom; some dense overlaps and the magic circle remain bright.
- **Formation character:** The Phase 2 fist still read as a sphere, while the follow mode remains a broad trail flock. Phase 3 is reshaping the shield into the reference's open-centered radial fan and tightening the stream into a directional river.
- **HUD:** The current top controls and large bottom mode bar are useful for development but distract from the effect. Keep them accessible while giving the artwork a cleaner presentation mode.
- **Unverified parity:** The four webcam poses have been checked once, but repeated trials and a controlled comparison of transitions and motion paths have not yet been recorded.

The existing implementation already provides the base to refine: instanced sword rendering and custom shaders in `src/three/`, four formation generators, MediaPipe hand tracking, smoothing/debouncing, keyboard and pointer fallbacks, and a procedural magic circle. The earlier scaffold phases are implemented; the following phases are a **fidelity roadmap**, not a claim that the project is missing all core features.

## Phase 1 Baseline Results

The reference clip does not show a separate idle/orbit state; it demonstrates the four gesture formations and their motion. The reference moments below are approximate timestamps from the 28-second phone recording:

| Reference moment | State to compare                         |
| :--------------- | :--------------------------------------- |
| `00:00`, `00:18` | Fist / spiral vortex shield              |
| `00:03`–`00:09`  | Moving two-finger sword stream           |
| `00:12`–`00:15`  | Open-palm radial bloom                   |
| `00:21`–`00:24`  | Vertical sword rain with overhead circle |

### Keyboard and pointer baseline

- **Capture conditions:** 575 × 324 CSS-pixel browser viewport (16:9), 800 swords, default HUD visible, Qi audio off, webcam off. Saved images are cropped to the app viewport at 866 × 488 pixels.
- **Control:** Keys `1`–`4` selected the four formations. The follow capture includes a left-right and diagonal pointer sweep to exercise the pointer fallback and trail.
- **Stability:** Static formations were captured after 1.4 seconds in the selected mode. The in-app FPS label is visible in the screenshots but is not treated as a performance benchmark.
- **Captured baselines:**
  - Open palm: ![Open-palm baseline](./reference-baseline/current-open-palm.png)
  - Follow stream after pointer sweep: ![Follow-stream baseline](./reference-baseline/current-sword-follow.png)
  - Fist vortex: ![Fist-vortex baseline](./reference-baseline/current-fist-vortex.png)
  - Sword array: ![Sword-array baseline](./reference-baseline/current-sword-array.png)

### Baseline findings

- **Open palm:** The radial pattern expands to the viewport edges and clips; the bright overlapping swords lose their green/gold detail.
- **Follow stream:** Pointer movement does drive the trail, but the swords gather into a short, bright cluster rather than the long, readable river shown in the reference.
- **Fist vortex:** The current Fibonacci shell reads as a dense glowing ball with little negative space; the reference reads as a tighter spiral/coil.
- **Sword array:** The vertical formation and circle are present, but swords spread across much of the scene and the HUD competes with the effect.
- **Webcam pass:** A single live pose walkthrough selected the expected mode for all four gestures. This confirms mode mapping, but does not measure repeated reliability or hand-follow latency.

### Live webcam pose pass

On 2026-12-02, the app was tested once per pose with the webcam enabled. Each held pose produced the expected detected label and formation:

| Shown pose     | App detection            | Selected formation   | Result |
| :------------- | :----------------------- | :------------------- | :----- |
| Open palm      | Open Palm (5 fingers)    | Lotus Mandala        | Pass   |
| Index + middle | Sword Finger (2 fingers) | Sword Qi Stream      | Pass   |
| Closed fist    | Closed Fist              | Vortex Shield        | Pass   |
| Index + pinky  | Horns / 3 Fingers        | Heaven's Sword Array | Pass   |

No webcam frames or preview images were saved. This was a single pass only; repeated classification stability, hand-follow movement, and pose-transition timing remain unmeasured.

## Phase-wise Plan

### Phase 1 — Establish a comparable visual baseline

**Goal:** Compare equivalent states before tuning effects.

- Use the same 16:9 browser viewport and sword count for baseline and follow-up captures; compare the four reference formations and the follow-stream motion.
- Capture the current app in all four states using keyboard controls first, then repeat with webcam gestures.
- Note formation bounds, center position, sword length/density, glow, transition time, and whether the HUD overlaps the effect.
- Save the comparison settings and captures with the project’s normal review workflow; do not treat the phone-video frame edges as the target canvas.

**Exit checks**

- One current screenshot exists for each of the four formation states, plus a follow-stream motion capture.
- Each mismatch is described in terms of visible behavior (for example, “shield is too spherical/wide”), not only as a vague style note.
- The same four poses have been tried with webcam tracking enabled and any detection or response differences recorded.

**Progress:** Baseline state coverage is complete: four keyboard screenshots, a pointer-sweep stream capture, visual findings, and one successful webcam pass for all four poses. Repeated gesture reliability and webcam-driven hand-follow latency were not measured.

### Phase 2 — Match sword readability, scale, and glow

**Goal:** Make individual swords legible and keep formations within the reference’s visual footprint.

- Tune sword proportions and crossguard width in `src/three/swordGeometry.ts` so dense clusters read as fine blades rather than bright crosses.
- Balance the green/gold contribution and per-sword intensity in `src/three/shaders/swordShader.ts`.
- Reduce bloom/overlap washout in `src/three/SwordScene.tsx`; validate at the default count and on a lower-powered display.
- Calibrate formation radii and density so each state occupies an intentional part of the viewport instead of clipping or becoming a full-screen mass.

**Exit checks**

- At 800 swords, blade edges remain distinguishable in all four formations and the central glow does not erase the silhouettes.
- The reference states’ visual footprint and center placement are matched closely in the Phase 1 captures.
- The scene maintains a 60 FPS target on the test device during rendering; report the tested device and sword count.

**Phase 2 results**

- Narrowed the blade and crossguard geometry, reduced instance scale, and made the shader less white-hot while preserving the emerald/gold gradient.
- Raised the bloom threshold and lowered bloom intensity; reduced the magic-circle shader output so its lines retain more gold instead of washing to white.
- Reduced the lotus outer radius from about 8.6 to 6.1 world units and the array radius from about 13.1 to 9.1.
- Re-captured at 800 swords, the same 16:9 viewport, HUD visible, Qi audio off, and webcam off:
  - Open palm: ![Phase 2 open-palm capture](./reference-baseline/phase2-open-palm.png)
  - Follow stream: ![Phase 2 follow-stream capture](./reference-baseline/phase2-sword-follow.png)
  - Fist vortex: ![Phase 2 fist-vortex capture](./reference-baseline/phase2-fist-vortex.png)
  - Sword array: ![Phase 2 sword-array capture](./reference-baseline/phase2-sword-array.png)
- **Observed improvement:** Individual swords and the green/gold contrast read more clearly; the open-palm bloom and array occupy less of the screen. The follow stream still forms a diffuse cluster, the fist is still spherical, and the HUD still overlaps the effect. Those are Phase 3/4 work.
- The in-app FPS badge read 93–144 across these captures. This is a snapshot from the browser test environment, not a sustained or lower-powered-device benchmark; performance certification remains open.

**Progress:** Visual tuning and same-viewport captures are complete. The production build passes. A sustained 60 FPS check on the intended device remains unverified.

### Phase 3 — Refine each formation’s shape and motion

**Goal:** Reproduce the distinct movement language visible in the reference.

- **Fist / shield:** Replace or reshape the spherical shell in `src/three/formations.ts` into a compact, layered spiral/coil; tune tangential sword orientation and spin.
- **Two-finger follow:** Make the stream narrower and more directional, with a clear head following the fingertip and a smooth, readable tail. Tune trail duration and spread rather than increasing sword count to fake density.
- **Open palm:** Keep the radial bloom centered on the palm, but tune its radius, ring spacing, and sword orientation to produce a compact, even burst.
- **Horns / sword rain:** Preserve the previous radial rain shape with vertical swords and its slow horizontal sweep; keep the magic circle aligned above the formation rather than using a compact grid.
- Tune spring stiffness, damping, and transition bursts so swords settle without abrupt snaps or excessive overshoot.

**Exit checks**

- Each gesture produces a silhouette that can be distinguished from the other three at a glance.
- Moving the hand sweeps the follow stream smoothly; holding a pose stabilizes the other three patterns.
- Switching between every pair of modes does not visibly pop, clip, or leave stragglers.

**Phase 3 status — broader work deferred**

- Deferred at the user's request. Other formations and motion remain at the Phase 2 baseline; the only later adjustment is the requested Heaven's Sword Array screen coverage and slight mode-specific sword enlargement.
- Phase 1 and Phase 2 changes and captures remain intact. The Phase 3 captures are historical experiments, not the current app state.
- The Heaven's Sword Array now reaches a 13.1-unit outer radius and uses 10% larger swords in that mode. At 800 swords, the updated capture shows the wider coverage:
  ![Expanded Heaven's Sword Array](./reference-baseline/heaven-array-expanded.png)

### Phase 4 — Match hand control and presentation

**Goal:** Make the interaction feel as direct and unobtrusive as the reference.

- Verify the gesture classifier against the poses shown in the clip; adjust finger rules and debounce only where repeatable misclassification is observed.
- Tune the hand-to-world mapping and filtering so the effect follows the hand naturally without excessive lag or jitter.
- Verify behavior when the hand leaves the camera view and when webcam permission/model loading fails; retain clear feedback and keyboard/mouse fallback.
- Reduce HUD prominence during the experience. Keep setup and debugging controls available, but make the artwork the focus and keep the webcam preview optional.

**Exit checks**

- Each demonstrated pose selects the expected formation consistently over repeated trials.
- Follow movement feels responsive while a stationary hand does not cause distracting jitter.
- Tracking loss and recovery do not leave the swarm frozen or cause a sudden jump.
- Controls remain discoverable, and the clean presentation does not cover the main effects.

### Phase 5 — Final reference-based validation

**Goal:** Confirm the changes against the reference instead of calling completion from implementation alone.

- Repeat the four-state capture from Phase 1 at the same viewport and sword count.
- Compare formation footprint, silhouette, color balance, transition smoothness, hand response, and UI overlap for all four formations.
- Run the project build and fix regressions introduced during tuning.
- Record remaining differences and tested hardware; “exactly like” cannot be guaranteed across different webcams, displays, browser GPUs, and capture exposure.

**Completion criteria**

- All five reference states have been reviewed side by side.
- All four gestures and all mode transitions pass the interaction checks above.
- The production build succeeds and the 60 FPS target has been measured on the intended device.
- Any known visual differences are documented rather than hidden behind an overall similarity percentage.

## Suggested Order

Complete the phases in order: baseline captures first, then readability/scale, formation motion, tracking/presentation, and final validation. This avoids spending time tuning gesture thresholds while the visual target is still changing.
