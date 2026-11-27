import * as THREE from 'three';
import { NODES } from '../data/nodes.js';
import { prefersReducedMotion as RM, rnd } from '../utils/helpers.js';
import { glowTexture } from './textures.js';
import { createDevice, createHub, ledMaterial } from './devices.js';
import { createTesseract } from './tesseract.js';

const ACCENT = 0xd6b36a;
const MINT = 0x34d399;
const RAIN_COUNT = 280;

/**
 * Builds the interactive 3D network scene inside `container`.
 *
 * @param container    element the WebGL canvas is appended to
 * @param getState     () => ({ cur, hv, busy, go, setHv }) latest React state and callbacks
 * @param labelRefs    React ref holding { [nodeId]: HTMLElement } floating labels
 * @param hubLabelRef  React ref to the label above the hub
 * @param api          React ref the scene fills with { wave, dim, pk } so React can drive it
 * @returns a function that tears everything down
 * @throws if WebGL is not available
 */
export function createScene({ container, getState, labelRefs, hubLabelRef, api }) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  const canvas = renderer.domElement;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
  const root = new THREE.Group();
  const glow = glowTexture();

  const zero = new THREE.Vector3(0, 2, 0);
  const lookTarget = zero.clone();
  const goal = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  const mouse = { x: 0, y: 0 };
  const drag = { active: 0, x: 0, moved: 0 };
  const raycaster = new THREE.Raycaster();

  const nodes = {};
  const picks = [];
  const curves = {};
  const ambient = [];
  const history = [];
  const waves = [];

  let velocity = 0;
  let aspect = 1;
  let width = 1;
  let height = 1;
  let hovered = null;
  let raf;
  let last = performance.now();
  let nextBeat = 1.2;
  let wAngle = 0;

  const sprite = (size, color, opacity) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glow,
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity,
      }),
    );
    s.scale.set(size, size, 1);
    return s;
  };

  const additive = (color, opacity, extra = {}) =>
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      ...extra,
    });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(canvas);
  canvas.style.cursor = 'grab';

  /* ---------- environment ---------- */
  scene.fog = new THREE.FogExp2(0x050507, 0.02);
  scene.add(root, new THREE.AmbientLight(0xb8c0d4, 0.8));

  const light1 = new THREE.PointLight(ACCENT, 2.4, 45);
  const light2 = new THREE.PointLight(0x8fe3c0, 1.4, 45);
  light1.position.set(0, 7, 0);
  light2.position.set(-9, 5, 9);
  scene.add(light1, light2);

  const grid = new THREE.GridHelper(44, 44, MINT, 0x2a2a33);
  grid.position.y = -0.02;
  grid.material.transparent = true;
  grid.material.opacity = 0.3;
  scene.add(grid);

  /* ---------- central hub ---------- */
  const hub = createHub();
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.03, 8, 64), ledMaterial(ACCENT));
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.03, 8, 64), ledMaterial(MINT));
  const hubGlow = sprite(10, ACCENT, 0.5);
  hub.position.y = 0.3;
  ring1.rotation.x = ring2.rotation.x = Math.PI / 2;
  ring1.position.y = 0.3;
  ring2.position.y = 3.2;
  hubGlow.position.y = 1.6;
  root.add(hub, ring1, ring2, hubGlow);

  /* ---------- the 4D object: two tesseracts spinning in opposite directions ---------- */
  const tessA = createTesseract(1.15, ACCENT, MINT, 0.95, glow);
  const tessB = createTesseract(0.5, MINT, 0xd9fbe9, 0.95, glow);
  const column = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.55, 4.6, 16, 1, true),
    additive(ACCENT, 0.1, { side: THREE.DoubleSide }),
  );
  const tessGlow = sprite(7, ACCENT, 0.35);
  column.position.y = 2.9;
  root.add(tessA, tessB, column, tessGlow);

  /* ---------- one device per navigation node ---------- */
  NODES.forEach((n, i) => {
    const angle = (i / NODES.length) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(angle) * 7.5;
    const z = Math.sin(angle) * 6;
    const group = new THREE.Group();
    const device = createDevice(n.device);
    const pad = new THREE.Mesh(
      new THREE.RingGeometry(1.5, 1.75, 48),
      new THREE.MeshBasicMaterial({
        color: n.color,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
      }),
    );
    const halo = sprite(5, n.color, 0.3);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.95, 7, 20, 1, true),
      additive(n.color, 0, { side: THREE.DoubleSide }),
    );
    const orbit = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.022, 6, 56), ledMaterial(n.color));
    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(1.9, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false }),
    );

    group.position.set(x, 0, z);
    device.position.y = 0.9;
    pad.rotation.x = -Math.PI / 2;
    pad.position.y = 0.03;
    halo.position.y = 0.9;
    beam.position.y = 3.5;
    orbit.rotation.x = 1.15;
    orbit.scale.setScalar(0.001);
    hit.position.y = 0.9;
    hit.userData.id = n.id;
    picks.push(hit);
    group.add(device, pad, halo, beam, orbit, hit);

    // data cable from the hub to this node
    const start = new THREE.Vector3(0, 1.4, 0);
    const end = new THREE.Vector3(x, 0.9, z);
    const mid = start.clone().lerp(end, 0.5);
    mid.y = 3.6;
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 40, 0.045, 6, false),
      new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: 0.35 }),
    );
    curves[n.id] = curve;
    root.add(group, tube);
    nodes[n.id] = { group, device, pad, halo, tube, beam, orbit, x, lift: 0, color: n.color };

    // two small lights travelling along the cable, one each way
    for (let k = 0; k < 2; k++) {
      const s = sprite(0.6, n.color, 0.9);
      root.add(s);
      ambient.push({ sprite: s, id: n.id, o: Math.random(), v: 0.1 + Math.random() * 0.08, r: k });
    }
  });

  /* ---------- particles ---------- */
  const starPos = new Float32Array(1200);
  for (let i = 0; i < 1200; i++) starPos[i] = (Math.random() - 0.5) * (i % 3 === 1 ? 14 : 44);
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({
      color: ACCENT,
      size: 0.12,
      map: glow,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(stars);

  // falling data rain = the time axis made visible
  const rainPos = new Float32Array(RAIN_COUNT * 3);
  const rainGeo = new THREE.BufferGeometry();
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainPos[i * 3] = rnd(-17, 17);
    rainPos[i * 3 + 1] = rnd(0, 14);
    rainPos[i * 3 + 2] = rnd(-17, 17);
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({
      color: 0x6ee7a8,
      size: 0.17,
      map: glow,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  rain.frustumCulled = false;
  root.add(rain);

  /* ---------- the travelling packet (shown while navigating) ---------- */
  const packet = sprite(2.2, 0xffffff, 1);
  const trail = Array.from({ length: 6 }, (_, i) => sprite(1.5 - i * 0.2, ACCENT, 0.8 - i * 0.1));
  packet.visible = false;
  root.add(packet);
  trail.forEach((s) => {
    s.visible = false;
    root.add(s);
  });

  /* ---------- expanding ring waves ---------- */
  const makeWave = (position, color, maxScale) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1.05, 64),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 1,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.copy(position);
    ring.position.y = 0.1;
    root.add(ring);
    waves.push({ ring, a: 0, max: maxScale });
  };

  /* ---------- API used by the React side ---------- */
  api.current.wave = (id) => makeWave(nodes[id].group.position, nodes[id].color, 5);
  api.current.dim = () => [
    ((((root.rotation.y * 180) / Math.PI) % 360) + 360) % 360,
    ((wAngle * 180) / Math.PI) % 360,
  ];
  api.current.pk = (from, to, e) => {
    const d = e * 2;
    trail.forEach((s) => s.material.color.setHex(nodes[to].color));
    packet.position.copy(d < 1 ? curves[from].getPoint(1 - d) : curves[to].getPoint(d - 1));
  };

  /* ---------- pointer interaction ---------- */
  const setPointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };
  const hitTest = () => {
    raycaster.setFromCamera(mouse, camera);
    const hit = raycaster.intersectObjects(picks)[0];
    return hit ? hit.object.userData.id : null;
  };

  canvas.addEventListener('pointermove', (e) => {
    setPointer(e);
    if (drag.active) {
      const dx = e.clientX - drag.x;
      drag.x = e.clientX;
      drag.moved += Math.abs(dx);
      velocity = dx * 0.004;
      root.rotation.y += velocity;
      return;
    }
    const id = hitTest();
    if (id !== hovered) {
      hovered = id;
      getState().setHv(id);
      canvas.style.cursor = id ? 'pointer' : 'grab';
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    drag.active = 1;
    drag.x = e.clientX;
    drag.moved = 0;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', (e) => {
    drag.active = 0;
    if (drag.moved < 5) {
      setPointer(e);
      const id = hitTest();
      if (id) getState().go(id);
    }
  });
  canvas.addEventListener('pointerleave', () => {
    hovered = null;
    mouse.x = mouse.y = 0;
    getState().setHv(null);
  });

  /* ---------- resize ---------- */
  const resize = () => {
    width = container.clientWidth || 1;
    height = container.clientHeight || 1;
    renderer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    aspect = width / height;
  };
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(container);

  /* ---------- floating HTML labels follow their 3D objects ---------- */
  const placeLabel = (object, yOffset, el, onTop) => {
    if (!el) return;
    object.getWorldPosition(tmp);
    tmp.y += yOffset;
    tmp.project(camera);
    el.style.transform = `translate(${(tmp.x * 0.5 + 0.5) * width}px,${(-tmp.y * 0.5 + 0.5) * height}px) translate(-50%,0)`;
    el.style.zIndex = onTop ? 99 : Math.max(1, Math.round(50 * (1 - tmp.z)));
  };

  /* ---------- animation loop ---------- */
  const loop = (now) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;
    const { cur, hv, busy } = getState();

    // inertia + idle auto-rotation
    if (!drag.active) {
      root.rotation.y += velocity;
      velocity *= 0.93;
      if (!hv && !busy && !RM) root.rotation.y += dt * 0.07;
    }

    hub.rotation.y += dt * 0.25;
    ring1.rotation.z += dt * 0.6;
    ring2.rotation.z -= dt * 0.8;
    light1.intensity = 2.2 + Math.sin(t * 2) * 0.4;

    wAngle = t * 0.5;
    tessA.step(t, 1);
    tessB.step(t, -1.7);
    tessA.position.y = tessB.position.y = tessGlow.position.y = 5.7 + Math.sin(t * 1.2) * 0.15;
    tessA.rotation.y += dt * 0.18;
    tessB.rotation.x += dt * 0.25;
    tessGlow.material.opacity = 0.28 + Math.sin(t * 2.4) * 0.08;

    NODES.forEach((n) => {
      const o = nodes[n.id];
      const isHover = hv === n.id;
      const isCurrent = cur === n.id;
      const active = isHover || isCurrent || (busy && busy.id === n.id);

      o.lift += ((isHover ? 0.3 : 0) - o.lift) * 0.12;
      o.device.position.y = 0.9 + o.lift + Math.sin(t * 1.3 + o.x) * 0.07;
      o.device.rotation.y += dt * (isHover ? 1.6 : 0.25);
      o.device.scale.setScalar(o.device.scale.x + ((isHover ? 1.15 : 1) - o.device.scale.x) * 0.12);

      o.pad.material.opacity = isHover ? 1 : isCurrent ? 0.9 : 0.5;
      o.pad.material.color.setHex(isCurrent ? 0xffffff : o.color);
      o.halo.material.opacity += ((active ? 0.9 : 0.3) - o.halo.material.opacity) * 0.1;
      o.tube.material.opacity = active ? 0.95 : 0.35;
      o.tube.material.color.setHex(active ? 0xffffff : o.color);
      o.beam.material.opacity += ((active ? 0.22 : 0) - o.beam.material.opacity) * 0.1;
      o.orbit.scale.setScalar(o.orbit.scale.x + ((active ? 1 : 0.001) - o.orbit.scale.x) * 0.12);
      o.orbit.rotation.y += dt * 2.2;
      o.orbit.position.y = 0.9 + o.lift;
    });

    ambient.forEach((a) => {
      a.o = (a.o + a.v * dt) % 1;
      a.sprite.position.copy(curves[a.id].getPoint(a.r ? 1 - a.o : a.o));
    });

    if (!RM) {
      for (let i = 0; i < RAIN_COUNT; i++) {
        let y = rainPos[i * 3 + 1] - dt * (1 + (i % 5) * 0.35);
        if (y < 0) y = 14;
        rainPos[i * 3 + 1] = y;
      }
    }
    rainGeo.attributes.position.needsUpdate = true;

    // heartbeat wave from the hub every few seconds
    if (t > nextBeat) {
      nextBeat = t + 4;
      makeWave(zero.clone().setY(0), ACCENT, 9);
    }
    stars.rotation.y += dt * 0.01;

    for (let i = waves.length; i--;) {
      const w = waves[i];
      const k = (w.a += dt) / 1.2;
      w.ring.scale.setScalar(1 + k * w.max);
      w.ring.material.opacity = Math.max(0, 1 - k);
      if (k > 1) {
        root.remove(w.ring);
        waves.splice(i, 1);
      }
    }

    packet.visible = !!busy;
    trail.forEach((s) => (s.visible = !!busy));
    if (busy) {
      history.unshift(packet.position.clone());
      history.length = Math.min(history.length, 24);
      trail.forEach((s, i) => s.position.copy(history[(i + 1) * 3] || history[history.length - 1]));
    } else {
      history.length = 0;
    }

    // camera follows the mouse, and the packet while navigating
    const distance = Math.max(18, 22 / aspect) * (1 + Math.sin(t * 0.35) * 0.025);
    camera.position.lerp(
      goal.set(mouse.x * 2, distance * 0.42 - mouse.y * 1.2, distance * 0.92),
      0.05,
    );
    lookTarget.lerp(busy ? goal.copy(packet.position).multiplyScalar(0.35) : zero, 0.06);
    camera.lookAt(lookTarget);
    camera.rotateZ(-mouse.x * 0.03);

    renderer.render(scene, camera);
    NODES.forEach((n) => placeLabel(nodes[n.id].group, 2.5, labelRefs.current[n.id], hv === n.id));
    placeLabel(hub, 7.6, hubLabelRef.current, false);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    if (canvas.parentNode === container) container.removeChild(canvas);
    renderer.dispose();
  };
}
