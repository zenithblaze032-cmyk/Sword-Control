import * as THREE from 'three';

/**
 * Builds a low-poly Feather-Wing Spirit Rapier (羽翼灵剑) BufferGeometry oriented along +Y.
 * Vertex attributes:
 *  - position: 3D vertex coordinates (tip at +1.28, pommel at -0.38)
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
    const uVals = [1.0, 0.12, 1.0, 0.12];

    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      pushTri(p0[i], p0[next], p1[next], [uVals[i], v0], [uVals[next], v0], [uVals[next], v1]);
      pushTri(p0[i], p1[next], p1[i], [uVals[i], v0], [uVals[next], v1], [uVals[i], v1]);
    }
  };

  // 1. Needle-thin elongated rapier tip: y = 0.42 -> 1.28
  const tip: [number, number, number] = [0, 1.28, 0];
  const mid: [number, number, number][] = [
    [0, 0.42, 0.022],
    [0.044, 0.42, 0],
    [0, 0.42, -0.022],
    [-0.044, 0.42, 0],
  ];
  const midU = [1.0, 0.1, 1.0, 0.1];
  for (let i = 0; i < 4; i++) {
    const next = (i + 1) % 4;
    pushTri(mid[i], mid[next], tip, [midU[i], 0.55], [midU[next], 0.55], [1.0, 1.0]);
  }

  // 2. Slender rapier blade body: y = 0.04 -> 0.42
  addDiamondRing(0.04, 0.04, 0.018, 0.42, 0.044, 0.022, 0.28, 0.55);

  // 3. Swept-back Feather-Wing Crossguard (left & right wing fins)
  for (const side of [-1, 1] as const) {
    const rootTop: [number, number, number] = [side * 0.035, 0.05, 0];
    const rootBot: [number, number, number] = [side * 0.035, -0.03, 0];
    const rootFront: [number, number, number] = [side * 0.05, 0.01, 0.022];
    const rootBack: [number, number, number] = [side * 0.05, 0.01, -0.022];
    const wingTip: [number, number, number] = [side * 0.24, 0.12, 0];
    const lowerFeather: [number, number, number] = [side * 0.16, -0.06, 0];

    // Upper swept wing
    pushTri(rootTop, rootFront, wingTip, [0.9, 0.3], [0.5, 0.28], [1.0, 0.35]);
    pushTri(rootTop, wingTip, rootBack, [0.9, 0.3], [1.0, 0.35], [0.5, 0.28]);
    // Lower secondary feather
    pushTri(rootFront, rootBot, lowerFeather, [0.5, 0.28], [0.8, 0.24], [0.95, 0.25]);
    pushTri(rootBot, rootBack, lowerFeather, [0.8, 0.24], [0.5, 0.28], [0.95, 0.25]);
  }

  // 4. Slender hilt grip: y = -0.30 -> 0.04
  addDiamondRing(-0.30, 0.02, 0.018, 0.04, 0.03, 0.022, 0.05, 0.28);

  // 5. Pointed spirit pommel: y = -0.38 -> -0.30
  addDiamondRing(-0.38, 0.005, 0.005, -0.30, 0.028, 0.024, 0.0, 0.05);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.computeVertexNormals();
  return geometry;
}
