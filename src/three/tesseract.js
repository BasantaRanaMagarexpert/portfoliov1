import * as THREE from 'three';

/*
 * A tesseract (4D hypercube) that rotates through the W axis and is projected into 3D.
 * 16 vertices with coordinates of +/-1 on four axes; two vertices share an edge when
 * they differ in exactly one coordinate.
 */
const VERTICES = [];
const EDGES = [];

for (let i = 0; i < 16; i++) {
  VERTICES.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
}
for (let i = 0; i < 16; i++) {
  for (let bit = 0; bit < 4; bit++) {
    const j = i ^ (1 << bit);
    if (j > i) EDGES.push([i, j]);
  }
}

/** Rotate point `p` in the plane of axes i and j by angle a. */
const rotate = (p, i, j, a) => {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const x = p[i];
  const y = p[j];
  p[i] = x * c - y * s;
  p[j] = x * s + y * c;
};

/**
 * @param size     overall size
 * @param colorA   colour of the near (low W) side
 * @param colorB   colour of the far (high W) side
 * @param opacity  line opacity
 * @param texture  glow texture for the vertex dots
 * @returns a Group with a `step(time, speed)` method to call every frame
 */
export function createTesseract(size, colorA, colorB, opacity, texture) {
  const group = new THREE.Group();
  const linePos = new Float32Array(EDGES.length * 6);
  const lineCol = new Float32Array(EDGES.length * 6);
  const lineGeo = new THREE.BufferGeometry();
  const dotPos = new Float32Array(48);
  const dotCol = new Float32Array(48);
  const dotGeo = new THREE.BufferGeometry();
  const tmp = new THREE.Color();
  const near = new THREE.Color(colorA);
  const far = new THREE.Color(colorB);
  const work = VERTICES.map(() => [0, 0, 0, 0]);

  lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
  lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3));
  dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
  dotGeo.setAttribute('color', new THREE.BufferAttribute(dotCol, 3));

  const lines = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  const dots = new THREE.Points(
    dotGeo,
    new THREE.PointsMaterial({
      size: size * 0.7,
      map: texture,
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  lines.frustumCulled = dots.frustumCulled = false;
  group.add(lines, dots);

  group.step = (t, k) => {
    VERTICES.forEach((v, i) => {
      const p = work[i];
      p[0] = v[0];
      p[1] = v[1];
      p[2] = v[2];
      p[3] = v[3];
      rotate(p, 0, 3, t * 0.5 * k);
      rotate(p, 1, 3, t * 0.33 * k);
      rotate(p, 2, 3, t * 0.21 * k);
      rotate(p, 0, 2, t * 0.17 * k);
      // perspective projection from 4D to 3D, and a colour fade along the W axis
      const scale = (size * 2.4) / (3.6 - p[3]);
      const depth = Math.min(1, Math.max(0, (p[3] + 2) / 4));
      tmp
        .copy(near)
        .lerp(far, depth)
        .multiplyScalar(0.4 + 0.8 * depth);
      dotPos[i * 3] = p[0] * scale;
      dotPos[i * 3 + 1] = p[1] * scale;
      dotPos[i * 3 + 2] = p[2] * scale;
      dotCol[i * 3] = tmp.r;
      dotCol[i * 3 + 1] = tmp.g;
      dotCol[i * 3 + 2] = tmp.b;
    });

    EDGES.forEach(([a, b], e) => {
      for (let end = 0; end < 2; end++) {
        const vertex = end ? b : a;
        for (let c = 0; c < 3; c++) {
          linePos[e * 6 + end * 3 + c] = dotPos[vertex * 3 + c];
          lineCol[e * 6 + end * 3 + c] = dotCol[vertex * 3 + c];
        }
      }
    });

    lineGeo.attributes.position.needsUpdate = true;
    lineGeo.attributes.color.needsUpdate = true;
    dotGeo.attributes.position.needsUpdate = true;
    dotGeo.attributes.color.needsUpdate = true;
  };

  return group;
}
