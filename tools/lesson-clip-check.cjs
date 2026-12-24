// Does anything go through anything? (his notes, Dec 21, 2026: arms through a tomb, a staff and a candle through a face)
// For every visible person at every cue, on several moments of the idle, voxel by voxel:
//   held     a held thing (`holds:`) inside anyone's head or body
//   staff    something in a figure's own hand (staff, harp) inside his own head as it turns
//   scenery  a figure's voxels inside a box of the scene (a tomb's wall, a table)
// Run with a Studio open: node tools/lesson-clip-check.cjs believe-3d/09-jesus-is-risen [port]   (PLAYWRIGHT=path if needed)
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), p = await b.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto(`http://localhost:${process.argv[3] || 5278}/three?id=${process.argv[2]}`);
  await p.waitForFunction(() => window.LessonPlayer?.timeline?.cues?.length, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  console.log(await p.evaluate(() => {
    const P = LessonPlayer; P.pause();
    const st = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas });
    const times = [...new Set(P.timeline.cues.flatMap((c) => [...(JSON.stringify(c).includes("holds") ? [0, 0.1, 0.2, 0.3, 0.4, 0.6, 0.7, 0.8, 0.9].map((d) => c.t + d) : []), c.t + 0.25, c.t + 0.5, c.t + 1.3, c.t + 2.6]).map((t) => +t.toFixed(1)))].sort((a, b) => a - b);
    const bad = {}, M = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Vector3();
    const shown = (o, root) => { for (let x = o; x; x = x.parent) { if (!x.visible) return false; if (x === root) return true; } return false; };
    // the voxels of a thing: middle, inverse matrix (to test a point in it), half size
    const voxels = (g, root, keep = () => true) => {
      const out = [];
      g.traverse((o) => {
        if (!o.isInstancedMesh || o.userData.ignoreBounds || !shown(o, root) || !keep(o)) return;
        o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, h = (bb.max.x - bb.min.x) / 2; if (h <= 0) return;
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const m = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, M); v.set(0, 0, 0).applyMatrix4(m); out.push({ x: v.x, y: v.y, z: v.z, inv: m.invert(), h }); }
      });
      return out;
    };
    const inside = (a, b, k) => { if (Math.abs(a.y - b.y) > 0.3 || Math.abs(a.x - b.x) > 0.3 || Math.abs(a.z - b.z) > 0.3) return false; q.set(a.x, a.y, a.z).applyMatrix4(b.inv); const d = Math.max(Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)); if (d < b.h * k) deep = Math.max(deep, 1 - d / b.h / 2); return d < b.h * k; };
    let deep = 0; const boxesOf = new Map();
    const boxes = (scene) => {
      if (boxesOf.has(scene)) return boxesOf.get(scene);
      const people = new Set(Object.values(st.cast).map((a) => a.group)), out = [];
      scene.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.geometry.type !== "BoxGeometry" || o.material.transparent) return; for (let x = o; x; x = x.parent) if (people.has(x) || x.userData.box) return; const g = o.geometry.parameters; out.push({ o, inv: o.matrixWorld.clone().invert(), s: [g.width / 2, g.height / 2, g.depth / 2], ground: o.getWorldPosition(v).y + g.height / 2 < 0.12 }); });
      boxesOf.set(scene, out); return out;
    };
    // the scene's own voxels (rocks, hedges, a manger, animals), above the ankles, in a grid: `rocks` below
    const gridOf = new Map(), key = (x, y, z) => Math.floor(x / 0.3) + "," + Math.floor(y / 0.3) + "," + Math.floor(z / 0.3);
    const grid = (scene) => {
      if (gridOf.has(scene)) return gridOf.get(scene);
      const people = new Set(Object.values(st.cast).map((a) => a.group)), g = new Map();
      scene.traverse((o) => {
        if (!o.isInstancedMesh || !o.visible || o.material.transparent || o.count > 60000) return; for (let x = o; x; x = x.parent) if (!x.visible || people.has(x) || x.userData.box) return;
        o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox, h = (bb.max.x - bb.min.x) / 2; if (h <= 0) return; let name = ""; for (let x = o; x && !name; x = x.parent) name = x.name || "";
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const m = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, M); v.set(0, 0, 0).applyMatrix4(m); if (v.y < 0.12 || v.y > 1.6 || Math.abs(v.x) > 5 || Math.abs(v.z) > 5) continue; const k = key(v.x, v.y, v.z); (g.get(k) || g.set(k, []).get(k)).push([v.x, v.y, v.z, h * m.getMaxScaleOnAxis(), name]); }
      });
      gridOf.set(scene, g); return g;
    };
    // raised ground (a hillside, a bank, a step) made as one mesh: the tops of it, in a grid of 0.1, so feet that walk into it are found
    const topsOf = new Map();
    const tops = (scene) => {
      if (topsOf.has(scene)) return topsOf.get(scene);
      const people = new Set(Object.values(st.cast).map((a) => a.group)), g = new Map(), P3 = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
      scene.traverse((o) => {
        if (!o.isMesh || o.isInstancedMesh || !o.visible || o.material.transparent || !o.geometry.attributes.position) return; for (let x = o; x; x = x.parent) if (!x.visible || people.has(x) || x.userData.box) return;
        const pos = o.geometry.attributes.position, ix = o.geometry.index, m = ix ? ix.count : pos.count;
        for (let i = 0; i + 2 < m; i += 3) {
          for (let k = 0; k < 3; k++) P3[k].fromBufferAttribute(pos, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
          const [a, b, c] = P3, y = a.y; if (y < 0.12 || y > 1.2 || Math.abs(b.y - y) > 0.01 || Math.abs(c.y - y) > 0.01) continue;
          const up = (b.z - a.z) * (c.x - a.x) - (b.x - a.x) * (c.z - a.z), area = Math.abs(up); if (up <= 0 || area < 1e-6) continue;
          const x0 = Math.max(-6, Math.min(a.x, b.x, c.x)), x1 = Math.min(6, Math.max(a.x, b.x, c.x)), z0 = Math.max(-8, Math.min(a.z, b.z, c.z)), z1 = Math.min(6, Math.max(a.z, b.z, c.z));
          for (let X = Math.floor(x0 * 10); X <= Math.floor(x1 * 10); X++) for (let Z = Math.floor(z0 * 10); Z <= Math.floor(z1 * 10); Z++) {
            const px = (X + 0.5) / 10, pz = (Z + 0.5) / 10, s1 = (b.x - a.x) * (pz - a.z) - (b.z - a.z) * (px - a.x), s2 = (c.x - b.x) * (pz - b.z) - (c.z - b.z) * (px - b.x), s3 = (a.x - c.x) * (pz - c.z) - (a.z - c.z) * (px - c.x);
            if (!((s1 >= 0 && s2 >= 0 && s3 >= 0) || (s1 <= 0 && s2 <= 0 && s3 <= 0))) continue; const k = X + "," + Z; (g.get(k) || g.set(k, []).get(k)).push(y);
          }
        }
      });
      topsOf.set(scene, g); return g;
    };
    let n = 0;
    const note = (k, t, c) => { const s = P.timeline.sections.find((x) => t >= x.t0 && t < x.t1); const e = (bad[k] ??= { c: 0, at: new Set() }); e.c = Math.max(e.c, c); e.at.add((s?.id ?? "?") + "@" + Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0")); };
    for (const t of times) for (const idle of [t, t + 4.7]) {
      st.update(t, idle); st.scene.updateMatrixWorld(true);
      const who = Object.entries(st.cast).filter(([, a]) => shown(a.group, st.scene)).map(([k, a]) => {
        const all = voxels(a.group, st.scene), heads = new Set(); a.group.traverse((o) => { const pv = o.userData.headPivot; if (pv) pv.traverse((x) => heads.add(x)); });
        const head = voxels(a.group, st.scene, (o) => heads.has(o)), body = voxels(a.group, st.scene, (o) => !heads.has(o));
        return { k, all, head, body, neck: head.length ? Math.min(...head.map((c) => c.y)) : 9 };
      }); n += who.length;
      const things = []; st.scene.traverse((o) => { if (o.userData.box && o.position.y > -1) things.push(o); });
      for (const h of things) {
        const hv = voxels(h, st.scene);
        for (const w of who) { const c = hv.filter((a) => w.all.some((b) => inside(a, b, 0.96))).length; if (c > 0) note(`held thing in ${w.k}`, t, c); }
      }
      for (const w of who) {
        // his own staff: voxels that aren't his head but stand at the height of his face, beside it
        deep = 0; const up = w.body.filter((c) => c.y > w.neck + 0.2), c = up.filter((a) => w.head.some((b) => inside(a, b, 1.85))).length;
        if (c > 0) note(`staff or raised hand of ${w.k} in his head (${Math.round(deep * 100)}% of a voxel deep)`, t, c);
        let k = 0, hit = ""; for (const a of w.all) for (const b of boxes(st.scene)) { if (b.ground || !b.o.visible) continue; q.set(a.x, a.y, a.z).applyMatrix4(b.inv); if (Math.abs(q.x) < b.s[0] + 0.06 && Math.abs(q.y) < b.s[1] + 0.06 && Math.abs(q.z) < b.s[2] + 0.06) { k++; const p = b.o.getWorldPosition(v); hit = [p.x, p.y, p.z].map((n) => n.toFixed(1)) + " size " + b.s.map((n) => (n * 2).toFixed(2)); break; } }
        if (k) note(`${w.k} in the scenery (${hit})`, t, k);
        // feet in the ground: his lowest voxels with raised ground above them
        const T = tops(st.scene), low = Math.min(...w.all.map((c) => c.y)); let sunk = 0, by = 0;
        for (const c of w.all) if (c.y < low + 0.05) { const h = Math.max(0, ...(T.get(Math.floor(c.x * 10) + "," + Math.floor(c.z * 10)) || []).filter((y) => y - c.y < 0.9)) - c.y; if (h > 0.1) { sunk++; by = Math.max(by, h); } }
        if (sunk) note(`feet of ${w.k} in raised ground`, t, sunk);
        // rocks: his voxels (about 0.15) with a scenery voxel well inside them
        const g = grid(st.scene); let r = 0, where = "";
        for (const c of w.all) { if (c.y < 0.12) continue; const X = Math.floor(c.x / 0.3), Y = Math.floor(c.y / 0.3), Z = Math.floor(c.z / 0.3); let f = 0;
          for (let i = -1; i < 2 && !f; i++) for (let j = -1; j < 2 && !f; j++) for (let l = -1; l < 2 && !f; l++) for (const q of g.get((X + i) + "," + (Y + j) + "," + (Z + l)) || []) if (Math.abs(q[0] - c.x) < 0.06 && Math.abs(q[1] - c.y) < 0.06 && Math.abs(q[2] - c.z) < 0.06) { f = 1; where = q[4] + " " + [q[0], q[1], q[2]].map((e) => e.toFixed(1)); break; }
          r += f; }
        if (r) note(`${w.k} in voxels of the scene (near ${where})`, t, r);
      }
    }
    return `${n} people looked at\n` + (Object.entries(bad).map(([k, e]) => `  ${k}: ${e.c} voxels, ${[...e.at].slice(0, 6).join(" ")}`).join("\n") || "  nothing goes through anything");
  }));
  await b.close(); process.exit(0);
})();
