// The 3D stage of an animated song: the scenes (stage, meadow, night sky, rainbow sky), his voxel characters dancing
// on the beat, floating notes, and the camera. THREE is the global from vendor/three-r128.min.js.
// Everything is made of a few instanced meshes and one mesh per character, so a phone keeps up (about 30 draw calls).
// The scenery is plain shapes and light, not drawings of his: no voxel props are made here.
import { frameGeometry } from "./vox-mesh.js";
import { beatAt, sectionIndexAt } from "./data.js";

const CHAR_SCALE = 0.8;       // one voxel is 0.8 units: an 8-voxel character is about 6.4 tall
const GROUND_R = 19;
const NOTE_COUNT = 56;

const ease = (x) => x * x * (3 - 2 * x);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// How each scene looks: the sky, the ground, the fog.
const LOOK = {
  stage: { bg: null, ground: "#a8693a", fog: 0.01 },
  meadow: { bg: "#9bdcff", ground: "#7ccb5c", fog: 0.008 },
  night: { bg: "#18265c", ground: "#3f7d62", fog: 0.01 },
  sky: { bg: "#86ccff", ground: "#f6fbff", fog: 0.006 },
};
const mix = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
const bgFor = (scene, accent) => (scene === "stage" ? mix(accent, "#1d1232", 0.68) : new THREE.Color(LOOK[scene].bg));

