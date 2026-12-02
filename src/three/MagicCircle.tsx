import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { swarmState } from '../state/swarmStore';
import { createMagicCircleMaterial } from './shaders/magicCircleShader';

export function MagicCircle() {
  const meshRef = useRef<THREE.Mesh>(null);
  const material = useMemo(() => createMagicCircleMaterial(), []);
  const opacityRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetOpacity = swarmState.mode === 'SWORD_ARRAY' ? 0.95 : 0.0;
    opacityRef.current = THREE.MathUtils.lerp(opacityRef.current, targetOpacity, 1 - Math.exp(-5.0 * dt));

    material.uniforms.uTime.value = state.clock.elapsedTime;
    material.uniforms.uOpacity.value = opacityRef.current;

    if (meshRef.current) {
      const scale = 0.85 + 0.15 * opacityRef.current;
      meshRef.current.scale.set(scale, scale, 1);
      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        swarmState.targetX * 0.35,
        1 - Math.exp(-4.0 * dt)
      );
      meshRef.current.visible = opacityRef.current > 0.01;
    }
  });

  return (
    <mesh
      ref={meshRef}
      position={[0, 6.2, -1.5]}
      rotation={[-Math.PI / 2.35, 0, 0]}
      material={material}
    >
      <planeGeometry args={[18, 18]} />
    </mesh>
  );
}
