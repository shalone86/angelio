// Studio Jesse Tree Scene Viewer: browse, play, scrub, orbit, and inspect all 28 verse scenes any day of the year.
import { ORNAMENTS, WEEKS } from "/js/jesse-tree.js";
import { SCENES, sceneProps, castSlug } from "/js/jesse-scenes.js";
import { storyScene } from "/js/jesse-play.js";
import { jesseVoice, narration } from "/js/jesse-voice.js";
import { readVox, toScene } from "/js/vox.js";

const T = () => globalThis.THREE;
const $ = (id) => document.getElementById(id);
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);

const stage = $("stage");
const stageCap = $("stageCap");
const listEl = $("list");
const detailsEl = $("details");
const searchEl = $("search");
const spotsChk = $("spotsChk");
const scrub = $("scrub");
const timeLbl = $("timeLbl");
const playBtn = $("playBtn");
const camBtn = $("camBtn");
const phoneBtn = $("phoneBtn");

const THREE = T();
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
stage.prepend(renderer.domElement);

const voice = jesseVoice();
let his = {};
let selectedId = ORNAMENTS[0].id;
let view = null;
let markerGroup = null;
let playing = true;
let progress = 0;
let seconds = 0;
let freeCam = false;
const orbit = { theta: 0.45, phi: 1.18, r: 58 };
const DURATION = 14; // seconds per camera pass in preview

async function loadUploads() {
  try {
    const r = await fetch("/api/art");
    if (!r.ok) return;
    const list = (await r.json()).voxels ?? {};
    const slugs = Object.keys(list).filter((s) => s.startsWith("jesse-"));
    await Promise.all(slugs.map(async (slug) => {
      try {
        const v = await fetch(`/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(list[slug].saved ?? "")}`);
        if (v.ok) {
          const cells = toScene(readVox(await v.arrayBuffer()), 0);
          if (cells.length) his[slug] = cells;
        }
      } catch { /* ignore individual */ }
    }));
  } catch { /* offline */ }
}

function buildMarkers(id) {
  const S = SCENES[id];
  if (!S || !view) return;
  if (markerGroup) { view.scene.remove(markerGroup); markerGroup = null; }
  if (!spotsChk.checked) return;
  const g = new THREE.Group();
  for (const c of S.cast ?? []) {
    if (his[castSlug(id, c.role)]?.length) continue;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 2.1, 20),
      new THREE.MeshBasicMaterial({ color: "#fbbf24", side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(c.at[0], 0.15, c.at[1]);
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.35, 7.5, 8),
      new THREE.MeshBasicMaterial({ color: "#f59e0b", transparent: true, opacity: 0.55 }),
    );
    post.position.set(c.at[0], 3.8, c.at[1]);
    g.add(ring, post);
  }
  markerGroup = g;
  view.scene.add(markerGroup);
}

function renderList() {
  const q = searchEl.value.trim().toLowerCase();
  listEl.innerHTML = ORNAMENTS.map((o, i) => {
    const sc = SCENES[o.id];
    const cast = sc?.cast ?? [];
    const haveCast = cast.filter((c) => his[castSlug(o.id, c.role)]?.length).length;
    const text = `${i + 1} ${o.name} ${o.ref} ${o.to ?? ""} ${o.id} ${sc?.cam ?? ""} ${sc?.ground ?? ""}`.toLowerCase();
    if (q && !text.includes(q)) return "";
    const week = WEEKS.findIndex((w) => w.from === i + 1);
    return `${week >= 0 && !q ? `<p class="j-week">Week ${week + 1}: ${esc(WEEKS[week].title)}</p>` : ""}<button type="button" class="j-item${o.id === selectedId ? " on" : ""}" data-id="${o.id}">
      <span class="j-day">${i + 1}</span>
      <span class="j-main"><b>${esc(o.name)}</b><small>${esc(o.ref)} · ${sc.cam}${cast.length ? ` · ${haveCast}/${cast.length} cast` : ""}</small></span>
    </button>`;
  }).join("");
  listEl.querySelectorAll("[data-id]").forEach((b) => b.addEventListener("click", () => selectScene(b.dataset.id)));
}

function renderDetails(id) {
  const idx = ORNAMENTS.findIndex((o) => o.id === id);
  const o = ORNAMENTS[idx];
  const sc = SCENES[id];
  const props = sceneProps(id);
  const cast = sc.cast ?? [];
  detailsEl.innerHTML = `
    <div class="card">
      <h3>Day ${idx + 1}: ${esc(o.name)} <span class="space"></span><span class="chip">${esc(o.ref)}</span></h3>
      <p class="kv"><b>Story:</b> ${esc(o.line)}</p>
      <p class="kv"><b>Jesus tie-in:</b> ${esc(o.jesus)}${o.to ? ` <span class="chip">${esc(o.to)}</span>` : ""}</p>
      ${o.note ? `<p class="kv muted"><b>Note:</b> ${esc(o.note)}</p>` : ""}
      <p class="kv muted"><b>Scene config:</b> camera <code>${esc(sc.cam)}</code> · ground <code>${esc(sc.ground)}</code> · fx: ${sc.fx.length ? sc.fx.map((f) => `<code>${esc(f.kind)}</code>`).join(", ") : "none"}</p>
    </div>
    <div class="card">
      <h3>Props &amp; Cast</h3>
      <div class="pill-row">
        ${props.map((p) => `<span class="pill">${esc(p.name)} <span class="muted">(${p.x}, ${p.z}) ×${p.scale}</span></span>`).join("")}
      </div>
      <div class="pill-row" style="margin-top:10px">
        ${cast.length
          ? cast.map((c) => {
            const slug = castSlug(id, c.role);
            const up = Boolean(his[slug]?.length);
            return `<span class="pill ${up ? "ok" : "miss"}" title="${esc(slug)}">${up ? "✓" : "○"} ${esc(c.label)} @ [${c.at[0]}, ${c.at[1]}]</span>`;
          }).join("")
          : `<span class="pill">No cast spots in this scene</span>`}
      </div>
    </div>`;
}