export function createStage(canvas, { player, models, reducedMotion }) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  R.setPixelRatio(pixelRatio);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#1d1232");
  scene.fog = new THREE.FogExp2("#1d1232", 0.012);
  const cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.5, 200);
  const hemi = new THREE.HemisphereLight("#fff6ea", "#8a7868", 0.78);
  const sun = new THREE.DirectionalLight("#fff0d4", 0.5);
  sun.position.set(-14, 26, 22);
  scene.add(hemi, sun);

  const box = new THREE.BoxGeometry(1, 1, 1);
  const lambert = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
  const dummy = new THREE.Object3D();
  const accent = new THREE.Color(player.color);
  const accentLight = accent.clone().lerp(new THREE.Color("#ffffff"), 0.45);

  // ── ground ──
  const groundMat = lambert(LOOK.stage.ground);
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(GROUND_R, GROUND_R, 1, 56), groundMat);
  ground.position.y = -0.5;
  const rimMat = lambert(player.color);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(GROUND_R, 0.45, 6, 64), rimMat);
  rim.rotation.x = Math.PI / 2;
  scene.add(ground, rim);

  // ── the four scenes (each a group; only the current one shows) ──
  const scenes = {};
  const add = (id, obj) => { (scenes[id] ??= new THREE.Group()).add(obj); return obj; };
  const instanced = (geo, mat, count, id) => { const m = new THREE.InstancedMesh(geo, mat, count); m.frustumCulled = false; add(id, m); return m; };
  const animated = []; // functions (t, beat) run each frame for the scenery that moves

  // stage: striped curtain in an arc, a top valance, bunting, two swaying spotlights
  {
    const N = 15, stripes = instanced(box, lambert("#ffffff"), N, "stage");
    for (let i = 0; i < N; i++) {
      const a = (i / (N - 1) - 0.5) * 1.9;
      dummy.position.set(Math.sin(a) * 25, 12, -Math.cos(a) * 25 + 5);
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(3.6, 26, 1.2);
      dummy.updateMatrix();
      stripes.setMatrixAt(i, dummy.matrix);
      stripes.setColorAt(i, i % 2 ? accent.clone().multiplyScalar(0.62) : accent.clone().multiplyScalar(0.8));
    }
    const valance = add("stage", new THREE.Mesh(new THREE.BoxGeometry(60, 2.6, 2), lambert("#f5c04a")));
    valance.position.set(0, 21.5, -17);
    const NB = 18, flags = instanced(new THREE.ConeGeometry(0.9, 1.7, 3), lambert("#ffffff"), NB, "stage");
    const flagCols = [accent, new THREE.Color("#ffffff"), new THREE.Color("#ffd23f"), accentLight];
    for (let i = 0; i < NB; i++) {
      const x = (i / (NB - 1) - 0.5) * 38;
      dummy.position.set(x, 15.5 - 3.4 * (1 - Math.pow((x / 19), 2)), -11);
      dummy.rotation.set(Math.PI, 0.2, 0);
      dummy.scale.set(1, 1, 0.6);
      dummy.updateMatrix();
      flags.setMatrixAt(i, dummy.matrix);
      flags.setColorAt(i, flagCols[i % 4]);
    }
    const beamMat = new THREE.MeshBasicMaterial({ color: "#fff1b8", transparent: true, opacity: 0.13, depthWrite: false, blending: THREE.AdditiveBlending });
    const beams = [-1, 1].map((s) => { const b = add("stage", new THREE.Mesh(new THREE.ConeGeometry(4.2, 24, 20, 1, true), beamMat)); b.position.set(s * 11, 12, -2); return b; });
    const poolMat = new THREE.MeshBasicMaterial({ color: "#fff1b8", transparent: true, opacity: 0.2, depthWrite: false, blending: THREE.AdditiveBlending });
    [-1, 1].forEach((sgn) => { const pool = add("stage", new THREE.Mesh(new THREE.CircleGeometry(6.5, 28), poolMat)); pool.rotation.x = -Math.PI / 2; pool.position.set(sgn * 9, 0.03, -1); pool.scale.set(1.25, 1, 0.8); });
    animated.push((t, b) => beams.forEach((m, i) => { m.rotation.z = (i ? 1 : -1) * 0.16 + Math.sin(t * 0.9 + i * 2) * 0.09; m.rotation.x = Math.sin(t * 0.7 + i) * 0.05; m.material.opacity = 0.1 + 0.06 * b.punch; }));
  }

  // meadow: hills, sun, drifting clouds, flowers that bob on the beat
  {
    [[-16, -26, 15, "#5fae4d"], [10, -30, 19, "#4f9d46"], [-2, -22, 9, "#70bf56"], [26, -22, 12, "#63b34f"]].forEach(([x, z, r, c]) => {
      const h = add("meadow", new THREE.Mesh(new THREE.SphereGeometry(r, 18, 10), lambert(c)));
      h.scale.y = 0.6; h.position.set(x, -r * 0.18, z);
    });
    const sun = add("meadow", new THREE.Mesh(new THREE.SphereGeometry(4, 20, 14), new THREE.MeshBasicMaterial({ color: "#ffe36e" })));
    sun.position.set(15, 22, -34);
    animated.push((t, b) => sun.scale.setScalar(1 + 0.06 * b.pulse));
    const clouds = cloudField("meadow", 4, 11);
    animated.push((t) => clouds(t, 1));
    const FL = 44, flowers = instanced(new THREE.BoxGeometry(0.55, 0.55, 0.55), lambert("#ffffff"), FL, "meadow");
    const fcols = ["#ff6b8b", "#ffd23f", "#ffffff", "#c58bff", "#ff9a3c"], fpos = [];
    for (let i = 0; i < FL; i++) {
      const a = (i / FL) * Math.PI * 2 * 3.1 + i, r = 12 + (i % 7) * 0.7;
      fpos.push([Math.cos(a) * r * 1.0, Math.sin(a) * r * 0.5 - 5.5 + (i % 3)]);
      flowers.setColorAt(i, new THREE.Color(fcols[i % 5]));
    }
    // (the flowers sit in a ring around the stage's edge)
    animated.push((t, b) => {
      for (let i = 0; i < FL; i++) {
        const [x, z] = fpos[i];
        dummy.position.set(x, 0.35 + 0.45 * Math.max(0, b.bounce) * (i % 2 ? 1 : 0.7), z);
        dummy.rotation.set(0, i, 0);
        dummy.scale.setScalar(1 + 0.25 * b.pulse);
        dummy.updateMatrix();
        flowers.setMatrixAt(i, dummy.matrix);
      }
      flowers.instanceMatrix.needsUpdate = true;
    });
  }

  // night: stars that twinkle, a moon with a halo, dark hills
  {
    const NS = 90, stars = instanced(box, new THREE.MeshBasicMaterial({ color: "#ffffff" }), NS, "night"), sp = [];
    for (let i = 0; i < NS; i++) { const a = (i * 2.399) % 6.283, e = 0.15 + ((i * 0.618) % 1) * 0.85; sp.push([Math.sin(a) * 60 * (1 - e * 0.35), 6 + e * 36, -Math.cos(a) * 30 - 28, i]); }
    animated.push((t) => {
      for (let i = 0; i < NS; i++) {
        const [x, y, z, k] = sp[i];
        dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0.785);
        dummy.scale.setScalar(0.3 + 0.28 * (0.5 + 0.5 * Math.sin(t * (1.2 + (k % 5) * 0.4) + k)));
        dummy.updateMatrix(); stars.setMatrixAt(i, dummy.matrix);
      }
      stars.instanceMatrix.needsUpdate = true;
    });
    const moon = add("night", new THREE.Mesh(new THREE.SphereGeometry(4.4, 24, 16), new THREE.MeshBasicMaterial({ color: "#fff4c8" })));
    moon.position.set(-14, 20, -36);
    const halo = add("night", new THREE.Mesh(new THREE.SphereGeometry(6.6, 24, 16), new THREE.MeshBasicMaterial({ color: "#fff1a8", transparent: true, opacity: 0.16, depthWrite: false })));
    halo.position.copy(moon.position);
    animated.push((t, b) => halo.scale.setScalar(1 + 0.08 * b.pulse));
    [[-22, -30, 14, "#1d3a52"], [14, -32, 18, "#1a3349"], [30, -26, 10, "#22425b"]].forEach(([x, z, r, c]) => { const h = add("night", new THREE.Mesh(new THREE.SphereGeometry(r, 16, 8), lambert(c))); h.scale.y = 0.5; h.position.set(x, -r * 0.15, z); });
  }

  // sky: a big rainbow behind, sun, soft clouds
  {
    ["#ff5a5f", "#ff9f43", "#ffd93d", "#4cd964", "#4aa8ff", "#a06cff"].forEach((c, i) => {
      const arc = add("sky", new THREE.Mesh(new THREE.TorusGeometry(26 - i * 1.5, 0.78, 6, 56, Math.PI), new THREE.MeshBasicMaterial({ color: c })));
      arc.position.set(0, -2, -30); arc.userData.k = i;
      animated.push((t, b) => { arc.scale.setScalar(1 + 0.012 * b.pulse * (1 + i * 0.25)); });
    });
    const clouds = cloudField("sky", 7, 7);
    animated.push((t) => clouds(t, 1.7));
    const s = add("sky", new THREE.Mesh(new THREE.SphereGeometry(3.4, 20, 14), new THREE.MeshBasicMaterial({ color: "#fff2a1" })));
    s.position.set(-20, 24, -34);
    animated.push((t, b) => s.scale.setScalar(1 + 0.08 * b.pulse));
  }

  /** Box clouds that drift sideways and wrap around. */
  function cloudField(id, count, spread) {
    const mesh = instanced(box, new THREE.MeshBasicMaterial({ color: "#ffffff" }), count * 5, id);
    const parts = [];
    for (let c = 0; c < count; c++) {
      const cx = (c / count) * 90 - 45, cy = 17 + ((c * 37) % 11), cz = -30 - ((c * 13) % 8);
      [[0, 0, 7, 2.6], [-3.6, -0.6, 5, 2], [3.8, -0.5, 5.4, 2], [-1.6, 1.4, 4.4, 2], [1.8, 1.5, 4.2, 1.8]].forEach(([dx, dy, w, h]) => parts.push([cx, cy, cz, dx, dy, w, h]));
    }
    return (t, speed) => {
      parts.forEach(([cx, cy, cz, dx, dy, w, h], i) => {
        const x = ((cx + t * 0.7 * speed + 45) % 90) - 45 + dx;
        dummy.position.set(x, cy + dy, cz); dummy.rotation.set(0, 0, 0); dummy.scale.set(w, h, h * 1.4);
        dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    };
  }
  Object.values(scenes).forEach((g) => { g.visible = false; scene.add(g); });

  // ── characters ──
  const slots = [];
  const chars = (player.characters ?? []).filter((c) => models[c.slug]);
  const spread = chars.length > 1 ? Math.min(6.4, 24 / (chars.length - 1) / 1.0) : 0;
  const charMat = new THREE.MeshLambertMaterial({ vertexColors: true });
  chars.forEach((c, i) => {
    const vox = models[c.slug].vox ?? models[c.slug];
    const mesh = new THREE.Mesh(frameGeometry(THREE, vox, 0), charMat);
    const x = c.x ?? (i - (chars.length - 1) / 2) * spread;
    const z = 1.6 - Math.abs(x) * 0.07 + (i % 2 ? -1.2 : 0.6);
    const holder = new THREE.Group();
    holder.position.set(x, 0, z);
    holder.scale.setScalar(CHAR_SCALE);
    holder.add(mesh);
    holder.rotation.y = -x * 0.012;
    scene.add(holder);
    slots.push({ c, vox, mesh, holder, baseX: x, baseZ: z, frames: vox.frames.length, joy: 0, poke: -9, shown: -1, enter: c.at ?? 0 });
  });
  const hasHero = slots.length > 0;

  // blob shadows (one instanced mesh)
  const shadowGeo = new THREE.CircleGeometry(1, 18); shadowGeo.rotateX(-Math.PI / 2);
  const shadows = new THREE.InstancedMesh(shadowGeo, new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.22, depthWrite: false }), Math.max(1, slots.length));
  shadows.frustumCulled = false;
  scene.add(shadows);

  // floating notes and sparkles: a ring of small instanced shapes reused again and again
  const noteGeo = (() => {
    const parts = [[0, 0, 0, 0.8, 0.6, 0.5], [0.42, 1.0, 0, 0.2, 2.0, 0.3], [0.85, 1.85, 0, 0.7, 0.28, 0.3]].map(([x, y, z, w, h, d]) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return g; });
    const merged = new THREE.BufferGeometry();
    const pos = [], nor = [], idx = [];
    parts.forEach((g) => { const base = pos.length / 3; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); g.index.array.forEach((i) => idx.push(i + base)); });
    merged.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    merged.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    merged.setIndex(idx);
    return merged;
  })();
  const noteMesh = new THREE.InstancedMesh(noteGeo, new THREE.MeshLambertMaterial({ color: "#ffffff" }), NOTE_COUNT);
  noteMesh.frustumCulled = false;
  scene.add(noteMesh);
  const notes = Array.from({ length: NOTE_COUNT }, () => ({ born: -99, life: 2, x: 0, y: 0, z: 0, vx: 0, vy: 0, s: 1, spin: 0 }));
  let noteNext = 0;
  const noteColors = [accent, accentLight, new THREE.Color("#ffd23f"), new THREE.Color("#ffffff"), new THREE.Color("#ff7aa8"), new THREE.Color("#7ad7ff")];
  notes.forEach((n, i) => noteMesh.setColorAt(i, noteColors[i % noteColors.length]));
  function emit(t, x, y, z, { count = 1, burst = false } = {}) {
    const many = reducedMotion ? Math.ceil(count / 3) : count;
    for (let k = 0; k < many; k++) {
      const n = notes[noteNext++ % NOTE_COUNT];
      n.born = t; n.life = burst ? 1.1 + Math.random() * 0.5 : 2 + Math.random() * 1.2;
      n.x = x + (Math.random() - 0.5) * 1.5; n.y = y; n.z = z + 0.5 + Math.random();
      n.vx = (Math.random() - 0.5) * (burst ? 9 : 2.2); n.vy = burst ? 4 + Math.random() * 5 : 2.2 + Math.random() * 1.2;
      n.s = burst ? 0.34 : 0.5 + Math.random() * 0.2; n.spin = (Math.random() - 0.5) * 3;
    }
  }

  // ── camera ──
  const camPos = new THREE.Vector3(0, 8, 26), camLook = new THREE.Vector3(0, 3.4, 0);
  const wantPos = new THREE.Vector3(), wantLook = new THREE.Vector3();
  const shot = (name, t, fit) => {
    const mid = hasHero ? slots.reduce((s, o) => s + o.baseX, 0) / slots.length : 0;
    let p, l;
    switch (name) {
      case "close": p = [mid * 0.3, 5.4, 21]; l = [mid * 0.3, 3.4, 0]; break;
      case "left": p = [-13, 6, 21]; l = [1, 3.2, 0]; break;
      case "right": p = [13, 6, 21]; l = [-1, 3.2, 0]; break;
      case "high": p = [0, 14, 21]; l = [0, 3.4, 0]; break;
      case "orbit": { const a = reducedMotion ? 0 : Math.sin(t * 0.22) * 0.75; p = [Math.sin(a) * 24, 7.5, Math.cos(a) * 24]; l = [0, 3.4, 0]; break; }
      default: p = [0, 7.5, 24.5]; l = [0, 3.4, 0];
    }
    wantLook.set(l[0], l[1], l[2]);
    wantPos.set(p[0], p[1], p[2]).sub(wantLook).multiplyScalar(fit).add(wantLook);
  };

  // ── per-frame state ──
  let width = 1, height = 1, fit = 1;
  const bgNow = new THREE.Color("#1d1232"), bgWant = new THREE.Color(), groundWant = new THREE.Color();
  let lastBeat = -2, sectionNow = -1, lastT = 0, sceneNow = "";
  const raycaster = new THREE.Raycaster(), ptr = new THREE.Vector2();
  const beatState = { pulse: 0, bounce: 0, punch: 0 };

  function resize(w, h) {
    width = Math.max(1, w); height = Math.max(1, h);
    R.setPixelRatio(pixelRatio);
    R.setSize(width, height, false);
    cam.aspect = width / height;
    // On a narrow screen, back away so everyone still fits across the width.
    const half = hasHero ? Math.max(8, ((slots.length - 1) * spread) / 2 + 5.2) : 10;
    const needed = half / (Math.tan((cam.fov * Math.PI) / 360) * cam.aspect);
    fit = Math.max(1, needed / 24.5);
    cam.updateProjectionMatrix();
  }
  function setPixelRatio(v) { pixelRatio = v; resize(width, height); }

  /** Draw the stage at song time t (seconds). */
  function frame(t, dt, beats, sections) {
    const b = beatAt(beats, t);
    // beat curves: pulse (0..1, sharp at the beat), bounce (an arc between beats), punch (downbeats only)
    const down = b.n >= 0 && b.n % 4 === 0;
    beatState.pulse = b.n < 0 ? 0 : Math.pow(1 - b.frac, 3);
    beatState.bounce = b.n < 0 ? 0 : Math.sin(Math.PI * b.frac);
    beatState.punch = down ? beatState.pulse : 0;
    const secIdx = sectionIndexAt(sections, t), sec = sections[secIdx];
    const sceneId = sec.scene;
    if (sceneId !== sceneNow) { if (scenes[sceneNow]) scenes[sceneNow].visible = false; scenes[sceneNow = sceneId].visible = true; groundWant.set(LOOK[sceneId].ground); scene.fog.density = LOOK[sceneId].fog; }
    if (secIdx !== sectionNow) { sectionNow = secIdx; rimMat.color.set(sec.color ?? player.color); }
    bgWant.copy(bgFor(sceneId, sec.color ?? player.color));
    const k = 1 - Math.exp(-dt * 2.6);
    bgNow.lerp(bgWant, k);
    scene.background.copy(bgNow); scene.fog.color.copy(bgNow);
    groundMat.color.lerp(groundWant, k);

    // camera
    shot(sec.camera, t, fit);
    if (!reducedMotion) { wantPos.x += Math.sin(t * 0.31) * 0.9; wantPos.y += Math.sin(t * 0.23) * 0.4; }
    const ck = 1 - Math.exp(-dt * 2.4);
    camPos.lerp(wantPos, ck); camLook.lerp(wantLook, ck);
    cam.position.copy(camPos); cam.lookAt(camLook);
    cam.zoom = 1 + (reducedMotion ? 0 : 0.03) * beatState.punch;
    cam.updateProjectionMatrix();

    // new beat: notes float up from someone
    if (b.n !== lastBeat) {
      if (b.n >= 0 && Math.abs(t - lastT) < 0.5 && hasHero) {
        const s = slots[(b.n * 7 + 3) % slots.length];
        emit(t, s.holder.position.x, 7 * CHAR_SCALE * 1.15 + s.holder.position.y, s.holder.position.z, { count: down ? 3 : 1 });
      } else if (b.n >= 0 && Math.abs(t - lastT) < 0.5) emit(t, ((b.n * 5) % 9) - 4, 3, 0, { count: down ? 3 : 1 });
      lastBeat = b.n;
    }
    lastT = t;

    // characters
    const amp = reducedMotion ? 0.3 : 1;
    slots.forEach((s, i) => {
      const age = t - s.enter;
      s.holder.visible = age >= 0;
      if (age < 0) { shadows.setMatrixAt(i, dummy.matrix.makeScale(0, 0, 0)); return; }
      const cycle = s.frames <= 2 ? 2 : s.frames <= 4 ? 2 : 4;
      const pos = b.n < 0 ? 0 : ((b.n % cycle) + b.frac) / cycle;
      const fi = reducedMotion && s.frames > 2 ? 0 : Math.min(s.frames - 1, Math.floor(pos * s.frames));
      if (fi !== s.shown) { s.mesh.geometry = frameGeometry(THREE, s.vox, fi); s.shown = fi; }
      const p = beatState.bounce, strong = down ? 1.35 : 1, phase = i * 0.5;
      const poke = clamp((t - s.poke) / 0.9, 0, 1), pokeArc = poke < 1 ? Math.sin(Math.PI * poke) : 0;
      let y = 0, rz = 0, ry = -s.baseX * 0.012, sx = 1, sy = 1, dx = 0;
      const land = Math.pow(1 - b.frac, 5);
      switch (s.c.move) {
        case "sway": rz = Math.sin(((b.n < 0 ? 0 : b.n) + b.frac) * Math.PI * 0.5 + phase) * 0.2 * amp; y = 0.35 * p * amp; dx = rz * 1.6; break;
        case "bounce": y = 0.9 * p * strong * amp; sy = 1 + 0.16 * land * amp - 0.05 * p; sx = 1 - 0.1 * land * amp; break;
        case "spin": y = 1.3 * p * amp; ry += (((b.n < 0 ? 0 : b.n) % 4) + ease(b.frac)) * (Math.PI / 2) * amp; sy = 1 - 0.1 * land * amp; break;
        case "wave": rz = Math.sin(((b.n < 0 ? 0 : b.n) + b.frac) * Math.PI + phase) * 0.14 * amp; ry += Math.sin(((b.n < 0 ? 0 : b.n) + b.frac) * Math.PI * 0.5) * 0.55 * amp; y = 0.5 * p * amp; break;
        default: y = 2.0 * p * strong * amp; sy = 1 - 0.14 * land * amp; sx = 1 + 0.08 * land * amp; // hop
      }
      // a poke (a tap): a big jump and a twirl
      y += pokeArc * 4.5; ry += poke * Math.PI * 2 * (poke < 1 ? 1 : 0);
      // arriving: drops in with a little bounce
      let arrive = 1;
      if (age < 0.6) { const a = age / 0.6; arrive = ease(a); y += (1 - a) * (1 - a) * 8; }
      s.holder.position.set(s.baseX + dx, y, s.baseZ);
      s.holder.rotation.set(0, ry, rz);
      s.holder.scale.set(CHAR_SCALE * sx * arrive, CHAR_SCALE * sy * arrive, CHAR_SCALE * sx * arrive);
      dummy.position.set(s.baseX + dx, 0.06, s.baseZ);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(Math.max(0.01, 2.1 * arrive * (1 - Math.min(0.5, y * 0.07))));
      dummy.updateMatrix();
      shadows.setMatrixAt(i, dummy.matrix);
    });
    if (slots.length) shadows.instanceMatrix.needsUpdate = true;

    // the platform's rim pulses; scenery moves
    rim.scale.setScalar(1 + 0.012 * beatState.pulse * amp);
    animated.forEach((fn) => fn(t, beatState));

    // notes
    for (let i = 0; i < NOTE_COUNT; i++) {
      const n = notes[i], a = (t - n.born) / n.life;
      if (a < 0 || a >= 1) { dummy.scale.setScalar(0); dummy.position.set(0, -50, 0); }
      else {
        const age = t - n.born;
        dummy.position.set(n.x + n.vx * age * (1 - a * 0.5) + Math.sin(age * 3 + i) * 0.4, n.y + n.vy * age - 1.4 * age * age * (n.vx !== 0 && n.s < 0.4 ? 1.8 : 0), n.z);
        dummy.rotation.set(0, 0, Math.sin(age * 2 + i) * 0.4 + n.spin * age * (n.s < 0.4 ? 1 : 0));
        dummy.scale.setScalar(n.s * Math.min(1, a * 8) * (1 - ease(Math.max(0, (a - 0.65) / 0.35))));
      }
      dummy.updateMatrix();
      noteMesh.setMatrixAt(i, dummy.matrix);
    }
    noteMesh.instanceMatrix.needsUpdate = true;
    R.render(scene, cam);
  }

  /** A tap or click at (x, y) in canvas pixels: a character jumps and sparkles (returns true if one was hit). */
  function poke(x, y, t) {
    ptr.set((x / width) * 2 - 1, -(y / height) * 2 + 1);
    raycaster.setFromCamera(ptr, cam);
    const hit = raycaster.intersectObjects(slots.map((s) => s.mesh), false)[0];
    if (hit) {
      const s = slots.find((o) => o.mesh === hit.object);
      s.poke = t;
      emit(t, s.holder.position.x, 4, s.holder.position.z, { count: 10, burst: true });
      return true;
    }
    // elsewhere on the stage: sparkles where they tapped, and everyone hops
    const p = new THREE.Vector3(ptr.x, ptr.y, 0.5).unproject(cam).sub(cam.position).normalize();
    const d = -cam.position.y / (p.y || -1);
    const gx = clamp(cam.position.x + p.x * Math.abs(d), -14, 14);
    emit(t, gx, 2, 1, { count: 7, burst: true });
    slots.forEach((s, i) => { if (t - s.poke > 0.9) s.poke = t - 0.45 + i * 0.05; });
    return false;
  }

  function dispose() {
    scene.traverse((o) => { o.geometry?.dispose?.(); const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose?.()); });
    R.dispose();
    R.forceContextLoss?.();
  }
  return { frame, resize, poke, dispose, setPixelRatio, get pixelRatio() { return pixelRatio; }, characters: slots.map((s) => s.c.slug), missing: (player.characters ?? []).filter((c) => !models[c.slug]).map((c) => c.slug), renderer: R };
}
