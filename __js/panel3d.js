/* =========================================================
   EVERGREEN — 3D Electrical Panel (Three.js)
   Builds an LT panel procedurally and assembles it stage by
   stage as the hero is scrolled:
     0 Blueprint → 1 Enclosure → 2 Busbars → 3 Switchgear
     → 4 Wiring → 5 Door closes & panel powers on
   Scroll progress arrives from main.js via "hero:progress".
   All colours are read from the CSS :root variables.
   ========================================================= */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('panelCanvas');
const stageEl = document.getElementById('panelStage');

function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

if (canvas && stageEl) {
  if (!webglAvailable() || typeof window.gsap === 'undefined') {
    document.documentElement.classList.add('no-webgl');
  } else {
    try { init(); } catch (err) {
      console.error('[panel3d]', err);
      document.documentElement.classList.add('no-webgl');
    }
  }
}

function init() {
  const gsap = window.gsap;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Palette from :root ---------- */
  const COL = {
    green:    cssVar('--eg-green', '#61A01E'),
    green400: cssVar('--eg-green-400', '#7DBE34'),
    green300: cssVar('--eg-green-300', '#A9DA6E'),
    charcoal: cssVar('--eg-charcoal', '#4D4D4D'),
    steel:    cssVar('--eg-steel', '#D9DBD5'),
    steelDk:  cssVar('--eg-steel-dark', '#B9BCB4'),
    ink:      cssVar('--eg-ink', '#141613'),
    r:        cssVar('--eg-phase-r', '#D8432F'),
    y:        cssVar('--eg-phase-y', '#EEB31B'),
    b:        cssVar('--eg-phase-b', '#2B67D8'),
  };

  /* ---------- Renderer / scene / camera ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const cam = { dist: 10, zoom: 1.12, lift: 0.5 };

  // lights
  scene.add(new THREE.HemisphereLight(0xffffff, 0x223322, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.6);
  key.position.set(4, 6, 6); scene.add(key);
  const rim = new THREE.PointLight(new THREE.Color(COL.green), 6, 12, 2);
  rim.position.set(-3, 2, -2.5); scene.add(rim);
  const powerLight = new THREE.PointLight(new THREE.Color(COL.green300), 0, 6, 2);
  powerLight.position.set(0, 0.2, 2.2); scene.add(powerLight);

  /* ---------- Groups ---------- */
  const parallax = new THREE.Group(); scene.add(parallax);
  const rig = new THREE.Group(); parallax.add(rig);
  const model = new THREE.Group(); rig.add(model);
  rig.rotation.y = 0.55;

  /* ---------- Dimensions ---------- */
  const W = 2.0, H = 3.0, D = 0.9, T = 0.04;
  const plateZ = -D / 2 + T + 0.02;
  const devZ = plateZ + 0.03;

  /* ---------- Materials ---------- */
  const M = {
    steel:   new THREE.MeshStandardMaterial({ color: COL.steel, metalness: 0.35, roughness: 0.42 }),
    plinth:  new THREE.MeshStandardMaterial({ color: '#1c1e1b', metalness: 0.2, roughness: 0.7 }),
    plate:   new THREE.MeshStandardMaterial({ color: '#c3c7bf', metalness: 0.75, roughness: 0.32 }),
    rail:    new THREE.MeshStandardMaterial({ color: '#cfd2cc', metalness: 0.9, roughness: 0.25 }),
    duct:    new THREE.MeshStandardMaterial({ color: '#8f938c', metalness: 0.05, roughness: 0.85 }),
    device:  new THREE.MeshStandardMaterial({ color: '#f1f1ec', metalness: 0.05, roughness: 0.55 }),
    dark:    new THREE.MeshStandardMaterial({ color: '#2a2c29', metalness: 0.3, roughness: 0.5 }),
    black:   new THREE.MeshStandardMaterial({ color: '#121311', metalness: 0.3, roughness: 0.45 }),
    green:   new THREE.MeshStandardMaterial({ color: COL.green, metalness: 0.2, roughness: 0.45 }),
    chrome:  new THREE.MeshStandardMaterial({ color: '#e5e7e2', metalness: 1, roughness: 0.18 }),
    insul:   new THREE.MeshStandardMaterial({ color: '#3b3d39', metalness: 0.1, roughness: 0.6 }),
    louver:  new THREE.MeshStandardMaterial({ color: COL.steelDk, metalness: 0.3, roughness: 0.5 }),
  };
  const phaseMat = [COL.r, COL.y, COL.b, '#1a1a1a'].map(c =>
    new THREE.MeshStandardMaterial({ color: c, metalness: 0.45, roughness: 0.35 }));

  const box = (w, h, d, mat, x = 0, y = 0, z = 0, parent = model) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); parent.add(m); return m;
  };
  const cyl = (r, h, mat, x, y, z, parent, seg = 24) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), mat);
    m.rotation.x = Math.PI / 2; m.position.set(x, y, z); parent.add(m); return m;
  };

  /* =====================================================
     0. BLUEPRINT (wireframe drawn in on load)
  ===================================================== */
  const bpMat = new THREE.LineBasicMaterial({ color: COL.green300, transparent: true, opacity: 0.95 });
  const blueprint = new THREE.Group(); model.add(blueprint);
  const bpLines = [];
  const bpBox = (w, h, d, x, y, z) => {
    const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d));
    const l = new THREE.LineSegments(g, bpMat);
    l.position.set(x, y, z); blueprint.add(l);
    l.userData.count = g.attributes.position.count;
    g.setDrawRange(0, 0);
    bpLines.push(l);
  };
  bpBox(W, H, D, 0, 0, 0);
  bpBox(W + 0.06, 0.16, D + 0.06, 0, -H / 2 - 0.08, 0);
  bpBox(W - 0.24, H - 0.28, 0.02, 0, 0, plateZ);
  bpBox(W - 0.4, 0.42, 0.05, 0, 0.96, plateZ + 0.1);          // busbar zone
  bpBox(0.36, 0.5, 0.22, -0.5, 0.45, devZ + 0.1);              // incomer
  bpBox(W - 0.4, 0.2, 0.13, 0, -0.1, devZ + 0.07);             // MCB row 1
  bpBox(W - 0.4, 0.2, 0.13, 0, -0.55, devZ + 0.07);            // MCB row 2
  bpBox(W - 0.4, 0.12, 0.08, 0, -1.05, devZ + 0.04);           // terminals
  // dimension ticks
  const dimG = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-W / 2, H / 2 + 0.25, D / 2), new THREE.Vector3(W / 2, H / 2 + 0.25, D / 2),
    new THREE.Vector3(-W / 2, H / 2 + 0.17, D / 2), new THREE.Vector3(-W / 2, H / 2 + 0.33, D / 2),
    new THREE.Vector3(W / 2, H / 2 + 0.17, D / 2), new THREE.Vector3(W / 2, H / 2 + 0.33, D / 2),
    new THREE.Vector3(W / 2 + 0.25, -H / 2, D / 2), new THREE.Vector3(W / 2 + 0.25, H / 2, D / 2),
    new THREE.Vector3(W / 2 + 0.17, -H / 2, D / 2), new THREE.Vector3(W / 2 + 0.33, -H / 2, D / 2),
    new THREE.Vector3(W / 2 + 0.17, H / 2, D / 2), new THREE.Vector3(W / 2 + 0.33, H / 2, D / 2),
  ]);
  const dims = new THREE.LineSegments(dimG, bpMat);
  dims.userData.count = dimG.attributes.position.count; dimG.setDrawRange(0, 0);
  blueprint.add(dims); bpLines.push(dims);
  const bpState = { draw: 0 };

  /* =====================================================
     1. ENCLOSURE
  ===================================================== */
  const enclosure = [
    { m: box(W, H, T, M.steel, 0, 0, -D / 2 + T / 2),                  from: { z: -2.5 } },
    { m: box(T, H, D, M.steel, -W / 2 + T / 2, 0, 0),                  from: { x: -3 } },
    { m: box(T, H, D, M.steel, W / 2 - T / 2, 0, 0),                   from: { x: 3 } },
    { m: box(W, T, D, M.steel, 0, H / 2 - T / 2, 0),                   from: { y: 2.5 } },
    { m: box(W, T, D, M.steel, 0, -H / 2 + T / 2, 0),                  from: { y: -2 } },
    { m: box(W + 0.06, 0.16, D + 0.06, M.plinth, 0, -H / 2 - 0.08, 0), from: { y: -1.5 } },
    { m: box(W + 0.1, 0.05, D + 0.12, M.steel, 0, H / 2 + 0.025, 0.01), from: { y: 3 } },
  ];
  // front frame lips (visible when the door is open)
  enclosure.push({ m: box(0.08, H, 0.03, M.steel, -W / 2 + 0.04, 0, D / 2 - 0.015), from: { x: -3 } });
  enclosure.push({ m: box(0.08, H, 0.03, M.steel, W / 2 - 0.04, 0, D / 2 - 0.015), from: { x: 3 } });

  /* =====================================================
     2. MOUNTING PLATE + BUSBARS
  ===================================================== */
  const plate = box(W - 0.24, H - 0.28, 0.02, M.plate, 0, 0, plateZ);
  const busbarGroup = new THREE.Group(); model.add(busbarGroup);
  const insulators = [-0.72, 0, 0.72].map(x => box(0.07, 0.52, 0.1, M.insul, x, 0.96, plateZ + 0.06, busbarGroup));
  const busbars = [0, 1, 2, 3].map(i =>
    box(W - 0.38, 0.065, 0.018, phaseMat[i], 0, 1.16 - i * 0.135, plateZ + 0.12, busbarGroup));

  /* =====================================================
     3. SWITCHGEAR
  ===================================================== */
  const ducts = [
    box(0.09, H - 0.5, 0.08, M.duct, -0.84, 0, devZ + 0.04),
    box(0.09, H - 0.5, 0.08, M.duct, 0.84, 0, devZ + 0.04),
    box(W - 0.42 - 0.18, 0.08, 0.08, M.duct, 0, 0.15, devZ + 0.04),
    box(W - 0.42 - 0.18, 0.08, 0.08, M.duct, 0, -0.33, devZ + 0.04),
    box(W - 0.42 - 0.18, 0.08, 0.08, M.duct, 0, -0.8, devZ + 0.04),
  ];
  const devices = [];
  // Incomer MCCB
  const mccb = new THREE.Group(); mccb.position.set(-0.5, 0.45, devZ + 0.11); model.add(mccb);
  box(0.36, 0.5, 0.22, M.dark, 0, 0, 0, mccb);
  box(0.24, 0.16, 0.03, M.black, 0, 0.02, 0.12, mccb);
  box(0.06, 0.1, 0.06, M.green, 0, 0.02, 0.16, mccb);
  box(0.2, 0.05, 0.01, M.device, 0, -0.16, 0.115, mccb);
  devices.push(mccb);
  // Outgoing MCCB
  const mccb2 = new THREE.Group(); mccb2.position.set(-0.05, 0.45, devZ + 0.1); model.add(mccb2);
  box(0.28, 0.42, 0.2, M.dark, 0, 0, 0, mccb2);
  box(0.05, 0.09, 0.05, M.black, 0, 0.02, 0.12, mccb2);
  devices.push(mccb2);
  // Contactors
  [0.34, 0.52, 0.7].forEach(x => {
    const c = new THREE.Group(); c.position.set(x, 0.45, devZ + 0.08); model.add(c);
    box(0.15, 0.22, 0.16, M.device, 0, 0, 0, c);
    box(0.15, 0.04, 0.165, M.green, 0, 0.07, 0, c);
    box(0.05, 0.04, 0.02, M.black, 0, -0.03, 0.09, c);
    devices.push(c);
  });
  // DIN rails + MCBs
  const rails = [-0.1, -0.55].map(y => box(W - 0.6, 0.035, 0.012, M.rail, 0, y, devZ + 0.006));
  const mcbs = [];
  [-0.1, -0.55].forEach((y, row) => {
    const n = 9;
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const wide = row === 1 && i === 0;
      const w = wide ? 0.17 : 0.075;
      const x = -0.66 + i * 0.148 + (wide ? 0.04 : 0);
      g.position.set(x, y, devZ + 0.075); model.add(g);
      box(w, 0.2, 0.13, M.device, 0, 0, 0, g);
      box(w * 0.4, 0.05, 0.03, (i % 3 === 0) ? M.green : M.black, 0, 0.01, 0.075, g);
      box(w, 0.025, 0.131, M.dark, 0, -0.075, 0, g);
      mcbs.push(g);
    }
  });
  // Terminals
  const terminals = [];
  for (let i = 0; i < 26; i++) {
    const mat = i % 6 === 5 ? M.green : (i % 6 === 4 ? phaseMat[2] : M.duct);
    terminals.push(box(0.03, 0.12, 0.08, mat, -0.66 + i * 0.053, -1.05, devZ + 0.04));
  }

  /* =====================================================
     4. WIRING (tubes drawn along their length)
  ===================================================== */
  const wires = [];
  const wZ = devZ + 0.2;
  const addWire = (pts, mat) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', 0.2);
    const geo = new THREE.TubeGeometry(curve, 80, 0.013, 6, false);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.userData.total = geo.index.count; mesh.userData.p = 0;
    geo.setDrawRange(0, 0); model.add(mesh); wires.push(mesh);
  };
  // busbars → incomer
  [0, 1, 2].forEach(i => {
    const x = -0.6 + i * 0.1, yb = 1.16 - i * 0.135;
    addWire([[x, yb, plateZ + 0.14], [x, yb - 0.05, wZ], [x, 0.82, wZ], [x, 0.71, devZ + 0.18]], phaseMat[i]);
  });
  // incomer → contactors through top duct
  [0, 1, 2].forEach(i => {
    const x = -0.6 + i * 0.1, xc = 0.34 + i * 0.18;
    addWire([[x, 0.2, devZ + 0.18], [x, 0.15, wZ - 0.04], [(x + xc) / 2, 0.15, wZ - 0.03], [xc, 0.15, wZ - 0.04], [xc, 0.33, devZ + 0.15]], phaseMat[i]);
  });
  // MCB rows → terminals via right duct
  const wireMats = [phaseMat[0], phaseMat[1], phaseMat[2], phaseMat[3], M.dark];
  for (let k = 0; k < 6; k++) {
    const row = k < 3 ? -0.1 : -0.55;
    const x = -0.66 + (k % 3) * 0.296 + 0.148;
    const tx = -0.5 + k * 0.2;
    addWire([[x, row - 0.11, devZ + 0.13], [x, row - 0.2, wZ - 0.05], [x + 0.2, row - 0.23, wZ - 0.05], [0.84, row - 0.23, wZ], [0.84, -0.8, wZ], [tx, -0.85, wZ - 0.05], [tx, -0.99, devZ + 0.09]], wireMats[k % 5]);
  }

  /* =====================================================
     5. DOOR (hinged on the left)
  ===================================================== */
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-W / 2, 0, D / 2); model.add(doorPivot);
  const door = new THREE.Group(); doorPivot.add(door);
  box(W, H, 0.04, M.steel, W / 2, 0, 0.02, door);
  const fz = 0.045; // front face
  // gasket edge (inside)
  box(W - 0.1, H - 0.1, 0.01, M.black, W / 2, 0, -0.005, door);

  // canvas-texture helper
  const canvasTex = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  const screenTex = (big, small) => canvasTex(256, 128, (ctx, w, h) => {
    ctx.fillStyle = '#0b1a07'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = COL.green300; ctx.font = '600 58px "IBM Plex Mono", monospace';
    ctx.textAlign = 'right'; ctx.fillText(big, w - 18, 76);
    ctx.font = '500 22px "IBM Plex Mono", monospace'; ctx.fillStyle = COL.green;
    ctx.textAlign = 'left'; ctx.fillText(small, 16, 112);
  });

  // meters
  const screens = [];
  [[0.55, '415.2', 'V  L-L'], [1.45, '0.99', 'PF  AVG']].forEach(([x, big, small]) => {
    box(0.4, 0.3, 0.05, M.black, x, 0.95, fz, door);
    const mat = new THREE.MeshBasicMaterial({ map: screenTex(big, small), transparent: true, opacity: 0.08, toneMapped: false });
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), mat);
    s.position.set(x, 0.97, fz + 0.026); door.add(s); screens.push(mat);
  });

  // glow sprite texture
  const glowTex = canvasTex(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  });

  // indicator lamps (R Y B + ON + TRIP)
  const lamps = [];
  [[0.5, COL.r], [0.7, COL.y], [0.9, COL.b], [1.3, COL.green400], [1.5, COL.r]].forEach(([x, col], i) => {
    cyl(0.062, 0.03, M.chrome, x, 0.45, fz + 0.015, door);
    const lensMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0, roughness: 0.25, metalness: 0 });
    cyl(0.046, 0.045, lensMat, x, 0.45, fz + 0.03, door);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    sp.scale.set(0.34, 0.34, 1); sp.position.set(x, 0.45, fz + 0.08); door.add(sp);
    lamps.push({ lensMat, sprite: sp, trip: i === 4 });
  });

  // selector switches + push buttons
  [0.7, 1.3].forEach(x => {
    box(0.16, 0.16, 0.02, M.black, x, 0.08, fz + 0.01, door);
    cyl(0.055, 0.05, M.black, x, 0.08, fz + 0.04, door);
    box(0.025, 0.1, 0.03, M.device, x, 0.08, fz + 0.07, door);
  });
  [[0.85, M.green], [1.15, phaseMat[0]]].forEach(([x, m]) => {
    cyl(0.05, 0.02, M.chrome, x, -0.18, fz + 0.01, door);
    cyl(0.038, 0.04, m, x, -0.18, fz + 0.03, door);
  });

  // logo plate
  const plateMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.34), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.4, metalness: 0.1 }));
  plateMesh.position.set(W / 2, -0.58, fz + 0.002); door.add(plateMesh);
  new THREE.TextureLoader().load('assets/images/logo.png', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const ratio = tex.image.height / tex.image.width;
    const lw = 0.86;
    const logo = new THREE.Mesh(new THREE.PlaneGeometry(lw, lw * ratio), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    logo.position.set(W / 2, -0.58, fz + 0.004); door.add(logo);
  });

  // louvres
  for (let i = 0; i < 6; i++) box(0.7, 0.022, 0.03, M.louver, W / 2, -1.02 - i * 0.065, fz + 0.005, door);
  // handle + hinges
  box(0.05, 0.36, 0.05, M.black, W - 0.12, 0, fz + 0.03, door);
  box(0.03, 0.12, 0.03, M.chrome, W - 0.12, 0.05, fz + 0.065, door);
  [1.15, -1.15].forEach(y => cyl(0.025, 0.14, M.chrome, 0, y, 0, door).rotation.set(0, 0, 0));

  /* =====================================================
     Floor glow + grid + floating sparks
  ===================================================== */
  const floorY = -H / 2 - 0.165;
  const floorTex = canvasTex(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  });
  const floorMat = new THREE.MeshBasicMaterial({ map: floorTex, color: COL.green, transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = floorY; rig.add(floor);
  const grid = new THREE.GridHelper(8, 32, COL.green, COL.green);
  grid.material.transparent = true; grid.material.opacity = 0.12; grid.position.y = floorY - 0.001; rig.add(grid);

  const N = 140;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(N * 3), pSpeed = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 6;
    pPos[i * 3 + 1] = floorY + Math.random() * 4.5;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
    pSpeed[i] = 0.1 + Math.random() * 0.35;
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: COL.green300, size: 0.025, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending });
  const particles = new THREE.Points(pGeo, pMat); rig.add(particles);

  /* =====================================================
     TIMELINE  (6 units ≈ 6 stages, scrubbed by scroll)
  ===================================================== */
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });

  // Camera & rotation path across the whole build
  tl.to(rig.rotation, { y: 0.32, duration: 2.5, ease: 'sine.inOut' }, 0)
    .to(rig.rotation, { y: 0.12, duration: 2.5, ease: 'sine.inOut' }, 2.5)
    .to(rig.rotation, { y: -0.3, duration: 1, ease: 'sine.inOut' }, 5)
    .to(cam, { zoom: 0.98, lift: 0.25, duration: 4, ease: 'sine.inOut' }, 1)
    .to(cam, { zoom: 1.05, lift: 0.15, duration: 1, ease: 'sine.inOut' }, 5);

  // 1 — enclosure parts fly in
  enclosure.forEach((p, i) => {
    tl.from(p.m.position, { ...p.from, duration: 0.85 }, 0.55 + i * 0.07);
    tl.from(p.m.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.01 }, 0.55 + i * 0.07);
  });
  tl.to(bpMat, { opacity: 0.12, duration: 0.8, ease: 'none' }, 1.1);

  // 2 — plate + busbars
  tl.from(plate.position, { z: plateZ - 1.6, duration: 0.6 }, 2.0)
    .from(plate.scale, { x: 0.001, y: 0.001, duration: 0.01 }, 2.0);
  insulators.forEach((m, i) => tl.from(m.scale, { y: 0.001, duration: 0.4, ease: 'back.out(2)' }, 2.25 + i * 0.06));
  busbars.forEach((m, i) => tl.from(m.scale, { x: 0.001, duration: 0.5, ease: 'power2.inOut' }, 2.4 + i * 0.1));

  // 3 — ducts, breakers, rails, MCBs
  ducts.forEach((m, i) => tl.from(m.scale, i < 2 ? { y: 0.001, duration: 0.45 } : { x: 0.001, duration: 0.45 }, 3.0 + i * 0.05));
  rails.forEach((m, i) => tl.from(m.scale, { x: 0.001, duration: 0.35 }, 3.1 + i * 0.06));
  devices.forEach((g, i) => {
    tl.from(g.position, { z: g.position.z + 0.9, duration: 0.45 }, 3.25 + i * 0.07)
      .from(g.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, ease: 'back.out(1.8)' }, 3.25 + i * 0.07);
  });
  mcbs.forEach((g, i) => {
    tl.from(g.position, { z: g.position.z + 0.7, duration: 0.3 }, 3.45 + i * 0.022)
      .from(g.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.3, ease: 'back.out(2)' }, 3.45 + i * 0.022);
  });

  // 4 — wiring + terminals
  terminals.forEach((m, i) => tl.from(m.scale, { y: 0.001, duration: 0.2 }, 4.0 + i * 0.012));
  wires.forEach((w, i) => tl.to(w.userData, { p: 1, duration: 0.55, ease: 'power1.inOut' }, 4.05 + i * 0.045));

  // 5 — door arrives open, swings shut, panel powers on
  doorPivot.rotation.y = -1.85;
  tl.from(doorPivot.position, { x: -W / 2 - 4.5, duration: 0.5 }, 5.0)
    .to(doorPivot.rotation, { y: 0, duration: 0.45, ease: 'power2.inOut' }, 5.35)
    .to(bpMat, { opacity: 0, duration: 0.3 }, 5.4);
  lamps.forEach((l, i) => {
    const target = l.trip ? 0.25 : 2.6;
    tl.to(l.lensMat, { emissiveIntensity: target, duration: 0.12, ease: 'none' }, 5.78 + i * 0.03)
      .to(l.sprite.material, { opacity: l.trip ? 0.08 : 0.95, duration: 0.12, ease: 'none' }, 5.78 + i * 0.03);
  });
  screens.forEach((m, i) => tl.to(m, { opacity: 1, duration: 0.12, ease: 'none' }, 5.8 + i * 0.05));
  tl.to(powerLight, { intensity: 4, duration: 0.15, ease: 'none' }, 5.8)
    .to(floorMat, { opacity: 0.7, duration: 0.2, ease: 'none' }, 5.8)
    .to(rim, { intensity: 10, duration: 0.2, ease: 'none' }, 5.8);
  tl.set({}, {}, 6); // pin total duration to exactly 6

  /* =====================================================
     Progress, intro draw, pointer parallax
  ===================================================== */
  let target = typeof window.__heroProgress === 'number' ? window.__heroProgress : 0;
  let current = reduceMotion ? 1 : target;
  if (reduceMotion) target = 1;
  document.addEventListener('hero:progress', e => { target = reduceMotion ? 1 : e.detail; });

  const startIntro = () => {
    if (reduceMotion) { bpState.draw = 1; return; }
    gsap.to(bpState, { draw: 1, duration: 2.4, ease: 'power2.inOut' });
  };
  if (window.__egReady) startIntro(); else document.addEventListener('eg:ready', startIntro, { once: true });
  // safety: draw blueprint anyway if ready never fires
  setTimeout(() => { if (bpState.draw === 0) startIntro(); }, 4000);

  const pointer = { x: 0, y: 0 }, pTarget = { x: 0, y: 0 };
  window.addEventListener('pointermove', e => {
    pTarget.x = (e.clientX / window.innerWidth - 0.5) * 2;
    pTarget.y = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  /* ---------- Resize ---------- */
  function resize() {
    const w = stageEl.clientWidth, h = stageEl.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const needH = 4.3, needW = 4.4;
    const dv = (needH / 2) / Math.tan(halfFov);
    const dh = (needW / 2) / (Math.tan(halfFov) * camera.aspect);
    cam.dist = Math.max(dv, dh);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(stageEl);
  resize();

  /* ---------- Visibility ---------- */
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 }).observe(stageEl);

  /* ---------- 3D-anchored callouts ---------- */
  const callouts = [
    { key: 'enclosure',  obj: model, pos: [W / 2, 1.05, D / 2], from: 0.19, to: 0.33 },
    { key: 'busbar',     obj: model, pos: [W / 2 - 0.25, 0.97, plateZ + 0.12], from: 0.36, to: 0.5 },
    { key: 'switchgear', obj: model, pos: [-0.68, 0.45, devZ + 0.22], from: 0.53, to: 0.67 },
    { key: 'wiring',     obj: model, pos: [0.84, -0.45, wZ], from: 0.7, to: 0.83 },
    { key: 'meter',      obj: door,  pos: [1.65, 0.95, 0.08], from: 0.93, to: 1.01 },
  ].map(c => ({ ...c, el: stageEl.querySelector(`.callout[data-anchor="${c.key}"]`), v: new THREE.Vector3() }))
   .filter(c => c.el);
  function updateCallouts(p) {
    const w = stageEl.clientWidth, h = stageEl.clientHeight;
    callouts.forEach(c => {
      const on = p >= c.from && p < c.to;
      c.el.classList.toggle('is-on', on);
      if (!on) return;
      c.v.set(...c.pos); c.obj.localToWorld(c.v); c.v.project(camera);
      const x = (c.v.x * 0.5 + 0.5) * w, y = (-c.v.y * 0.5 + 0.5) * h;
      const left = c.el.classList.contains('callout--left');
      c.el.style.transform = `translate(${left ? x - c.el.offsetWidth : x}px, ${y}px) translateY(-50%)`;
    });
  }

  /* ---------- Render loop ---------- */
  const clock = new THREE.Clock();
  function frame() {
    requestAnimationFrame(frame);
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!visible) return;

    // ease scroll progress into the timeline
    current += (target - current) * Math.min(1, dt * 6);
    if (Math.abs(target - current) < 0.0005) current = target;
    tl.progress(current);

    // blueprint draw-in
    bpLines.forEach(l => l.geometry.setDrawRange(0, Math.floor(l.userData.count * bpState.draw / 2) * 2));
    // wires
    wires.forEach(w => {
      const n = Math.floor(w.userData.total * w.userData.p / 3) * 3;
      w.geometry.setDrawRange(0, n); w.visible = n > 0;
    });

    // pointer parallax + idle float
    pointer.x += (pTarget.x - pointer.x) * 0.05;
    pointer.y += (pTarget.y - pointer.y) * 0.05;
    parallax.rotation.y = pointer.x * 0.18;
    parallax.rotation.x = pointer.y * 0.06;
    model.position.y = Math.sin(t * 0.8) * 0.04;

    // particles drift upward
    const arr = pGeo.attributes.position.array;
    for (let i = 0; i < N; i++) {
      arr[i * 3 + 1] += pSpeed[i] * dt * (0.4 + current * 1.2);
      if (arr[i * 3 + 1] > floorY + 4.6) arr[i * 3 + 1] = floorY;
    }
    pGeo.attributes.position.needsUpdate = true;

    // powered: lamps breathe slightly, trip lamp off
    if (current > 0.97) {
      const pulse = 0.85 + Math.sin(t * 3) * 0.15;
      lamps.forEach(l => { if (!l.trip) l.sprite.material.opacity = 0.95 * pulse; });
    }

    // camera
    camera.position.set(0, cam.lift, cam.dist * cam.zoom);
    camera.lookAt(0, -0.05, 0);
    camera.updateMatrixWorld(); scene.updateMatrixWorld();

    renderer.render(scene, camera);
    updateCallouts(current);
  }
  frame();
}
