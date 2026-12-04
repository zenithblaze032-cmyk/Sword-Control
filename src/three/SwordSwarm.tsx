import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MAX_SWORDS, notifySwarmUI, swarmState } from '../state/swarmStore';
import { createSwordGeometry } from './swordGeometry';
import { createSwordShaderMaterial } from './shaders/swordShader';
import { computeFormationTarget, FormationTarget, writeSwordMatrix } from './formations';
import { qiAudio } from '../audio/qiAudio';

const TRAIL_LEN = 32;

export function SwordSwarm() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const { viewport, pointer } = useThree();

  const geometry = useMemo(() => {
    const geo = createSwordGeometry();
    const seeds = new Float32Array(MAX_SWORDS);
    const close = new Float32Array(MAX_SWORDS);
    for (let i = 0; i < MAX_SWORDS; i++) {
      seeds[i] = Math.random();
      close[i] = 0;
    }
    geo.setAttribute('aSeed', new THREE.InstancedBufferAttribute(seeds, 1));
    geo.setAttribute('aClose', new THREE.InstancedBufferAttribute(close, 1));
    return geo;
  }, []);

  // Per-instance proximity attribute (updated every frame from sword positions)
  const closeAttr = geometry.getAttribute('aClose') as THREE.InstancedBufferAttribute;

  const material = useMemo(() => createSwordShaderMaterial(), []);

  // Pre-allocated flat physics buffers (zero GC in useFrame)
  const sim = useMemo(() => {
    const pos = new Float32Array(MAX_SWORDS * 3);
    const vel = new Float32Array(MAX_SWORDS * 3);
    const dir = new Float32Array(MAX_SWORDS * 3);
    const seeds = new Float32Array(MAX_SWORDS);

    for (let i = 0; i < MAX_SWORDS; i++) {
      const r = 2 + Math.random() * 10;
      const a = Math.random() * Math.PI * 2;
      const z = (Math.random() - 0.5) * 6;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = z;

      dir[i * 3] = Math.cos(a);
      dir[i * 3 + 1] = Math.sin(a);
      dir[i * 3 + 2] = 0;

      seeds[i] = (geometry.getAttribute('aSeed') as THREE.InstancedBufferAttribute).array[i];
    }

    return {
      pos,
      vel,
      dir,
      seeds,
      trailX: new Float32Array(TRAIL_LEN),
      trailY: new Float32Array(TRAIL_LEN),
      trailZ: new Float32Array(TRAIL_LEN),
      targetOut: { tx: 0, ty: 0, tz: 0, dx: 0, dy: 1, dz: 0, orientWeight: 0.5 } as FormationTarget,
      fpsFrames: 0,
      fpsTimer: 0,
      trailTimer: 0,
      lastMode: swarmState.mode,
    };
  }, [geometry]);

  // Intentionally kept alive across React StrictMode double-mount cycles
  // so useMemo buffers/shaders are never disposed before the second mount.

  useFrame((state, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    const dt = Math.min(delta, 0.04);
    const time = state.clock.elapsedTime;
    const count = Math.min(swarmState.swordCount, MAX_SWORDS);
    mesh.count = count;

    // Fallback: drive target with pointer when webcam hand is not detected
    if (!swarmState.handDetected) {
      const worldX = (pointer.x * viewport.width) * 0.45;
      const worldY = (pointer.y * viewport.height) * 0.45;
      const lerpAlpha = 1 - Math.exp(-8.0 * dt);
      swarmState.targetX += (worldX - swarmState.targetX) * lerpAlpha;
      swarmState.targetY += (worldY - swarmState.targetY) * lerpAlpha;
      swarmState.targetZ += (0 - swarmState.targetZ) * lerpAlpha;
    }

    // Update trail history for sweeping SWORD_FOLLOW ribbons
    sim.trailTimer += dt;
    if (sim.trailTimer >= 0.016) {
      sim.trailTimer = 0;
      for (let t = TRAIL_LEN - 1; t > 0; t--) {
        sim.trailX[t] = sim.trailX[t - 1];
        sim.trailY[t] = sim.trailY[t - 1];
        sim.trailZ[t] = sim.trailZ[t - 1];
      }
      sim.trailX[0] = swarmState.targetX;
      sim.trailY[0] = swarmState.targetY;
      sim.trailZ[0] = swarmState.targetZ;
    }

    // Burst energy when switching modes
    const modeChanged = sim.lastMode !== swarmState.mode;
    if (modeChanged) {
      sim.lastMode = swarmState.mode;
      qiAudio.playTransitionChime(swarmState.mode);
      for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        sim.vel[i3] += (sim.pos[i3] * 0.18 + (sim.seeds[i] - 0.5) * 4.0);
        sim.vel[i3 + 1] += (sim.pos[i3 + 1] * 0.18 + 1.5);
        sim.vel[i3 + 2] += (sim.seeds[i] - 0.5) * 3.0;
      }
    }

    if (swarmState.burstTimer > 0) {
      swarmState.burstTimer = Math.max(0, swarmState.burstTimer - dt * 2.2);
    }

    material.uniforms.uTime.value = time;
    material.uniforms.uBurst.value = swarmState.burstTimer;

    const { pos, vel, dir, seeds, trailX, trailY, trailZ, targetOut } = sim;
    const mode = swarmState.mode;
    const stiffness = mode === 'SWORD_FOLLOW' ? 28.0 : mode === 'FIST_VORTEX' ? 30.0 : mode === 'SOVEREIGN_BLADE' ? 32.0 : 20.0;
    const damping = Math.exp(-(mode === 'SWORD_FOLLOW' ? 5.2 : 6.0) * dt);
    const orientLerp = 1 - Math.exp(-16.0 * dt);

    const matrixArray = mesh.instanceMatrix.array as Float32Array;
    const hx = swarmState.targetX;
    const hy = swarmState.targetY;
    const hz = swarmState.targetZ;
    let speedSum = 0;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const seed = seeds[i];

      computeFormationTarget(
        mode,
        i,
        count,
        time,
        seed,
        hx,
        hy,
        hz,
        trailX,
        trailY,
        trailZ,
        TRAIL_LEN,
        targetOut
      );

      let px = pos[i3];
      let py = pos[i3 + 1];
      let pz = pos[i3 + 2];

      // Spring attraction toward formation target + subtle curl turbulence
      const curlX = Math.sin(py * 0.45 + time * 1.6 + seed * 6.0) * 1.4;
      const curlY = Math.cos(px * 0.45 - time * 1.4 + seed * 6.0) * 1.4;
      const curlZ = Math.sin((px + py) * 0.35 + time * 1.2) * 0.9;

      const ax = (targetOut.tx - px) * stiffness + curlX;
      const ay = (targetOut.ty - py) * stiffness + curlY;
      const az = (targetOut.tz - pz) * stiffness + curlZ;

      let vx = (vel[i3] + ax * dt) * damping;
      let vy = (vel[i3 + 1] + ay * dt) * damping;
      let vz = (vel[i3 + 2] + az * dt) * damping;

      px += vx * dt;
      py += vy * dt;
      pz += vz * dt;

      pos[i3] = px;
      pos[i3 + 1] = py;
      pos[i3 + 2] = pz;
      vel[i3] = vx;
      vel[i3 + 1] = vy;
      vel[i3 + 2] = vz;

      // Blend velocity direction with formation direction
      const speed = Math.hypot(vx, vy, vz);
      speedSum += speed;
      let vdx = targetOut.dx;
      let vdy = targetOut.dy;
      let vdz = targetOut.dz;
      if (speed > 0.2) {
        const invS = 1 / speed;
        vdx = vx * invS;
        vdy = vy * invS;
        vdz = vz * invS;
      }

      const w = targetOut.orientWeight;
      const desiredDx = vdx * (1 - w) + targetOut.dx * w;
      const desiredDy = vdy * (1 - w) + targetOut.dy * w;
      const desiredDz = vdz * (1 - w) + targetOut.dz * w;

      let cdx = dir[i3] + (desiredDx - dir[i3]) * orientLerp;
      let cdy = dir[i3 + 1] + (desiredDy - dir[i3 + 1]) * orientLerp;
      let cdz = dir[i3 + 2] + (desiredDz - dir[i3 + 2]) * orientLerp;
      const dLen = Math.hypot(cdx, cdy, cdz) || 1;
      cdx /= dLen;
      cdy /= dLen;
      cdz /= dLen;

      dir[i3] = cdx;
      dir[i3 + 1] = cdy;
      dir[i3 + 2] = cdz;

      const scaleBase = (0.55 + seed * 0.3) * (mode === 'SWORD_ARRAY' ? 1.45 : 1);
      writeSwordMatrix(
        matrixArray,
        i,
        px,
        py,
        pz,
        cdx,
        cdy,
        cdz,
        scaleBase * 0.85,
        scaleBase,
        scaleBase * 0.85
      );
    }

    mesh.instanceMatrix.needsUpdate = true;

    // --- Proximity glow: compute per-sword min-neighbor distance ---
    // O(n^2) is fine for MAX_SWORDS=1000 (~1M simple ops per frame).
    const closeArray = closeAttr.array as Float32Array;
    const PROX_CLOSE = 2.0; // world units below which swords are "too close"
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const px = pos[i3];
      const py = pos[i3 + 1];
      const pz = pos[i3 + 2];
      let minDist = 9999;
      for (let j = 0; j < count; j++) {
        if (i === j) continue;
        const j3 = j * 3;
        const dx = px - pos[j3];
        const dy = py - pos[j3 + 1];
        const dz = pz - pos[j3 + 2];
        const d = dx * dx + dy * dy + dz * dz;
        if (d < minDist) minDist = d;
      }
      const actualDist = Math.sqrt(minDist);
      // 1.0 when very close (<0.5), 0.0 when far (>PROX_CLOSE)
      closeArray[i] = Math.max(0, Math.min(1, (PROX_CLOSE - actualDist) / PROX_CLOSE));
    }
    closeAttr.needsUpdate = true;

    const avgSpeed = count > 0 ? speedSum / count : 0;
    swarmState.avgSpeed = avgSpeed;
    qiAudio.update(avgSpeed);

    // Update FPS metric roughly every 0.5s
    sim.fpsFrames += 1;
    sim.fpsTimer += delta;
    if (sim.fpsTimer >= 0.5) {
      swarmState.fps = Math.round(sim.fpsFrames / sim.fpsTimer);
      sim.fpsFrames = 0;
      sim.fpsTimer = 0;
      notifySwarmUI();
    }
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, MAX_SWORDS]}
      frustumCulled={false}
    />
  );
}
