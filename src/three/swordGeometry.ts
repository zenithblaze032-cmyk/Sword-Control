import * as THREE from 'three';

/**
 * Builds a single low-poly stylized flying sword BufferGeometry oriented along +Y.
 * Vertex attributes:
 *  - position: 3D vertex coordinates (tip at +1.0, hilt at -0.35)
 *  - uv: (u = 0..1 edge-to-center indicator, v = 0..1 hilt-to-tip progress)
 */
export function createSwordGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    uva: [number, number],
    uvb: [number, number],
    uvc: [number, number]
  ) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(uva[0], uva[1], uvb[0], uvb[1], uvc[0], uvc[1]);
  };

  // Helper to push a 4-sided diamond prism segment between y0 and y1
  const addDiamondRing = (
    y0: number,
    rx0: number,
    rz0: number,
    y1: number,
    rx1: number,
    rz1: number,
    v0: number,
    v1: number
  ) => {
    const p0: [number, number, number][] = [
      [0, y0, rz0],
      [rx0, y0, 0],
      [0, y0, -rz0],
      [-rx0, y0, 0],
    ];
    const p1: [number, number, number][] = [
      [0, y1, rz1],
      [rx1, y1, 0],
      [0, y1, -rz1],
      [-rx1, y1, 0],
    ];
    const uVals = [1.0, 0.15, 1.0, 0.15];

    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      pushTri(p0[i], p0[next], p1[next], [uVals[i], v0], [uVals[next], v0], [uVals[next], v1]);
      pushTri(p0[i], p1[next], p1[i], [uVals[i], v0], [uVals[next], v1], [uVals[i], v1]);
    }
  };

  // 1. Elongated blade tip pyramid: y = 0.35 -> 1.25
  const tip: [number, number, number] = [0, 1.25, 0];
  const mid: [number, number, number][] = [
    [0, 0.35, 0.028],
    [0.085, 0.35, 0],
    [0, 0.35, -0.028],
    [-0.085, 0.35, 0],
  ];
  const midU = [1.0, 0.1, 1.0, 0.1];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    pushTri(mid[i], mid[next], tip, [midU[i], 0.55], [midU[next], 0.55], [1.0, 1.0]);
  }

  // 2. Lower blade body: y = 0.04 -> 0.35
  addDiamondRing(0.04, 0.072, 0.024, 0.35, 0.085, 0.028, 0.3, 0.55);

  // 3. Crossguard (wide winged diamond): y = -0.04 -> 0.04
  addDiamondRing(-0.04, 0.25, 0.036, 0.0, 0.28, 0.042, 0.24, 0.28);
  addDiamondRing(0.0, 0.28, 0.042, 0.04, 0.08, 0.026, 0.28, 0.3);

  // 4. Hilt grip: y = -0.34 -> -0.04
  addDiamondRing(-0.34, 0.028, 0.024, -0.04, 0.038, 0.028, 0.0, 0.24);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}
