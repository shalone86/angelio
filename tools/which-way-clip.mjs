#!/usr/bin/env node
// Which Way, Lord?: does anybody or anything go through something else? Every scene, every answer, about twice a second (Dec 26, 2026, his ask:
// "we're going to have to have a clipping test for the whole game").
//   node tools/which-way-clip.mjs                  every scene, 4 browsers side by side
//   ONLY=job,river node tools/which-way-clip.mjs   just these scenes        JOBS=2 …  fewer browsers
// It looks at: a person and a person; a person and the place (tables, walls, trees); a thing in somebody's hands and everything but its holder;
// somebody standing up on a seat; and on the road, buildings and trees that grow through each other. More than 3 cm deep counts; touching doesn't.
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { everyScene } from "./which-way-build.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), PUB = path.join(ROOT, "apps/watch/public");
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const MIME = { js: "text/javascript", html: "text/html", json: "application/json", css: "text/css" };
const server = http.createServer((q, r) => { const f = path.join(PUB, decodeURIComponent(q.url.split("?")[0]).replace(/^\/watch\//, "/").replace(/\/$/, "/index.html")); if (!f.startsWith(PUB) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": MIME[f.split(".").pop()] ?? "application/octet-stream" }); fs.createReadStream(f).pipe(r); });
await new Promise((ok) => server.listen(0, ok));

const only = process.env.ONLY?.split(","), seen = new Set(), todo = [];
for (const { scene: s, life } of everyScene(+(process.env.LIVES ?? 1500))) {
  if (only && !only.includes(s.id)) continue;
  const k = JSON.stringify([s.id, s.place, s.opts, Object.entries(s.cast ?? {}).map(([n, c]) => [n, c.figure, c.mark, c.pose, c.hat, c.belly]), Object.keys(s.props ?? {}), s.choices.map((c) => c.cues)]);
  if (!seen.has(k)) { seen.add(k); todo.push(life); }
}

/** In the page: one scene, all its answers. Gives a list of what goes through what. */
async function look(life) {
  const { sceneOf } = await import("/watch/js/which-way/story.js"), { lessonOf, addCues, seconds } = await import("/watch/js/which-way/stage.js");
  window.D ??= { people: await (await fetch("/watch/data/which-way/people.json")).json(), places: await (await fetch("/watch/data/which-way/places.json")).json() };
  const T0 = performance.now(), tm = { build: 0, step: 0, cells: 0, still: 0 }; const s = sceneOf(life), H = 0.03, IN = 0.034, found = new Map();
  const K = (x, y, z) => (Math.floor(x / H) + 4000) * 1e8 + (Math.floor(y / H) + 4000) * 1e4 + Math.floor(z / H) + 4000;
  const note = (what, n, t, x, y, z, choice) => { const f = found.get(what); if (!f || n > f.n) found.set(what, { n, t, at: [x, y, z], choice, life }); };
  /** The points of a mesh's faces, `inset` below the surface, inside `box`. */
  const points = (m, inset, box, each) => {
    const g = m.geometry, A = g.attributes.position.array, S = g.attributes.position.itemSize, I = g.index?.array, n = I ? I.length : A.length / S, e = new Float64Array(16), M = new THREE.Matrix4();
    if (!g.boundingBox) g.computeBoundingBox();
    for (let k = 0, N = m.isInstancedMesh ? m.count : 1; k < N; k++) {
      if (m.isInstancedMesh) { m.getMatrixAt(k, M); M.premultiply(m.matrixWorld); } else M.copy(m.matrixWorld);
      if (box && !g.boundingBox.clone().applyMatrix4(M).intersectsBox(box)) continue;
      e.set(M.elements);
      const P = (i, o) => { const j = (I ? I[i] : i) * S, x = A[j], y = A[j + 1], z = A[j + 2]; o[0] = e[0] * x + e[4] * y + e[8] * z + e[12]; o[1] = e[1] * x + e[5] * y + e[9] * z + e[13]; o[2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }, a = [0, 0, 0], b = [0, 0, 0], c = [0, 0, 0];
      for (let i = 0; i + 2 < n; i += 3) {
        P(i, a); P(i + 1, b); P(i + 2, c);
        if (box && (Math.max(a[0], b[0], c[0]) < box.min.x || Math.min(a[0], b[0], c[0]) > box.max.x || Math.max(a[1], b[1], c[1]) < box.min.y || Math.min(a[1], b[1], c[1]) > box.max.y || Math.max(a[2], b[2], c[2]) < box.min.z || Math.min(a[2], b[2], c[2]) > box.max.z)) continue;
        const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], N3 = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L = Math.hypot(...N3) || 1;
        const nu = Math.max(1, Math.ceil(Math.hypot(...u) / (H * 0.9))), nw = Math.max(1, Math.ceil(Math.hypot(...w) / (H * 0.9))); if (nu * nw > 3e6) continue;
        const ox = -N3[0] / L * inset, oy = -N3[1] / L * inset, oz = -N3[2] / L * inset;
        for (let p = 0; p <= nu; p++) for (let q = 0; q / nw + p / nu <= 1.0001; q++) { const x = a[0] + u[0] * p / nu + w[0] * q / nw + ox, y = a[1] + u[1] * p / nu + w[1] * q / nw + oy, z = a[2] + u[2] * p / nu + w[2] * q / nw + oz; if (!box || (x > box.min.x && x < box.max.x && y > box.min.y && y < box.max.y && z > box.min.z && z < box.max.z)) each(x, y, z); }
      }
    }
  };
  const solid = (m) => m.isMesh && m.material && !m.material.transparent && m.material.visible !== false && !m.material.isMeshBasicMaterial && !m.material.isShaderMaterial && !m.userData.billboard && !m.userData.ignoreBounds && m.geometry.type !== "PlaneGeometry";
  const shown = (m) => { for (let q = m; q; q = q.parent) if (!q.visible) return false; return true; };
  const cellsOf = (group, inset, floor = -9) => { const c = new Set(), lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9]; group.traverse((m) => { if (solid(m) && shown(m)) points(m, inset, null, (x, y, z) => { if (y < floor) return; c.add(K(x, y, z)); lo[0] = Math.min(lo[0], x); lo[1] = Math.min(lo[1], y); lo[2] = Math.min(lo[2], z); hi[0] = Math.max(hi[0], x); hi[1] = Math.max(hi[1], y); hi[2] = Math.max(hi[2], z); }); }); return { c, box: new THREE.Box3(new THREE.Vector3(...lo), new THREE.Vector3(...hi)) }; };
  const v3 = new THREE.Vector3(), un = (k) => [(Math.floor(k / 1e8) - 4000) * H, (Math.floor(k / 1e4) % 1e4 - 4000) * H, (k % 1e4 - 4000) * H];

  const b0 = performance.now(); let st; try { st = LessonCore.buildStage(THREE, lessonOf(s, D), { images: {} }); } catch (e) { return [{ key: `${s.id}: ${e.message.slice(0, 160)}`, n: 1e6, t: 0, at: [], choice: -1, life }]; }
  st.timeline.duration = 90; tm.build = performance.now() - b0;
  const people = Object.entries(st.cast), carried = new Set([s.start, ...(s.cues ?? []), ...s.choices.flatMap((c) => c.cues ?? [])].flatMap((c) => Object.keys(c?.holds ?? {})));
  const things = Object.entries({ ...LAST.set?.held, ...Object.fromEntries(Object.entries(st.props).map(([n, o]) => [n, o.group])) }).filter(([n, g]) => g && (carried.has(n) || LAST.set?.held?.[n] === g)), movers = new Set([...people.map(([, a]) => a.group), ...things.map(([, g]) => g)]);
  const end = seconds(s.say ?? "") + 1, base = st.timeline.cues.slice(); let still = null;
  for (const choice of [null, ...s.choices.filter((c) => c.cues?.length || c.shot)]) {
    const first = choice ? end : 0, last = choice ? end + seconds(choice.reply ?? "") + 1.5 : end; st.timeline.cues.splice(0, Infinity, ...base); if (choice) addCues(st, choice, end, s.cast);
    // the times worth a look: after every cue (when things are where they go) and every 0.6 s while somebody walks
    const cues = st.timeline.cues.filter((c) => c.t >= first - 0.05), times = new Set([+(last - 0.3).toFixed(2)]);
    for (const c of cues) for (const d of [0.35, 0.9, 1.7]) times.add(+(c.t + d).toFixed(2));
    if (cues.some((c) => Object.values(c).some((v) => v?.walk))) for (let t = first; t < last; t += 0.6) times.add(+t.toFixed(2));
    const T = [...times].filter((t) => t < last).sort((a, b) => a - b); let q = first;
    for (const t of T) {
      const s0 = performance.now(); for (; q < t; q += 0.2) st.update(q, q); st.update(t, t); st.scene.updateMatrixWorld(true); const s1 = performance.now(); tm.step += s1 - s0;
      const now = st.state(t), P = [], Q = [], area = new THREE.Box3();
      for (const [name, a] of people) { if (!a.group.visible || a.group.position.y > 6) continue; const floor = a.group.position.y, c = cellsOf(a.group, IN, floor + 0.09); if (!c.c.size) continue; P.push({ name, ...c, back: a.group.matrixWorld.clone().invert(), floor, seat: a.spec.pose === "sit" }); area.union(c.box); }
      for (const [name, g] of things) { if (!shown(g) || Math.abs(g.position.y) > 6) continue; const c = cellsOf(g, IN); if (c.c.size) { Q.push({ name, ...c, held: now.holds?.[name]?.who ?? null }); area.union(c.box); } }
      const s2 = performance.now(); tm.cells += s2 - s1; area.expandByScalar(0.1);
      // the place itself: what stands still is read once
      if (!still || !still.area.containsBox(area)) { area.expandByScalar(0.4); if (still) area.union(still.area); still = { area: area.clone(), c: new Set() }; st.scene.traverse((m) => { if (!solid(m) || !shown(m)) return; for (let p = m; p; p = p.parent) if (movers.has(p)) return; points(m, 0, still.area, (x, y, z) => still.c.add(K(x, y, z))); }); }
      tm.still += performance.now() - s2; const where = choice?.text ?? "";
      for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (P[i].box.intersectsBox(P[j].box)) { let n = 0, at; for (const k of P[i].c) if (P[j].c.has(k)) { n++; at ??= k; } /* the bishop lays his hands on a head */ if (n >= (/^ordination/.test(s.place) && [P[i].name, P[j].name].includes("b") ? 40 : 3)) note(`${P[i].name} and ${P[j].name}`, n, t, ...un(at), where); }
      for (const p of P) { let n = 0, sum = [0, 0, 0]; const from = p.seat ? p.floor + 0.34 : -9; for (const k of p.c) if (still.c.has(k)) { const v = un(k); if (v[1] < from) continue; n++; sum = sum.map((x, i) => x + v[i]); } if (n >= (p.seat ? 40 : 12)) note(`${p.name}${p.seat ? " (sitting)" : ""} and the place`, n, t, ...sum.map((v) => v / n), where); }
      for (const h of Q) {
        for (const p of P) { if (!h.box.intersectsBox(p.box)) continue; let n = 0, at; for (const k of h.c) if (p.c.has(k)) { if (h.held === p.name) { v3.set(...un(k)).applyMatrix4(p.back); if (Math.abs(v3.x) > 0.29 || v3.z > 0.24) continue; } n++; at ??= k; } if (n >= (h.held === p.name ? 13 : 6)) note(`${h.name}${h.held ? ` (${h.held} holds it)` : ""} and ${p.name}`, n, t, ...un(at), where); }
        if (h.held) { let n = 0, at; for (const k of h.c) if (still.c.has(k)) { n++; at ??= k; } if (n >= 12) note(`${h.name} (${h.held} holds it) and the place`, n, t, ...un(at), where); }
      }
    }
  }
  if (window.TIMES) return [{ key: `${s.id}: ${Math.round(performance.now() - T0)} ms ${JSON.stringify(tm)}`, n: 1, t: 0, at: [], choice: -1 }];
  return [...found].map(([k, f]) => ({ key: `${s.id} [${s.place}] ${k}`, n: f.n, t: f.t, at: f.at.map((v) => +v.toFixed(2)), choice: s.choices.findIndex((c) => c.text === f.choice), life }));
}

const jobs = Math.max(1, +(process.env.JOBS ?? Math.min(4, os.availableParallelism()))), out = new Map(), queue = todo.map((x, i) => [i, x]); let done = 0, part = process.env.PART?.split("/").map(Number);
const mine = part ? queue.filter(([i]) => i % part[1] === part[0] - 1) : queue;
await Promise.all(Array.from({ length: jobs }, async () => {
  const b = await chromium.launch({ channel: process.env.CHANNEL ?? "chrome", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 160, height: 90 } });
  await p.route(/fonts\./, (r) => r.abort()); await p.addInitScript(() => { let w; Object.defineProperty(window, "WhichWay", { get: () => w, set: (v) => { w = v; Object.defineProperty(w, "hold", { value: true }); } }); });
  await p.goto(`http://localhost:${server.address().port}/watch/which-way/`); await p.waitForFunction(() => window.WhichWay?.stage, null, { timeout: 60000 }); await p.evaluate(async (T) => { window.TIMES = !!T; window.LAST = (await import("/watch/js/which-way/stage.js")).last; }, process.env.TIMES);
  for (let x; (x = mine.shift()); ) { for (const l of await p.evaluate(look, x[1]).catch((e) => [{ key: `${x[1].at}: ${String(e.message).slice(0, 200)}`, n: 1e6, t: 0, at: [], choice: -1, life: x[1] }])) if (!(out.get(l.key)?.n >= l.n)) out.set(l.key, l); done++; }
  await b.close();
}));
server.close(); const list = [...out.values()].sort((a, b) => a.key.localeCompare(b.key));
for (const l of list) console.log(`${l.key} · ${l.n} · ${l.t}s${l.choice >= 0 ? ` (answer ${l.choice + 1})` : ""} · ${l.at.join(", ")}`);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify(list));                      // for pictures: scene, life, time and place of each
console.log(list.length ? `\n${list.length} to look at, in ${done} scenes.` : `\nNothing goes through anything, in ${done} scenes.`); process.exit(list.length ? 1 : 0);
