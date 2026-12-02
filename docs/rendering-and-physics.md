# Rendering & Swarm Physics

This document covers how to render **10,000+ swords at 60+ FPS** with a luminous *Sword Qi* look and smooth, organic motion.

---

## 1. Sword Geometry (`THREE.InstancedMesh`)

### Keeping Triangle Count Low
At 10,000+ instances, geometry complexity multiplies fast:
- **10,000 swords × 36 triangles** = **360,000 triangles** (very fast on modern GPUs).
- **10,000 swords × 500 triangles** = **5,000,000 triangles** (wasteful and slow).

Design a stylized, sharp low-poly sword merged into a single `BufferGeometry` oriented along the **+Y** (or **+Z**) axis so `lookAt` / quaternion alignment points the tip forward:
- **Blade:** Elongated 4-sided diamond prism tapering to a sharp tip (`~16` triangles).
- **Crossguard:** Thin horizontal diamond/bar (`~12` triangles).
- **Hilt / Pommel:** Compact grip (`~8` triangles).
- Store a normalized `uv.y` (`0.0` at hilt → `1.0` at blade tip) so the shader can paint a smooth energy gradient along every sword.

---

## 2. Custom Sword Qi Shader & Bloom

Standard PBR (`MeshStandardMaterial`) computes multi-light reflections per pixel and is unnecessary for glowing energy blades. Use a custom `THREE.ShaderMaterial` (or `onBeforeCompile`) with:

- **Additive Blending:** `blending: THREE.AdditiveBlending`, `depthWrite: false`, `transparent: true`.
  - When thousands of swords overlap in dense formations (like the vortex or lotus core), additive blending naturally sums their brightness into a glowing golden-white core.
- **Color Gradient:** Mix emerald/jade (`#10b981` / `#00ff88`) at the edges/base with bright gold (`#ffd166` / `#fff3b0`) toward the blade center and tip, driven by `uv.y` and per-instance `aSeed` (subtle shimmer via `uTime`).
- **Post-Processing Bloom:** Wrap the scene with `@react-three/postprocessing` `<EffectComposer><Bloom mipmapBlur luminanceThreshold={0.4} intensity={1.2} /></EffectComposer>` to create the halo around the swarm.

---

## 3. Physics & Motion (`Float32Array` Buffers)

### Memory Layout
For `MAX_SWORDS = 1000` (default `800`, selectable `250 / 500 / 800 / 1000`):

```ts
const pos = new Float32Array(COUNT * 3);     // Current x, y, z
const vel = new Float32Array(COUNT * 3);     // Current vx, vy, vz
const seeds = new Float32Array(COUNT);       // Per-sword random [0..1] for variation
```

### Per-Frame Update Loop (`useFrame`)
For each sword `i`:
1. **Compute Target `(tx, ty, tz)`** from the active formation generator (see Section 4).
2. **Spring Attraction + Damping:**
   ```ts
   const ax = (tx - px) * stiffness;
   const ay = (ty - py) * stiffness;
   const az = (tz - pz) * stiffness;

   vx = (vx + ax * dt) * damping;
   vy = (vy + ay * dt) * damping;
   vz = (vz + az * dt) * damping;
   ```
3. **Swirl / Curl Perturbation:** Add a small tangential force or lightweight trigonometric pseudo-curl noise keyed by `(px, py, pz, time)` so the swarm flows like living energy instead of rigid mechanical particles.
4. **Integrate Position:** `px += vx * dt`, etc.
5. **Orient the Sword:**
   - In moving formations (e.g., **Swarm Follow**), align the sword's forward axis with its velocity vector `(vx, vy, vz)` (when speed > epsilon).
   - In static/geometric formations (e.g., **Lotus** or **Vertical Array**), slerp/blend toward the formation's intended facing direction (radial outward or straight up).
6. **Write Matrix:** Compose position, quaternion, and subtle per-sword scale into `instancedMesh.setMatrixAt(i, dummyMatrix)`, then set `instancedMesh.instanceMatrix.needsUpdate = true` once after the loop.

---

## 4. Formation Equations

### A. Open Palm — Radial Lotus / Mandala (`PALM_LOTUS`)
- Distribute swords across concentric rings or a flattened Fibonacci sphere around the origin/hand.
- Assign each sword a radial angle `theta` and layer radius `r` based on `i / COUNT`.
- Slowly rotate `theta += angularSpeed * time`.
- Point each sword radially outward from the center.

### B. Sword Finger (2 Fingers) — Swarm Follow Stream (`SWORD_FOLLOW`)
- Each sword targets `handTarget3D` plus a delayed/spiral offset along a ribbon or vortex trail (`trailOffset(i, time)`), or uses boids-like attraction with angular momentum around `handTarget3D`.
- As you sweep your hand across the screen, the head of the sword river whips toward your fingertips while the tail trails smoothly behind.

### C. Closed Fist — Tight Vortex Sphere (`FIST_VORTEX`)
- Pull swords onto a compact sphere of radius `R` using a Fibonacci lattice (`y = 1 - 2*(i/(N-1))`, golden angle `phi = i * 2.399963`).
- Apply rapid tangential spin around the Y/Z axes and orient blades tangent to the sphere surface to create a spinning defensive sword barrier.

### D. Three-Finger / Horns — Heaven's Sword Rain (`SWORD_ARRAY`)
- Spread swords across a wide X/Z grid or concentric cylinder above/around the camera view, all pointing straight vertically (`+Y` or `-Y`) with staggered vertical hover oscillation (`sin(time * speed + seed)`).
- Activate the **Magic Circle** overhead, slowly rotating and pulsing in sync.

---

## 5. Procedural Magic Circle (`MagicCircle.tsx`)

Instead of loading a heavy high-res texture, render a single `PlaneGeometry` or `RingGeometry` with a procedural GLSL fragment shader:
- Convert UV to centered polar coordinates: `r = length(p)`, `angle = atan(p.y, p.x)`.
- Draw concentric glowing rings using `smoothstep` on `abs(r - radius)`.
- Add rotating tick marks / geometric polygons (`cos(angle * N + uTime)`) for an arcane rune look.
- Smoothly animate `uOpacity` and `uScale` when entering/exiting the `SWORD_ARRAY` formation.

---

## 6. Scaling Beyond 20,000 Swords (Optional Upgrade Path)

If you want to push from **15,000** to **50,000–100,000+ swords**:
- Move position & velocity integration off the JS CPU thread into **GPGPU FBO ping-pong textures** (`GPUComputationRenderer` from `three/examples/jsm/misc/GPUComputationRenderer.js`), or use **WebGPU Compute Shaders** via Three.js TSL.
- In that setup, the vertex shader samples the `positionTex` and `velocityTex` directly using `instanceID` UV coordinates, eliminating CPU matrix loops and `Float32Array` uploads entirely.
