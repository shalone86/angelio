// The Jesse Tree itself (three.js r128, the global THREE): an olive tree with the day's prize boxes at its foot. Tap a
// box: it wiggles, the lid pops off and the ornament rises out, then the day's verse scene plays (jesse-play.js) while
// the story, and how it points to Jesus, is read aloud. Then tap (or drag to) a spot on the tree to hang it there.
// Drag the tree to walk around it, pinch (or the mouse wheel, after a click) to come closer, so ornaments can hang on
// every side. Hung ornaments can be dragged to a new spot, or tapped to hear them and watch their story again.
// His own .vox models (Drawings, slugs jesse-*) replace the built-in ones. Only jesse-home.js loads this.
import { ORNAMENTS, waiting, openNext, hang, statusLine } from "./jesse-tree.js";
import { buildJesse, jesseSlug } from "./jesse-models.js";
import { SCENES } from "./jesse-scenes.js";
import { sceneOf, meshOf, piece, storyScene } from "./jesse-play.js";
import { narration } from "./jesse-voice.js";
import { readVox, toScene } from "./vox.js";
import { jesseGuide } from "./jesse-guide.js";
import { registerGamepadHandler } from "./gamepad.js";

const T = () => globalThis.THREE;
const ORN = 4.8, BOX = 7.2; // an ornament's and a box's height, in tree voxels
const SPACING = 4.6; // ornaments don't hang closer than this
const reduced = () => matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const words = (t) => String(t).split(/\s+/).length;

/** His uploads with a jesse-* slug: {slug: cells} (frame 0). Quietly {} offline. */
export async function loadHis() {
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

/** The parts of the panel this needs: the given ones, and any the page left out (made here). */
function parts(ui) {
  const make = (tag, cls, text, parent) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; parent.append(e); return e; };
  if (!ui.cardJesus) ui.cardJesus = make("p", "jesse-jesus", "", ui.card);
  if (!ui.watchBtn) { ui.watchBtn = make("button", "jesse-watch", "▶ Watch the story", ui.card); ui.watchBtn.type = "button"; }
  if (!ui.skipBtn) { ui.skipBtn = make("button", "jesse-skip", "Skip ⏭", ui.stage); ui.skipBtn.type = "button"; ui.skipBtn.hidden = true; }
  if (!ui.hint) ui.hint = make("p", "jesse-hint", "Drag to turn the tree. Pinch to zoom.", ui.stage);
  if (!ui.caption) ui.caption = make("p", "jesse-caption", "", ui.stage); // the day's name on the scene while it plays
  if (!ui.soundHint) { ui.soundHint = make("p", "jesse-nosound", "🔇 No sound here. Turn the volume up, or open this page in your web browser.", ui.stage); ui.soundHint.hidden = true; }
  return ui;
}

/**
 * Show the tree in `ui.stage` (a sized box). ui: {stage, status, card, cardName, cardRef, cardLine, cardSay, openBtn,
 * hangBtn} and, if the page has them, {cardJesus, watchBtn, skipBtn, hint, caption, soundHint}; ui.speak(text) → Promise (done speaking)
 * and ui.hush() read aloud (without them the card's 🔊 is clicked, for a page that reads [data-say]).
 * info from jesseDay; save from cleanSave; store(save) keeps it.
 */
