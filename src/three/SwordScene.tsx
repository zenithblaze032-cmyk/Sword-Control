import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { SwordSwarm } from './SwordSwarm';
import { MagicCircle } from './MagicCircle';
import { Starfield } from './Starfield';
import { TargetCursor } from './TargetCursor';

export function SwordScene() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 18], fov: 50, near: 0.1, far: 160 }}
      gl={{ antialias: false, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', background: '#03060a' }}
    >
      <color attach="background" args={['#03060a']} />
      <Starfield />
      <MagicCircle />
      <TargetCursor />
      <SwordSwarm />
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={0.35}
          luminanceSmoothing={0.25}
          intensity={1.15}
        />
      </EffectComposer>
    </Canvas>
  );
}
