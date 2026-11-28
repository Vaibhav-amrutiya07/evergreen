/* =========================================================
   EVERGREEN — 3D logo preloader (Three.js)
   The logo's "Σ" mark is rebuilt as four extruded pieces that
   fly in as a green wireframe, solidify, lock together, and
   flash "on" when loading completes (event from main.js).
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('preloaderCanvas');
const root = document.documentElement;

function cssVar(n, f) { return getComputedStyle(root).getPropertyValue(n).trim() || f; }
function hasGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

if (canvas && document.getElementById('preloader')) {
  if (!hasGL() || !window.gsap) root.classList.add('no-webgl-pre');
  else { try { init(); } catch (e) { console.error('[preloader3d]', e); root.classList.add('no-webgl-pre'); } }
}

function init() {
  const gsap = window.gsap;
  const GREEN = cssVar('--eg-green', '#61A01E');
  const GREEN3 = cssVar('--eg-green-300', '#A9DA6E');
  const GREY = cssVar('--eg-charcoal', '#4D4D4D');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 9.5);

  const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(3, 4, 5); scene.add(key);
  const rim = new THREE.PointLight(new THREE.Color(GREEN), 8, 12, 2); rim.position.set(-3, 2, -2); scene.add(rim);
  const flash = new THREE.PointLight(new THREE.Color(GREEN3), 0, 10, 2); flash.position.set(0, 0, 3); scene.add(flash);

  /* ---------- the mark (traced from the logo, units ≈ 1/100 px) ---------- */
  const P = (pts) => pts.map(([x, y]) => new THREE.Vector2((x - 200) / 100, -(y - 200) / 100));
  const pieces = [
    { pts: P([[85, 70], [390, 85], [325, 135], [190, 128], [150, 105]]),                  col: GREY,  from: [-3.5, 3, -2] },
    { pts: P([[190, 128], [222, 172], [15, 382], [125, 215], [160, 165]]),                col: GREY,  from: [-4, -3, -1] },
    { pts: P([[15, 15], [160, 140], [218, 205], [172, 212]]),                              col: GREEN, from: [-4, 4, 1] },
    { pts: P([[85, 323], [150, 240], [215, 215], [185, 262], [325, 255], [390, 305]]),    col: GREEN, from: [4, -3, 1] },
  ];

  const mark = new THREE.Group(); scene.add(mark);
  const spin = new THREE.Group(); mark.add(spin);
  const extrude = { depth: 0.32, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3, curveSegments: 4 };

  const solids = [], wires = [];
  pieces.forEach((pc, i) => {
    const geo = new THREE.ExtrudeGeometry(new THREE.Shape(pc.pts), extrude);
    geo.translate(0, 0, -0.16 + (pc.col === GREEN ? 0.06 : 0));
    const isGreen = pc.col === GREEN;
    const mat = new THREE.MeshPhysicalMaterial({
      color: pc.col, metalness: isGreen ? 0.35 : 0.75, roughness: isGreen ? 0.3 : 0.28,
      clearcoat: 1, clearcoatRoughness: 0.15,
      emissive: isGreen ? GREEN : '#000000', emissiveIntensity: 0,
      transparent: true, opacity: 0
    });
    const mesh = new THREE.Mesh(geo, mat);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), new THREE.LineBasicMaterial({ color: GREEN3, transparent: true, opacity: 0 }));
    const g = new THREE.Group(); g.add(mesh); g.add(edges); spin.add(g);
    g.position.set(...pc.from);
    g.rotation.set((Math.random() - .5) * 3, (Math.random() - .5) * 3, (Math.random() - .5) * 2);
    solids.push(mesh); wires.push(edges);
    pc.group = g;
  });

  // orbit ring of particles
  const N = 180, ringGeo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, r = 2.9 + (Math.random() - .5) * .25;
    pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r; pos[i * 3 + 2] = (Math.random() - .5) * .3;
  }
  ringGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const ringMat = new THREE.PointsMaterial({ color: GREEN3, size: 0.035, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
  const orbit = new THREE.Points(ringGeo, ringMat); orbit.rotation.x = 1.15; scene.add(orbit);

  /* ---------- assembly timeline ---------- */
  const tl = gsap.timeline({ delay: .15 });
  pieces.forEach((pc, i) => {
    tl.to(wires[i].material, { opacity: 1, duration: .4 }, i * .12)
      .to(pc.group.position, { x: 0, y: 0, z: 0, duration: 1.5, ease: 'expo.out' }, i * .12)
      .to(pc.group.rotation, { x: 0, y: 0, z: 0, duration: 1.5, ease: 'expo.out' }, i * .12)
      .to(solids[i].material, { opacity: 1, duration: .8, ease: 'power2.inOut' }, .9 + i * .1)
      .to(wires[i].material, { opacity: .12, duration: .8 }, 1.1 + i * .1);
  });
  tl.to(ringMat, { opacity: .8, duration: 1 }, .6)
    .fromTo(spin.rotation, { y: -Math.PI * 0.9 }, { y: 0, duration: 2.2, ease: 'expo.out' }, 0);

  /* ---------- "power on" when loading completes ---------- */
  document.addEventListener('preloader:complete', () => {
    const t = gsap.timeline();
    solids.forEach(m => { if (m.material.emissive.getHex() !== 0) t.to(m.material, { emissiveIntensity: 1.6, duration: .12, yoyo: true, repeat: 3 }, 0); });
    t.to(flash, { intensity: 40, duration: .1, yoyo: true, repeat: 3 }, 0)
      .to(wires.map(w => w.material), { opacity: .9, duration: .1, yoyo: true, repeat: 3 }, 0)
      .to(mark.scale, { x: 1.1, y: 1.1, z: 1.1, duration: .25, yoyo: true, repeat: 1, ease: 'power2.out' }, 0)
      .to(spin.rotation, { y: Math.PI * 2, duration: 1.4, ease: 'power3.inOut' }, .3);
  }, { once: true });

  /* ---------- pointer tilt ---------- */
  const tgt = { x: 0, y: 0 };
  window.addEventListener('pointermove', e => { tgt.x = (e.clientX / innerWidth - .5); tgt.y = (e.clientY / innerHeight - .5); }, { passive: true });

  /* ---------- size & loop ---------- */
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(canvas); resize();

  let alive = true;
  const clock = new THREE.Clock();
  (function loop() {
    if (!alive) return;
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    mark.rotation.y += ((tgt.x * .5) - mark.rotation.y) * .05;
    mark.rotation.x += ((tgt.y * .3) - mark.rotation.x) * .05;
    mark.position.y = Math.sin(t * 1.4) * .06;
    orbit.rotation.z = t * .25;
    renderer.render(scene, camera);
  })();

  document.addEventListener('preloader:gone', () => {
    alive = false;
    renderer.dispose(); pmrem.dispose();
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  }, { once: true });
}
