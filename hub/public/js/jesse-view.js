// The Jesse Tree itself (three.js r128, the global THREE): an olive tree with the day's prize boxes at its foot. Tap a
// box: it wiggles, the lid pops off and the ornament rises out, spinning, and its story is read aloud. Then tap (or
// drag to) a spot on the tree to hang it there; hung ornaments can be dragged to a new spot, or tapped to hear them
// again. His own .vox models (Drawings, slugs jesse-*) replace the built-in ones. Only jesse-home.js loads this.
import { ORNAMENTS, waiting, openNext, hang, statusLine } from "./jesse-tree.js";
import { buildJesse, jesseSlug } from "./jesse-models.js";
import { readVox, toScene } from "./vox.js";

const T = () => globalThis.THREE;
const ORN = 4.8, BOX = 7.2; // an ornament's and a box's height, in tree voxels
const SPACING = 4.6; // ornaments don't hang closer than this
const reduced = () => matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** {size, voxels} (MagicaVoxel numbers) → [x, y, z, hex] with y up, centered, standing on y = 0, facing +z. */
const sceneOf = (m) => m.voxels.map(([x, y, z, c]) => [x - m.size[0] / 2 + 0.5, z + 0.5, -(y - m.size[1] / 2 + 0.5), c]);

let cube;
/** Voxels as one instanced mesh in a group. */
function meshOf(cells) {
  const THREE = T();
  cube ??= new THREE.BoxGeometry(1, 1, 1);
  const im = new THREE.InstancedMesh(cube, new THREE.MeshLambertMaterial(), cells.length);
  const d = new THREE.Object3D(), col = new THREE.Color();
  cells.forEach(([x, y, z, c], i) => { d.position.set(x, y, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); im.setColorAt(i, col.set(c)); });
  return im;
}

