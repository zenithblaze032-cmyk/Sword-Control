import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';
import { SwordSwarm } from './SwordSwarm';
import { MagicCircle } from './MagicCircle';
import { Starfield } from './Starfield';
import { TargetCursor } from './TargetCursor';
import { swarmState } from '../state/swarmStore';

function CameraRig() {
  const { camera } = useThree();
  const baseZ = 18;
  const smoothedFov = useRef(50);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    const breathX = Math.sin(t * 0.45) * 0.25;
    const breathY = Math.cos(t * 0.35) * 0.16;
    const burstShake = swarmState.burstTimer > 0.01 ? (Math.random() - 0.5) * 0.1 * swarmState.burstTimer : 0;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, breathX + burstShake, 1 - Math.exp(-3 * dt));
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, breathY + burstShake, 1 - Math.exp(-3 * dt));
    camera.position.z = baseZ;
    camera.lookAt(0, 0, 0);

    const targetFov = 50 + Math.min(swarmState.avgSpeed * 0.35, 8);
    smoothedFov.current = THREE.MathUtils.lerp(smoothedFov.current, targetFov, 1 - Math.exp(-4 * dt));
    if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - smoothedFov.current) > 0.02) {
      camera.fov = smoothedFov.current;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}

export function SwordScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 18], fov: 50, near: 0.1, far: 160 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', background: '#03060a' }}
    >
      <color attach="background" args={['#03060a']} />
      <CameraRig />
      <Starfield />
      <MagicCircle />
      <TargetCursor />
      <SwordSwarm />
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.65}
          luminanceSmoothing={0.18}
          intensity={0.7}
        />
      </EffectComposer>
    </Canvas>
  );
}