function syncResize() {
  const w = stage.clientWidth || 640, h = stage.clientHeight || 420;
  renderer.setSize(w, h);
  if (view) {
    view.camera.aspect = w / h;
    view.camera.fov = w / h < 0.9 ? 54 : 40;
    view.camera.updateProjectionMatrix();
  }
}

function selectScene(id, { autoPlay = true } = {}) {
  if (!SCENES[id]) id = ORNAMENTS[0].id;
  selectedId = id;
  if (location.hash.slice(1) !== id) history.replaceState(null, "", `#${id}`);
  voice.stop();
  view?.dispose();
  markerGroup = null;
  view = storyScene(id, his);
  buildMarkers(id);
  progress = 0;
  seconds = 0;
  playing = autoPlay;
  playBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
  scrub.value = "0";
  timeLbl.textContent = "0%";
  const idx = ORNAMENTS.findIndex((o) => o.id === id);
  const o = ORNAMENTS[idx];
  stageCap.textContent = `Day ${idx + 1}: ${o.name} · ${o.ref}`;
  syncResize();
  renderList();
  renderDetails(id);
}

function applyFreeCam() {
  if (!view) return;
  orbit.phi = Math.max(0.25, Math.min(1.48, orbit.phi));
  orbit.r = Math.max(24, Math.min(130, orbit.r));
  const ty = 8;
  view.camera.position.set(
    orbit.r * Math.sin(orbit.phi) * Math.sin(orbit.theta),
    ty + orbit.r * Math.cos(orbit.phi),
    orbit.r * Math.sin(orbit.phi) * Math.cos(orbit.theta),
  );
  view.camera.lookAt(0, ty, 0);
  view.camera.updateMatrixWorld();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (view) {
    seconds += dt;
    if (playing) {
      progress += dt / DURATION;
      if (progress > 1) progress = 0;
      scrub.value = String(Math.round(progress * 1000));
      timeLbl.textContent = `${Math.round(progress * 100)}%`;
    }
    view.update(progress, seconds);
    if (freeCam) applyFreeCam();
    renderer.render(view.scene, view.camera);
  }
  requestAnimationFrame(frame);
}

// Drag & zoom for Free Camera
let dragging = false, lx = 0, ly = 0;
renderer.domElement.addEventListener("pointerdown", (e) => {
  dragging = true; lx = e.clientX; ly = e.clientY;
  renderer.domElement.setPointerCapture?.(e.pointerId);
});
renderer.domElement.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  if (!freeCam) { freeCam = true; camBtn.classList.add("on"); }
  const w = stage.clientWidth || 600;
  orbit.theta -= ((e.clientX - lx) / w) * Math.PI * 1.6;
  orbit.phi -= ((e.clientY - ly) / w) * Math.PI * 0.9;
  lx = e.clientX; ly = e.clientY;
});
const endDrag = () => { dragging = false; };
renderer.domElement.addEventListener("pointerup", endDrag);
renderer.domElement.addEventListener("pointercancel", endDrag);
renderer.domElement.addEventListener("wheel", (e) => {
  e.preventDefault();
  if (!freeCam) { freeCam = true; camBtn.classList.add("on"); }
  orbit.r *= Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.004);
}, { passive: false });

$("prevBtn").onclick = () => {
  const i = ORNAMENTS.findIndex((o) => o.id === selectedId);
  selectScene(ORNAMENTS[(i - 1 + ORNAMENTS.length) % ORNAMENTS.length].id);
};
$("nextBtn").onclick = () => {
  const i = ORNAMENTS.findIndex((o) => o.id === selectedId);
  selectScene(ORNAMENTS[(i + 1) % ORNAMENTS.length].id);
};
playBtn.onclick = () => {
  playing = !playing;
  playBtn.textContent = playing ? "⏸ Pause" : "▶ Play";
};
$("replayBtn").onclick = () => {
  freeCam = false;
  camBtn.classList.remove("on");
  progress = 0;
  seconds = 0;
  playing = true;
  playBtn.textContent = "⏸ Pause";
};
scrub.oninput = () => {
  playing = false;
  playBtn.textContent = "▶ Play";
  progress = Number(scrub.value) / 1000;
  timeLbl.textContent = `${Math.round(progress * 100)}%`;
};
camBtn.onclick = () => {
  freeCam = !freeCam;
  camBtn.classList.toggle("on", freeCam);
};
phoneBtn.onclick = () => {
  const on = stage.classList.toggle("phone");
  phoneBtn.classList.toggle("on", on);
  syncResize();
};
$("sayBtn").onclick = () => {
  const o = ORNAMENTS.find((x) => x.id === selectedId);
  if (o) voice.say(narration(o, { story: true }));
};
spotsChk.onchange = () => buildMarkers(selectedId);
searchEl.oninput = renderList;
addEventListener("keydown", (e) => {
  if (e.target.matches?.("input")) return;
  if (e.key === "ArrowLeft") $("prevBtn").click();
  else if (e.key === "ArrowRight") $("nextBtn").click();
  else if (e.key === " ") { e.preventDefault(); playBtn.click(); }
});
new ResizeObserver(syncResize).observe(stage);

const initialId = SCENES[location.hash.slice(1)] ? location.hash.slice(1) : ORNAMENTS[0].id;
selectScene(initialId);
loadUploads().then(() => {
  selectScene(selectedId, { autoPlay: playing });
});
requestAnimationFrame(frame);