/** A model scaled to a height, hanging from its top (origin at the top center) or standing (origin at the bottom). */
function piece(cells, height, from = "bottom") {
  const THREE = T(), g = new THREE.Group(), inner = new THREE.Group();
  const ys = cells.map((c) => c[1]), top = Math.max(...ys) + 0.5, bot = Math.min(...ys) - 0.5;
  const w = Math.max(...cells.map((c) => Math.max(Math.abs(c[0]), Math.abs(c[2])))) * 2 + 1;
  const s = height / Math.max(top - bot, w * 0.8);
  inner.add(meshOf(cells)); inner.scale.setScalar(s); inner.position.y = from === "top" ? -top * s : -bot * s;
  g.add(inner);
  const hit = new THREE.Mesh(new THREE.BoxGeometry(w * s, (top - bot) * s, w * s), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.y = from === "top" ? -((top - bot) * s) / 2 : ((top - bot) * s) / 2;
  g.add(hit); g.userData.hit = hit;
  return g;
}

/** His uploads with a jesse-* slug: {slug: cells} (frame 0). Quietly {} offline. */
async function loadHis() {
  const out = {};
  try {
    const r = await fetch("/api/art");
    if (!r.ok) return out;
    const list = (await r.json()).voxels ?? {};
    await Promise.all(Object.keys(list).filter((s) => s.startsWith("jesse-")).map(async (slug) => {
      try {
        const v = await fetch(`/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(list[slug].saved ?? "")}`);
        if (v.ok) { const cells = toScene(readVox(await v.arrayBuffer()), 0); if (cells.length) out[slug] = cells; }
      } catch { /* the built-in one */ }
    }));
  } catch { /* offline */ }
  return out;
}

/**
 * Show the tree in `ui.stage` (a sized box). ui: {stage, status, card, cardName, cardRef, cardLine, cardSay, openBtn,
 * hangBtn}; info from jesseDay; save from cleanSave; store(save) keeps it.
 */
export async function mountJesseTree(ui, info, save, store) {
  const THREE = T();
  const his = await loadHis();
  const cellsFor = (what) => his[what === "olive-tree" ? "jesse-olive-tree" : what === "box" ? "jesse-box" : what === "box-lid" ? "jesse-box-lid" : jesseSlug(what)]
    ?? sceneOf(buildJesse(what));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  ui.stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff6e0, 0x8a7a5a, 0.85));
  const sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(30, 60, 40); scene.add(sun);
  const camera = new THREE.PerspectiveCamera(38, 1, 1, 400);
  camera.position.set(16, 26, 70); camera.lookAt(0, 15, 4);

  // the tree, and the spots on it where an ornament can hang: a leaf or branch with room below it
  const treeCells = cellsFor("olive-tree");
  const tree = new THREE.Group(); tree.add(meshOf(treeCells)); scene.add(tree);
  const filled = new Set(treeCells.map(([x, y, z]) => `${Math.round(x * 2)},${Math.round(y * 2)},${Math.round(z * 2)}`));
  const isFilled = (x, y, z) => filled.has(`${Math.round(x * 2)},${Math.round(y * 2)},${Math.round(z * 2)}`);
  const ground = Math.max(4, Math.min(...treeCells.map((c) => c[1])) + 8);
  // a spot: under a leaf or branch with room below, or on the outside of the leaves (the ornament hangs just outside)
  const mid = treeCells.filter((c) => c[1] > ground).reduce((a, [x, , z]) => a.add(new THREE.Vector3(x, 0, z)), new THREE.Vector3());
  mid.multiplyScalar(1 / Math.max(1, treeCells.filter((c) => c[1] > ground).length));
  const spots = [];
  for (const [x, y, z] of treeCells) {
    if (y <= ground) continue;
    if (!isFilled(x, y - 1, z) && !isFilled(x, y - 2, z) && !isFilled(x, y - 3, z)) { spots.push(new THREE.Vector3(x, y - 0.5, z)); continue; }
    const n = new THREE.Vector3(x - mid.x, 0, z - mid.z);
    if (n.lengthSq() < 4) continue;
    n.normalize();
    const ox = Math.round(n.x), oz = Math.round(n.z);
    if ((x + y + z) % 2 && !isFilled(x + ox, y, z + oz) && !isFilled(x + 2 * ox, y, z + 2 * oz) && !isFilled(x + ox, y - 1, z + oz)) spots.push(new THREE.Vector3(x + n.x * 1.2, y, z + n.z * 1.2));
  }
  const centre = spots.reduce((a, p) => a.clone().add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, spots.length));

  // hung ornaments
  const hung = new Map(); // id → group
  const ornament = (id) => { const g = piece(cellsFor(id), ORN, "top"); g.userData.id = id; return g; };
  const taken = (except) => [...hung].filter(([id]) => id !== except).map(([, g]) => g.position);
  const free = (p, except) => taken(except).every((q) => q.distanceTo(p) >= SPACING);
  const nearestSpot = (p, except) => spots.filter((s) => free(s, except)).sort((a, b) => a.distanceTo(p) - b.distanceTo(p))[0];
  for (const id of save.opened) {
    const at = save.placed[id];
    if (!at) continue;
    const want = new THREE.Vector3(...at), s = spots.some((q) => q.distanceTo(want) < 0.8) && free(want, id) ? want : nearestSpot(want, id);
    if (!s) continue;
    const g = ornament(id); g.position.copy(s); scene.add(g); hung.set(id, g);
    if (!want.equals(s)) save = hang(save, id, [s.x, s.y, s.z]);
  }
  let hand = save.opened.filter((id) => !hung.has(id)); // opened, not hung yet (the first is held up)

  // the boxes at the foot of the tree (as many as are waiting, up to five)
  const boxes = [];
  function layBoxes() {
    for (const b of boxes) scene.remove(b);
    boxes.length = 0;
    const n = Math.min(5, waiting(save, info.due).length);
    for (let i = 0; i < n; i++) {
      const b = new THREE.Group(), base = piece(cellsFor("box"), BOX * 0.72), lid = piece(cellsFor("box-lid"), BOX * 0.36);
      lid.position.y = BOX * 0.72 - 0.2; b.add(base, lid); b.userData = { lid, hit: base.userData.hit };
      const a = (i - (n - 1) / 2) * 0.42;
      b.position.set(Math.sin(a) * 26, 0, Math.cos(a) * 26 - 8); b.rotation.y = a * 0.6 - 0.15;
      scene.add(b); boxes.push(b);
    }
  }
  layBoxes();

  // what's held up in front of the tree
  let held = null;
  const HOLD = new THREE.Vector3(6, 20, 26);
  function holdNext() {
    held = hand.length ? ornament(hand[0]) : null;
    if (held) { held.position.copy(HOLD); held.scale.setScalar(1.6); scene.add(held); }
    refresh();
  }

  // animation: a list of tweens, run while there are any (and while something is held, so it turns)
  const tweens = [];
  let raf = 0, last = 0;
  const tween = (ms, step, done) => new Promise((res) => { tweens.push({ t0: performance.now(), ms: reduced() ? Math.min(ms, 120) : ms, step, done: () => { done?.(); res(); } }); kick(); });
  const ease = (k) => 1 - (1 - k) ** 3;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    for (const tw of [...tweens]) { const k = Math.min(1, (now - tw.t0) / tw.ms); tw.step(k); if (k >= 1) { tweens.splice(tweens.indexOf(tw), 1); tw.done(); } }
    if (held && !dragging && !reduced()) held.rotation.y += dt * 1.6;
    renderer.render(scene, camera);
    if (tweens.length || (held && !reduced())) kick(); else last = 0;
  }
  const kick = () => { raf ||= requestAnimationFrame(frame); };

  function resize() {
    const w = ui.stage.clientWidth || 600, h = ui.stage.clientHeight || 480;
    renderer.setSize(w, h); camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 52 : 38; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); kick();
  }
  new ResizeObserver(resize).observe(ui.stage); resize();

  // the card: its name, reading and line, and 🔊 (hub.js reads any [data-say] aloud)
  function showCard(id, say) {
    const o = ORNAMENTS.find((x) => x.id === id);
    ui.cardName.textContent = o.name; ui.cardRef.textContent = o.ref; ui.cardLine.textContent = o.line;
    ui.cardSay.dataset.say = `${o.name}. ${o.line}`; ui.card.hidden = false;
    if (say) ui.cardSay.click(); // inside the tap, so the browser lets it speak
  }
  function refresh() {
    ui.status.textContent = statusLine(info, save);
    ui.openBtn.hidden = !!held || !boxes.length;
    ui.hangBtn.hidden = !held;
    ui.stage.dataset.mode = held ? "hang" : boxes.length ? "open" : "done";
    kick();
  }

  let busy = false;
  async function openBox() {
    if (busy || held || !boxes.length) return;
    const next = openNext(save, info.due);
    if (!next.ornament) return;
    busy = true;
    save = next.save; store(save); hand.push(next.ornament.id);
    showCard(next.ornament.id, true);
    const b = boxes[0], lid = b.userData.lid, y0 = lid.position.y;
    await tween(520, (k) => { b.rotation.z = Math.sin(k * Math.PI * 6) * 0.12 * (1 - k); });
    await tween(420, (k) => { lid.position.y = y0 + ease(k) * 10; lid.rotation.z = ease(k) * 1.2; lid.position.x = ease(k) * 4; },
      () => scene.remove(lid));
    held = ornament(hand[0]); scene.add(held);
    const from = b.position.clone().setY(BOX * 0.6);
    await tween(700, (k) => { held.position.lerpVectors(from, HOLD, ease(k)); held.scale.setScalar(0.4 + 1.2 * ease(k)); held.rotation.y = k * 6.3; });
    layBoxes(); busy = false; refresh();
  }

  async function hangAt(spot) {
    if (!held || !spot || busy) return;
    busy = true;
    const g = held, id = g.userData.id, from = g.position.clone(), s0 = g.scale.x, r0 = g.rotation.y % (Math.PI * 2);
    held = null; hand = hand.slice(1);
    await tween(480, (k) => { g.position.lerpVectors(from, spot, ease(k)); g.scale.setScalar(s0 + (1 - s0) * ease(k)); g.rotation.y = r0 * (1 - ease(k)); });
    await tween(600, (k) => { g.rotation.z = Math.sin(k * Math.PI * 3) * 0.25 * (1 - k); });
    hung.set(id, g); save = hang(save, id, [spot.x, spot.y, spot.z]); store(save);
    busy = false; ui.card.hidden = true;
    if (hand.length) holdNext(); else refresh();
  }

  // pointing: tap a box, tap the tree to hang, drag a hung ornament, tap one to hear it
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const point = (e) => { const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return r; };
  const hitOf = (list) => ray.intersectObjects(list.map((g) => g.userData.hit), false)[0]?.object;
  /** The free spot under the finger: the nearest to the camera among those within reach of the pointer on screen. */
  function spotUnder(e, except) {
    const r = point(e), px = e.clientX - r.left, py = e.clientY - r.top, reach = Math.max(36, r.width * 0.07);
    let best = null, bestD = Infinity;
    for (const s of spots) {
      const q = s.clone().project(camera), sx = ((q.x + 1) / 2) * r.width, sy = ((1 - q.y) / 2) * r.height;
      const d2 = (sx - px) ** 2 + (sy - py) ** 2;
      if (d2 > reach * reach || !free(s, except)) continue;
      const score = camera.position.distanceTo(s) + Math.sqrt(d2) * 0.08;
      if (score < bestD) { bestD = score; best = s; }
    }
    return best;
  }
  let dragging = null, down = null;
  const el = renderer.domElement;
  el.style.touchAction = "none";
  el.addEventListener("pointerdown", (e) => {
    down = { x: e.clientX, y: e.clientY };
    if (held || busy) return;
    point(e);
    const h = hitOf([...hung.values()]);
    if (h) { const g = [...hung.values()].find((x) => x.userData.hit === h); dragging = { g, home: g.position.clone() }; el.setPointerCapture(e.pointerId); }
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging && !(held && e.buttons)) return;
    if (dragging) { const s = spotUnder(e, dragging.g.userData.id); if (s) { dragging.g.position.copy(s); kick(); } }
  });
  el.addEventListener("pointerup", (e) => {
    const moved = down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
    down = null;
    if (dragging) {
      const { g, home } = dragging; dragging = null;
      if (moved) { save = hang(save, g.userData.id, [g.position.x, g.position.y, g.position.z]); store(save); }
      else { g.position.copy(home); showCard(g.userData.id, true); }
      kick(); return;
    }
    if (held) {
      const s = spotUnder(e);
      if (s) hangAt(s);
      else { ui.status.textContent = "Tap the leaves or a branch to hang it there."; }
      return;
    }
    point(e);
    if (hitOf(boxes)) openBox();
  });

  ui.openBtn.addEventListener("click", openBox);
  // "Hang it for me": a free spot on the front of the tree, at a height not used much yet
  ui.hangBtn.addEventListener("click", () => {
    const near = camera.position.distanceTo(centre) - 2, front = spots.filter((s) => free(s) && camera.position.distanceTo(s) < near && Math.abs(s.x) < 18);
    hangAt(front[Math.floor(Math.random() * front.length)] ?? nearestSpot(centre));
  });

  if (hand.length) holdNext(); else refresh();
  return { get save() { return save; }, spots, camera };
}