export async function mountJesseTree(ui, info, save, store) {
  const THREE = T();
  parts(ui);
  const his = await loadHis();
  const cellsFor = (what) => his[what === "olive-tree" ? "jesse-olive-tree" : what === "box" ? "jesse-box" : what === "box-lid" ? "jesse-box-lid" : jesseSlug(what)]
    ?? sceneOf(buildJesse(what));

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  ui.stage.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xfff6e0, 0x8a7a5a, 0.85));
  const sun = new THREE.DirectionalLight(0xffffff, 0.55); sun.position.set(30, 60, 40); scene.add(sun);
  const back = new THREE.DirectionalLight(0xfff0d0, 0.3); back.position.set(-30, 40, -40); scene.add(back); // so the far side isn't dark
  const camera = new THREE.PerspectiveCamera(38, 1, 1, 400);

  // the tree, and the spots on it where an ornament can hang: a leaf or branch with room below it
  const treeCells = cellsFor("olive-tree");
  const tree = new THREE.Group(); tree.add(meshOf(treeCells)); scene.add(tree);
  const filled = new Set(treeCells.map(([x, y, z]) => `${Math.round(x * 2)},${Math.round(y * 2)},${Math.round(z * 2)}`));
  const isFilled = (x, y, z) => filled.has(`${Math.round(x * 2)},${Math.round(y * 2)},${Math.round(z * 2)}`);
  const ground = Math.max(4, Math.min(...treeCells.map((c) => c[1])) + 8);
  // Exterior-only spots: placed outside the outer canopy tips with clear volume & outward sightline so leaves never hide ornaments.
  const mid = treeCells.filter((c) => c[1] > ground).reduce((a, [x, , z]) => a.add(new THREE.Vector3(x, 0, z)), new THREE.Vector3());
  mid.multiplyScalar(1 / Math.max(1, treeCells.filter((c) => c[1] > ground).length));
  const isNear = (x, y, z) => {
    for (let dx = -0.5; dx <= 0.5; dx += 0.5)
      for (let dy = -0.5; dy <= 0.5; dy += 0.5)
        for (let dz = -0.5; dz <= 0.5; dz += 0.5)
          if (isFilled(x + dx, y + dy, z + dz)) return true;
    return false;
  };
  const spots = [];
  for (const [x, y, z] of treeCells) {
    if (y <= ground + 2) continue;
    const n = new THREE.Vector3(x - mid.x, 0, z - mid.z);
    if (n.lengthSq() < 9) continue;
    n.normalize();
    const p = new THREE.Vector3(x + n.x * 2.5, y, z + n.z * 2.5);
    let blocked = false;
    for (let dy = 0; dy >= -4 && !blocked; dy -= 1)
      for (let dx = -1; dx <= 1 && !blocked; dx += 1)
        for (let dz = -1; dz <= 1 && !blocked; dz += 1)
          if (isNear(p.x + dx, p.y + dy, p.z + dz)) blocked = true;
    for (let s = 0.5; s <= 20 && !blocked; s += 1)
      for (let dy = 0; dy >= -3; dy -= 1.5)
        if (isNear(p.x + n.x * s, p.y + dy, p.z + n.z * s)) blocked = true;
    if (blocked || spots.some((q) => q.distanceTo(p) < 2.2)) continue;
    spots.push(p);
  }
  if (spots.length < 30) {
    const ys = treeCells.filter((c) => c[1] > ground + 3).map((c) => c[1]);
    const yMin = ys.length ? Math.min(...ys) + 3 : ground + 4, yMax = ys.length ? Math.max(...ys) : ground + 18;
    const rMax = treeCells.filter((c) => c[1] > ground).reduce((m, [x, , z]) => Math.max(m, Math.hypot(x - mid.x, z - mid.z)), 10) + 2.8;
    for (let ring = 0; ring < 3; ring++) {
      const yy = yMin + ((yMax - yMin) * (ring + 0.5)) / 3;
      for (let a = 0; a < 12; a++) {
        const th = (a / 12) * Math.PI * 2 + ring * 0.25;
        spots.push(new THREE.Vector3(mid.x + Math.sin(th) * rMax, yy, mid.z + Math.cos(th) * rMax));
      }
    }
  }
  const centre = spots.reduce((a, p) => a.clone().add(p), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, spots.length));

  // the camera walks around the tree: an angle around it, a height angle and a distance, all looking at its middle
  const target = new THREE.Vector3(mid.x, Math.max(12, centre.y * 0.8), mid.z);
  const start = new THREE.Vector3(16, 26, 70).sub(target);
  const orbit = { theta: Math.atan2(start.x, start.z), phi: Math.acos(start.y / start.length()), r: start.length() };
  const R_MIN = 30, R_MAX = 120, PHI_MIN = 0.35, PHI_MAX = 1.5;
  const right = new THREE.Vector3();
  let held = null, busy = false;
  /** Where an ornament is held up: between the camera and the tree, a little to the right. */
  const holdAt = () => target.clone().lerp(camera.position, 0.42).addScaledVector(right, orbit.r * 0.07).add(new THREE.Vector3(0, 1, 0));
  function placeCamera() {
    orbit.phi = Math.min(PHI_MAX, Math.max(PHI_MIN, orbit.phi));
    orbit.r = Math.min(R_MAX, Math.max(R_MIN, orbit.r));
    const r = orbit.r * (camera.aspect < 0.9 ? 1.25 : 1);
    camera.position.set(target.x + r * Math.sin(orbit.phi) * Math.sin(orbit.theta), target.y + r * Math.cos(orbit.phi), target.z + r * Math.sin(orbit.phi) * Math.cos(orbit.theta));
    camera.lookAt(target); camera.updateMatrixWorld();
    right.set(Math.cos(orbit.theta), 0, -Math.sin(orbit.theta));
    if (held && !busy) held.position.copy(holdAt());
  }

  // hung ornaments
  const hung = new Map(); // id → group
  const ornament = (id) => { const g = piece(cellsFor(id), ORN, "top"); g.userData.id = id; return g; };
  const taken = (except) => [...hung].filter(([id]) => id !== except).map(([, g]) => g.position);
  const free = (p, except) => taken(except).every((q) => q.distanceTo(p) >= SPACING);
  const nearestSpot = (p, except) => spots.filter((s) => free(s, except)).sort((a, b) => a.distanceTo(p) - b.distanceTo(p))[0];
  let rescued = false;
  for (const id of save.opened) {
    const at = save.placed[id];
    if (!at) continue;
    const want = new THREE.Vector3(...at), s = spots.some((q) => q.distanceTo(want) < 0.8) && free(want, id) ? want : nearestSpot(want, id);
    if (!s) continue;
    const g = ornament(id); g.position.copy(s); scene.add(g); hung.set(id, g);
    if (!want.equals(s)) { save = hang(save, id, [s.x, s.y, s.z]); rescued = true; }
  }
  if (rescued) store(save);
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
  function holdNext() {
    held = hand.length ? ornament(hand[0]) : null;
    if (held) { held.position.copy(holdAt()); held.scale.setScalar(1.6); scene.add(held); }
    refresh();
  }

  // the story scene, while one plays
  let story = null; // { view, t0, dur, until, spoken, done }
  const fade = (to) => new Promise((res) => {
    const el = renderer.domElement;
    if (reduced() || !el.style) return res();
    el.style.transition = "opacity .25s"; el.style.opacity = String(to);
    setTimeout(res, 260);
  });

  // animation: a list of tweens, run while there are any (and while something is held, so it turns, or a story plays)
  const tweens = [];
  let raf = 0, last = 0, dragging = null;
  const tween = (ms, step, done) => new Promise((res) => { tweens.push({ t0: performance.now(), ms: reduced() ? Math.min(ms, 120) : ms, step, done: () => { done?.(); res(); } }); kick(); });
  const ease = (k) => 1 - (1 - k) ** 3;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    for (const tw of [...tweens]) { const k = Math.min(1, (now - tw.t0) / tw.ms); tw.step(k); if (k >= 1) { tweens.splice(tweens.indexOf(tw), 1); tw.done(); } }
    if (story) {
      const s = Math.max(0, (now - story.t0) / 1000);
      story.view.update(reduced() ? 0.6 : Math.min(1, s / story.dur), s);
      renderer.render(story.view.scene, story.view.camera);
      if (now >= story.until && story.spoken) story.done();
      kick(); return;
    }
    if (held && !dragging && !reduced()) held.rotation.y += dt * 1.6;
    renderer.render(scene, camera);
    if (tweens.length || (held && !reduced())) kick(); else last = 0;
  }
  const kick = () => { raf ||= requestAnimationFrame(frame); };

  function resize() {
    const w = ui.stage.clientWidth || 600, h = ui.stage.clientHeight || 480;
    renderer.setSize(w, h); camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 52 : 38; camera.updateProjectionMatrix();
    if (story) { story.view.camera.aspect = w / h; story.view.camera.fov = w / h < 0.9 ? 54 : 40; story.view.camera.updateProjectionMatrix(); }
    placeCamera(); kick();
  }
  new ResizeObserver(resize).observe(ui.stage); resize();

  // reading aloud: the page's narrator (family voices first), else the card's 🔊 for a page that reads [data-say]
  let talking = 0; // lines being read right now (the pointing hand waits for them)
  const speak = (text) => {
    talking++;
    let p;
    if (ui.speak) p = Promise.resolve(ui.speak(text)).catch(() => {});
    else { ui.cardSay.dataset.say = text; ui.cardSay.click(); p = new Promise((res) => setTimeout(res, 1200 + words(text) * 380)); }
    return p.finally(() => { talking--; });
  };
  const hush = () => { try { ui.hush?.(); } catch { /* fine */ } };

  // the card: its name, reading, story and how it points to Jesus
  let cardId = null;
  function showCard(id, say) {
    const o = ORNAMENTS.find((x) => x.id === id);
    cardId = id;
    ui.cardName.textContent = o.name; ui.cardRef.textContent = o.ref; ui.cardLine.textContent = o.line;
    ui.cardJesus.textContent = o.jesus;
    if (o.to) { const t = document.createElement("span"); t.className = "jesse-ref jesse-to"; t.textContent = ` (${o.to})`; ui.cardJesus.append(t); }
    ui.caption.textContent = `${o.name} · ${o.ref}`;
    if (!ui.speak) ui.cardSay.dataset.say = narration(o);
    ui.watchBtn.hidden = !SCENES[id] || !!story;
    ui.card.hidden = false;
    renderTray();
    return say ? speak(narration(o, { story: say === "story" })) : null; // inside the tap, so the browser lets it speak
  }
  ui.cardSay.addEventListener("click", (e) => {
    if (!ui.speak || !cardId) return;
    e.stopPropagation(); speak(narration(ORNAMENTS.find((o) => o.id === cardId)));
  });

  /** Play a day's scene: fades to it, plays while `spoken` (a promise) reads, for at least a few seconds; ends on Skip. */
  async function playStory(id, spoken) {
    const view = storyScene(id, his);
    if (!view) return;
    ui.openBtn.hidden = ui.hangBtn.hidden = true;
    await fade(0);
    const now = performance.now(), est = 4 + words(narration(ORNAMENTS.find((o) => o.id === id), { story: true })) * 0.38;
    view.camera.aspect = camera.aspect; view.camera.fov = camera.aspect < 0.9 ? 54 : 40; view.camera.updateProjectionMatrix();
    ui.stage.dataset.mode = "story"; ui.skipBtn.hidden = false; ui.watchBtn.hidden = true;
    await new Promise((res) => {
      story = { view, t0: now, dur: Math.min(22, est), until: now + 6000, spoken: false, done: res };
      Promise.race([spoken, new Promise((r) => setTimeout(r, 30000))]).then(() => {
        if (!story || story.view !== view) return;
        story.spoken = true; story.until = Math.max(story.until, performance.now() + 1200);
      });
      kick();
      requestAnimationFrame(() => fade(1)); // the scene is drawn on the faded-out canvas: bring it back to show it
    });
    await fade(0);
    story = null; view.dispose();
    ui.skipBtn.hidden = true; ui.watchBtn.hidden = !SCENES[id];
    resize(); await fade(1); refresh();
  }
  ui.skipBtn.addEventListener("click", () => { if (story) { hush(); story.done(); } });
  /** A tap on an ornament already on the tree: its card and story again (spoken from inside the tap). */
  function revisit(id) {
    if (story || busy) return;
    const spoken = showCard(id, true);
    if (SCENES[id]) playStory(id, spoken);
  }
  ui.watchBtn.addEventListener("click", () => {
    if (story || busy || !cardId) return;
    const id = cardId;
    playStory(id, showCard(id, "story"));
  });

  function focusOrnament(id) {
    const g = hung.get(id);
    if (!g || story || busy) return;
    const dx = g.position.x - target.x, dz = g.position.z - target.z;
    const goalTheta = Math.atan2(dx, dz);
    const diff = Math.atan2(Math.sin(goalTheta - orbit.theta), Math.cos(goalTheta - orbit.theta));
    const startTheta = orbit.theta, startPhi = orbit.phi, goalPhi = Math.max(PHI_MIN, Math.min(1.28, 1.15 - (g.position.y - target.y) * 0.015));
    tween(380, (k) => {
      const e = ease(k);
      orbit.theta = startTheta + diff * e;
      orbit.phi = startPhi + (goalPhi - startPhi) * e;
      placeCamera();
    });
    tween(420, (k) => { const s = 1 + Math.sin(k * Math.PI) * 0.35; g.scale.setScalar(s); }, () => g.scale.setScalar(1));
    showCard(id, true);
  }

  function renderTray() {
    if (!ui.tray) return;
    const ids = save.opened.filter((id) => hung.has(id));
    ui.tray.hidden = !ids.length;
    if (!ids.length) { ui.tray.innerHTML = ""; return; }
    ui.tray.innerHTML = `<span class="jesse-tray-lbl">On the tree:</span>` + ids.map((id) => {
      const o = ORNAMENTS.find((x) => x.id === id);
      return `<button type="button" class="jesse-chip${cardId === id ? " picked" : ""}" data-find-orn="${id}">${o?.name ?? id}</button>`;
    }).join("");
    ui.tray.querySelectorAll?.("[data-find-orn]")?.forEach?.((b) => b.addEventListener("click", () => focusOrnament(b.dataset.findOrn)));
  }

  function refresh() {
    ui.status.textContent = statusLine(info, save);
    ui.openBtn.hidden = !!held || !boxes.length || !!story;
    ui.hangBtn.hidden = !held || !!story;
    ui.stage.dataset.mode = story ? "story" : held ? "hang" : boxes.length ? "open" : "done";
    renderTray();
    kick();
  }

  async function openBox() {
    if (busy || held || story || !boxes.length) return;
    const next = openNext(save, info.due);
    if (!next.ornament) return;
    busy = true;
    save = next.save; store(save); hand.push(next.ornament.id);
    const id = next.ornament.id, spoken = showCard(id, "story");
    const b = boxes[0], lid = b.userData.lid, y0 = lid.position.y;
    await tween(520, (k) => { b.rotation.z = Math.sin(k * Math.PI * 6) * 0.12 * (1 - k); });
    await tween(420, (k) => { lid.position.y = y0 + ease(k) * 10; lid.rotation.z = ease(k) * 1.2; lid.position.x = ease(k) * 4; },
      () => scene.remove(lid));
    held = ornament(hand[0]); scene.add(held);
    const from = b.position.clone().setY(BOX * 0.6);
    await tween(700, (k) => { held.position.lerpVectors(from, holdAt(), ease(k)); held.scale.setScalar(0.4 + 1.2 * ease(k)); held.rotation.y = k * 6.3; });
    layBoxes(); busy = false;
    await playStory(id, spoken);
  }

  async function hangAt(spot) {
    if (!held || !spot || busy || story) return;
    busy = true;
    const g = held, id = g.userData.id, from = g.position.clone(), s0 = g.scale.x, r0 = g.rotation.y % (Math.PI * 2);
    held = null; hand = hand.slice(1);
    await tween(480, (k) => { g.position.lerpVectors(from, spot, ease(k)); g.scale.setScalar(s0 + (1 - s0) * ease(k)); g.rotation.y = r0 * (1 - ease(k)); });
    await tween(600, (k) => { g.rotation.z = Math.sin(k * Math.PI * 3) * 0.25 * (1 - k); });
    hung.set(id, g); save = hang(save, id, [spot.x, spot.y, spot.z]); store(save);
    guide?.stop(); guide = null; // the first one is on the tree: they know how now
    busy = false; ui.card.hidden = true; cardId = null;
    if (hand.length) holdNext(); else refresh();
  }

  // pointing: drag to turn, pinch to zoom; tap a box, tap the tree to hang, drag a hung ornament, tap one to see its
  // story again
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const point = (e) => { const r = renderer.domElement.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); return r; };
  const hitOf = (list) => ray.intersectObjects(list.map((g) => g.userData.hit), false)[0]?.object;
  /** The hung ornament under the finger: the one it touches, else the nearest on screen within a fingertip of it. */
  function hungUnder(e) {
    const r = point(e), list = [...hung.values()], h = hitOf(list);
    if (h) return list.find((g) => g.userData.hit === h);
    const px = e.clientX - r.left, py = e.clientY - r.top, reach = Math.max(28, r.width * 0.06);
    let best = null, bestD = reach;
    for (const g of list) {
      const q = g.position.clone().project(camera);
      if (q.z > 1) continue; // behind the camera
      const d = Math.hypot(((q.x + 1) / 2) * r.width - px, ((1 - q.y) / 2) * r.height - py);
      if (d < bestD) { bestD = d; best = g; }
    }
    return best;
  }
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
  const el = renderer.domElement;
  el.style.touchAction = "none";
  el.tabIndex = 0;
  el.setAttribute?.("aria-label", "The Jesse Tree. Drag to turn it, pinch to zoom.");
  const pointers = new Map(); // id → {x, y}
  let down = null, turned = false, pinch = 0;
  const turnedOnce = () => { if (!turned) { turned = true; ui.hint.hidden = true; } };
  const gap = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  el.addEventListener("pointerdown", (e) => {
    if (story) return;
    el.focus?.({ preventScroll: true });
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    try { el.setPointerCapture(e.pointerId); } catch { /* fine */ }
    if (pointers.size === 2) { // a second finger: zoom, and forget the first finger's drag
      if (dragging) { dragging.g.position.copy(dragging.home); dragging = null; }
      pinch = gap(); down = null; return;
    }
    down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false };
    if (held || busy) return;
    const g = hungUnder(e);
    if (g) dragging = { g, home: g.position.clone() };
  });
  el.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size >= 2) {
      const d = gap();
      if (pinch && d) { orbit.r *= pinch / d; placeCamera(); kick(); turnedOnce(); }
      pinch = d; return;
    }
    if (!down) return;
    if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) down.moved = true; // a finger wobbles a little on a tap
    if (dragging) { if (down.moved) { const s = spotUnder(e, dragging.g.userData.id); if (s) { dragging.g.position.copy(s); kick(); } } return; }
    if (down.moved) {
      const w = el.getBoundingClientRect().width || 600;
      orbit.theta -= ((e.clientX - down.lx) / w) * Math.PI * 1.6;
      orbit.phi -= ((e.clientY - down.ly) / w) * Math.PI * 0.9;
      placeCamera(); kick(); turnedOnce();
    }
    down.lx = e.clientX; down.ly = e.clientY;
  });
  const lift = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size) return; // still pinching
    pinch = 0;
    const d = down; down = null;
    if (!d) return; // the end of a pinch
    if (dragging) {
      const { g, home } = dragging; dragging = null;
      if (d.moved) { save = hang(save, g.userData.id, [g.position.x, g.position.y, g.position.z]); store(save); }
      else { g.position.copy(home); revisit(g.userData.id); }
      kick(); return;
    }
    if (d.moved || e.type === "pointercancel" || story) return; // that was a turn
    if (held) {
      const s = spotUnder(e);
      if (s) hangAt(s);
      else { ui.status.textContent = "Tap the leaves or a branch to hang it there. Drag to turn the tree."; }
      return;
    }
    point(e);
    if (hitOf(boxes)) openBox();
  };
  el.addEventListener("pointerup", lift);
  el.addEventListener("pointercancel", lift);
  // the mouse wheel zooms once the tree has been clicked (or with a trackpad pinch), so the page still scrolls past it
  el.addEventListener("wheel", (e) => {
    if (story || !(e.ctrlKey || document.activeElement === el)) return;
    e.preventDefault();
    orbit.r *= Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004); placeCamera(); kick();
  }, { passive: false });
  el.addEventListener("keydown", (e) => {
    const k = { ArrowLeft: [0.15, 0, 1], ArrowRight: [-0.15, 0, 1], ArrowUp: [0, 0.1, 1], ArrowDown: [0, -0.1, 1], "+": [0, 0, 0.85], "=": [0, 0, 0.85], "-": [0, 0, 1.18] }[e.key];
    if (!k || story) return;
    e.preventDefault();
    orbit.theta += k[0]; orbit.phi += k[1]; orbit.r *= k[2]; placeCamera(); kick(); turnedOnce();
  });

  ui.openBtn.addEventListener("click", openBox);
  // "Hang it for me": a free spot on the side of the tree you're looking at, near the middle of the screen
  ui.hangBtn.addEventListener("click", () => {
    const toCam = camera.position.clone().sub(target).setY(0).normalize();
    const front = spots.filter((s) => {
      if (!free(s)) return false;
      const out = s.clone().sub(target).setY(0);
      return out.dot(toCam) > 2 && Math.abs(out.dot(right)) < 18;
    });
    hangAt(front[Math.floor(Math.random() * front.length)] ?? nearestSpot(camera.position));
  });

  if (hand.length) holdNext(); else refresh();

  // A first-timer's pointing hand (until the first ornament is on the tree): the box to tap, then where to hang it.
  const onScreen = (v) => {
    const q = v.clone().project(camera);
    if (q.z > 1) return null;
    const w = ui.stage.clientWidth || 0, h = ui.stage.clientHeight || 0;
    return { x: ((q.x + 1) / 2) * w, y: ((1 - q.y) / 2) * h };
  };
  /** Where the hand shows a held ornament going: a free spot on the near side of the tree, nearest the middle. */
  const showSpot = () => {
    const toCam = camera.position.clone().sub(target).setY(0).normalize();
    const mid = { x: (ui.stage.clientWidth || 0) / 2, y: (ui.stage.clientHeight || 0) * 0.45 };
    let best = null, bestD = Infinity;
    for (const s of spots) {
      if (!free(s) || s.clone().sub(target).setY(0).dot(toCam) <= 2) continue;
      const p = onScreen(s);
      if (!p) continue;
      const d = Math.hypot(p.x - mid.x, p.y - mid.y);
      if (d < bestD) { bestD = d; best = p; }
    }
    return best;
  };
  let guide = Object.keys(save.placed).length ? null : jesseGuide(ui.stage, () => {
    if (story || busy || talking || dragging || pointers.size) return null;
    if (held) { const to = showSpot(), from = onScreen(held.position); return to ? { from, to } : null; }
    if (boxes.length) { const to = onScreen(boxes[0].position.clone().setY(BOX * 0.5)); return to ? { to } : null; }
    return null;
  });

  let gpIdx = -1;
  const stopGp = registerGamepadHandler((cur, prev, dt) => {
    const panel = ui.stage.closest?.("#jesse");
    if ((panel && panel.hidden) || story || busy) return false;
    if (Math.abs(cur.lx) > 0.1 || Math.abs(cur.ly) > 0.1) {
      orbit.theta -= cur.lx * dt * 2.1;
      orbit.phi -= cur.ly * dt * 1.2;
      placeCamera(); kick(); turnedOnce();
    }
    if (cur.lb) { orbit.r *= 1 + dt * 0.9; placeCamera(); kick(); }
    if (cur.rb) { orbit.r *= 1 - dt * 0.9; placeCamera(); kick(); }
    if (cur.x && !prev.x) {
      const ids = save.opened.filter((id) => hung.has(id));
      if (ids.length) { gpIdx = (gpIdx + 1) % ids.length; focusOrnament(ids[gpIdx]); return true; }
    }
    if (cur.y && !prev.y && !ui.hangBtn.hidden) { ui.hangBtn.click(); return true; }
    return false;
  });

  return {
    get save() { return save; }, spots, camera, orbit, focusOrnament, get story() { return story; }, get guide() { return guide; },
    /** The panel is closing: stop reading, end a story that's playing. */
    pause() { hush(); if (story) story.done(); },
    destroy() { stopGp(); },
  };
}
