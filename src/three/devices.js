import * as THREE from 'three';

const MINT = 0x34d399;
const GOLD = 0xd6b36a;
const GREY = 0x6b6a70;
const SCREEN = 0x1a1b22;

const bodyMaterial = () =>
  new THREE.MeshStandardMaterial({
    color: 0x16171d,
    metalness: 0.85,
    roughness: 0.3,
    emissive: 0x0a0a0e,
  });

export const ledMaterial = (color) => new THREE.MeshBasicMaterial({ color });

/** Box with a thin glowing outline. Pass a material to get a flat LED-style box instead. */
const box = (w, h, d, x, y, z, material) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material || bodyMaterial());
  mesh.position.set(x, y, z);
  if (!material) {
    mesh.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(mesh.geometry),
        new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.5 }),
      ),
    );
  }
  return mesh;
};

const builders = {
  router() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.5, 32), bodyMaterial());
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.045, 8, 40), ledMaterial(MINT));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.27;
    body.add(
      new THREE.LineSegments(
        new THREE.EdgesGeometry(body.geometry, 30),
        new THREE.LineBasicMaterial({ color: MINT }),
      ),
    );
    g.add(body, ring);
    [-0.65, 0, 0.65].forEach((x) => g.add(box(0.08, 1.1, 0.08, x, 0.8, -0.25)));
    return g;
  },

  switch() {
    const g = new THREE.Group();
    g.add(box(2.7, 0.5, 1.2, 0, 0, 0));
    for (let i = 0; i < 8; i++) {
      g.add(box(0.2, 0.14, 0.05, -1.02 + i * 0.29, 0, 0.62, ledMaterial(i % 3 ? GOLD : MINT)));
    }
    return g;
  },

  server() {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const y = i * 0.52 - 0.5;
      g.add(
        box(1.5, 0.46, 1.1, 0, y, 0),
        box(0.9, 0.06, 0.05, -0.2, y, 0.57, ledMaterial(MINT)),
        box(0.1, 0.1, 0.05, 0.58, y, 0.57, ledMaterial(GOLD)),
      );
    }
    return g;
  },

  firewall() {
    const g = new THREE.Group();
    g.add(box(2.4, 1, 1.2, 0, 0.2, 0));
    for (let r = 0; r < 3; r++) {
      for (let k = 0; k < 4; k++) {
        g.add(
          box(
            0.45,
            0.18,
            0.04,
            -0.85 + k * 0.57 + (r % 2) * 0.28,
            -0.05 + r * 0.3,
            0.62,
            ledMaterial((r + k) % 3 ? GREY : MINT),
          ),
        );
      }
    }
    return g;
  },

  cloud() {
    const g = new THREE.Group();
    [
      [-0.75, 0, 0, 0.65],
      [0.05, 0.4, 0.05, 0.9],
      [0.85, -0.05, 0, 0.62],
      [0, -0.1, 0.55, 0.5],
    ].forEach(([x, y, z, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), bodyMaterial());
      puff.position.set(x, y + 0.35, z);
      puff.add(
        new THREE.LineSegments(
          new THREE.WireframeGeometry(puff.geometry),
          new THREE.LineBasicMaterial({ color: MINT, transparent: true, opacity: 0.22 }),
        ),
      );
      g.add(puff);
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.03, 8, 64), ledMaterial(MINT));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -0.4;
    g.add(ring);
    return g;
  },

  /** Speech bubble with a row of gold stars: the "reviews" node. */
  review() {
    const g = new THREE.Group();
    const tail = box(0.45, 0.45, 0.3, -0.7, 0.2, 0);
    tail.rotation.z = Math.PI / 4;
    g.add(
      box(2.3, 1.3, 0.3, 0, 0.95, 0),
      tail,
      box(2.0, 1.05, 0.05, 0, 0.95, 0.17, ledMaterial(SCREEN)),
    );
    for (let k = 0; k < 5; k++) {
      const star = box(
        0.24,
        0.24,
        0.05,
        -0.8 + k * 0.4,
        1.05,
        0.21,
        ledMaterial(k < 4 ? GOLD : MINT),
      );
      star.rotation.z = Math.PI / 4;
      g.add(star);
    }
    g.add(
      box(1.4, 0.05, 0.02, 0, 0.62, 0.21, ledMaterial(GREY)),
      box(0.9, 0.05, 0.02, -0.25, 0.5, 0.21, ledMaterial(GREY)),
    );
    return g;
  },

  dish() {
    const g = new THREE.Group();
    const dish = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.38),
      new THREE.MeshStandardMaterial({
        color: SCREEN,
        metalness: 0.9,
        roughness: 0.25,
        side: THREE.DoubleSide,
        emissive: 0x0a0a0e,
      }),
    );
    const feed = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 12), ledMaterial(MINT));
    dish.rotation.x = Math.PI * 1.25;
    dish.position.set(0, 1.57, 0.57);
    feed.position.set(0, 1.64, 0.64);
    g.add(dish, feed, box(0.14, 1, 0.14, 0, 0.1, 0), box(0.7, 0.08, 0.7, 0, -0.35, 0));
    return g;
  },

  /** Monitor on a stand: the "about" node. */
  pc() {
    const g = new THREE.Group();
    g.add(
      box(2, 1.25, 0.12, 0, 0.9, 0),
      box(1.8, 1.05, 0.04, 0, 0.9, 0.08, ledMaterial(SCREEN)),
      box(1.2, 0.05, 0.02, 0, 1.05, 0.11, ledMaterial(MINT)),
      box(0.7, 0.05, 0.02, 0, 0.9, 0.11, ledMaterial(GREY)),
      box(0.22, 0.6, 0.22, 0, 0.2, 0),
      box(1.1, 0.08, 0.7, 0, -0.1, 0),
    );
    return g;
  },
};

/** Build the 3D model for a device type ('router', 'switch', 'server', ...). */
export function createDevice(type) {
  return (builders[type] || builders.pc)();
}

/** The central hub: a stack of five rack units. */
export function createHub() {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const y = i * 0.62;
    g.add(box(1.8, 0.54, 1.4, 0, y, 0));
    for (let k = 0; k < 4; k++) {
      g.add(box(0.2, 0.1, 0.05, -0.6 + k * 0.35, y, 0.72, ledMaterial(k % 2 ? GOLD : MINT)));
    }
  }
  return g;
}
