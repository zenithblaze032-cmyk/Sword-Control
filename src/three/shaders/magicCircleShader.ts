import * as THREE from 'three';

export function createMagicCircleMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform float uOpacity;

      varying vec2 vUv;

      #define PI 3.14159265359

      float ring(float r, float radius, float width) {
        return smoothstep(width, 0.0, abs(r - radius));
      }

      void main() {
        if (uOpacity < 0.01) discard;

        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        float angle = atan(p.y, p.x);

        // Concentric outer & inner rings
        float outerRing = ring(r, 0.92, 0.025) + ring(r, 0.84, 0.012);
        float midRing = ring(r, 0.62, 0.018) + ring(r, 0.56, 0.008);
        float innerRing = ring(r, 0.28, 0.014);

        // Rotating arcane rune ticks between r=0.64 and r=0.82
        float runeBand = smoothstep(0.63, 0.65, r) * (1.0 - smoothstep(0.81, 0.83, r));
        float ticks = step(0.35, sin(angle * 24.0 + uTime * 1.4)) * runeBand * 0.65;

        // Rotating 6-pointed star / hexagram geometry
        float hexAngle = mod(angle + uTime * 0.45, PI / 3.0) - PI / 6.0;
        float hexDist = abs(r * cos(hexAngle) - 0.48);
        float hexLine = smoothstep(0.014, 0.0, hexDist) * step(r, 0.62);

        float hexAngle2 = mod(angle - uTime * 0.45 + PI / 6.0, PI / 3.0) - PI / 6.0;
        float hexDist2 = abs(r * cos(hexAngle2) - 0.48);
        float hexLine2 = smoothstep(0.014, 0.0, hexDist2) * step(r, 0.62);

        float pattern = clamp(outerRing + midRing + innerRing + ticks + hexLine + hexLine2, 0.0, 1.5);

        // Soft ambient radial glow
        float aura = exp(-abs(r - 0.72) * 5.0) * 0.22;

        vec3 gold = vec3(1.0, 0.84, 0.38);
        vec3 emerald = vec3(0.25, 0.95, 0.62);
        vec3 col = mix(gold, emerald, smoothstep(0.25, 0.92, r) * 0.35);

        float alpha = clamp((pattern + aura) * uOpacity * 0.55, 0.0, 0.9);
        gl_FragColor = vec4(col * (0.75 + pattern * 0.3), alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}
