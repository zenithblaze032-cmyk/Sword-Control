import * as THREE from 'three';

export function createSwordShaderMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBurst: { value: 0 },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;

      varying vec2 vUv;
      varying float vSeed;

      void main() {
        vUv = uv;
        vSeed = aSeed;

        #ifdef USE_INSTANCING
          vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
        #else
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        #endif

        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uBurst;

      varying vec2 vUv;
      varying float vSeed;

      void main() {
        // vUv.y: 0.0 (hilt) -> 1.0 (tip)
        // vUv.x: 0.1 (blade edge) -> 1.0 (central spine)
        float tipGlow = smoothstep(0.15, 1.0, vUv.y);
        float coreMask = smoothstep(0.25, 1.0, vUv.x);

        // Subtle per-sword energy shimmer
        float pulse = 0.85 + 0.15 * sin(uTime * 3.5 + vSeed * 40.0);

        vec3 emerald = vec3(0.06, 0.88, 0.52);
        vec3 gold = vec3(1.0, 0.86, 0.36);
        vec3 whiteHot = vec3(1.0, 0.98, 0.88);

        // Mix emerald outer aura with golden central spine and tip
        vec3 color = mix(emerald, gold, clamp(coreMask * 0.65 + tipGlow * 0.45, 0.0, 1.0));
        color = mix(color, whiteHot, pow(tipGlow * coreMask, 2.0) * 0.65);

        // Slight per-sword hue shift so swarm feels rich and layered
        color = mix(color, gold * 1.1, fract(vSeed * 7.13) * 0.25);

        // Boost luminance slightly on formation transitions
        float intensity = (0.72 + tipGlow * 0.55 + uBurst * 0.45) * pulse;
        float alpha = clamp(0.65 + tipGlow * 0.35, 0.0, 1.0);

        gl_FragColor = vec4(color * intensity, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
