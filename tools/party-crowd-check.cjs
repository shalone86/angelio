// Does anybody at a party go through anybody else, or through a table, a fountain, a post? (his note, Dec 23, 2026: the ribbon line)
// Everybody dances and walks here, so lesson-clip-check's few moments and boxes are not enough: this looks every half second of the whole song, voxel by voxel.
//   node tools/party-crowd-check.cjs believe-3d/party 5191 [step in seconds] [level 1-3]   (a Studio open; PLAYWRIGHT=path if needed)
// A line: who, whom, how many cells of 5 cm are inside both at the worst moment, and when. Under 20 or so is a touch (two hands in a dance).
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] }), p = await b.newPage();
  p.on("pageerror", (e) => console.log("ERR", e.message));
  await p.goto(`http://localhost:${process.argv[3] || 5278}/three?id=${process.argv[2]}${process.argv[5] ? `&party=${process.argv[5]}` : ""}`);
  await p.waitForFunction(() => window.LessonPlayer?.timeline?.cues?.length, null, { timeout: 30000 }); await p.waitForTimeout(1500);
  const out = await p.evaluate(async (STEP) => {
    const P = LessonPlayer; P.pause(); const st = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas, party: P.party });
    const L = P.timeline.loop, T = L.beats * 60 / L.bpm, M = new THREE.Matrix4(), v = new THREE.Vector3(), q = new THREE.Vector3(), A = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], bad = new Map();
    const shown = (o) => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
    st.update(L.t0 + 0.1, 0.1); st.scene.updateMatrixWorld(true);
    // the scene: every surface that stands still, as cells of 5 cm (a cell knows whose it is)
    const C = 0.05, cells = new Map(), people = new Set(Object.values(st.cast).map((a) => a.group)), key = (x, y, z) => (Math.floor(x / C) + 512) * 1048576 + (Math.floor(y / C) + 8) * 1024 + Math.floor(z / C) + 512;
    const name = (o) => { for (let x = o; x; x = x.parent) if (x.name) return x.name; return "the scene"; };
    st.scene.traverse((o) => {
      if (!o.isMesh || !shown(o) || o.material.transparent || o.material.isShaderMaterial || !o.geometry.attributes.position) return; for (let x = o; x; x = x.parent) if (people.has(x) || (x.userData.ignoreBounds && !x.userData.solid)) return;
      const pos = o.geometry.attributes.position, ix = o.geometry.index, m = ix ? ix.count : pos.count, n = name(o);
      for (let c = 0; c < (o.isInstancedMesh ? Math.min(o.count, 4000) : 1); c++) { const W = o.isInstancedMesh ? (o.getMatrixAt(c, M), new THREE.Matrix4().multiplyMatrices(o.matrixWorld, M)) : o.matrixWorld;
        for (let i = 0; i + 2 < m; i += 3) { for (let k = 0; k < 3; k++) A[k].fromBufferAttribute(pos, ix ? ix.getX(i + k) : i + k).applyMatrix4(W);
          const lo = [0, 1, 2].map((d) => Math.min(...A.map((a) => a.getComponent(d)))), hi = [0, 1, 2].map((d) => Math.max(...A.map((a) => a.getComponent(d)))); if (hi[1] < 0.14 || lo[1] > 1.7 || lo[0] > 8 || hi[0] < -8 || hi[2] < -2 || lo[2] > 8 || hi[0] - lo[0] > 12) continue;
          const nu = Math.ceil(A[0].distanceTo(A[1]) / 0.04), nw = Math.ceil(A[0].distanceTo(A[2]) / 0.04); for (let u = 0; u <= nu; u++) for (let w = 0; w <= nw; w++) { const a = nu ? u / nu : 0, e = nw ? w / nw : 0; if (a + e > 1.001) continue; v.copy(A[0]).multiplyScalar(1 - a - e).addScaledVector(A[1], a).addScaledVector(A[2], e); if (v.y > 0.14 && v.y < 1.7) cells.set(key(v.x, v.y, v.z), n + ` near ${v.x.toFixed(1)},${v.z.toFixed(1)}`); } } }
    });
    const note = (k, t, n, what) => { const e = bad.get(k) || bad.set(k, { n: 0, at: [], what }).get(k); if (n > e.n) { e.n = n; e.what = what; } e.at.push(t); };
    // a person as a solid: points 4 cm apart inside each of his blocks and inside his head, none nearer than 2 cm to the outside (so a touch is no hit)
    const D = 0.04, fill = new Map(), W3 = new THREE.Vector3();
    const inner = (o, sc) => {   // the inside of one merged piece (a head), in its own coordinates: mark its surface, let the outside flow in, keep the rest
      const k = o.geometry.uuid + sc.toFixed(4); if (fill.has(k)) return fill.get(k); const u = D / sc / 2, g = o.geometry, pos = g.attributes.position, ix = g.index, m = ix ? ix.count : pos.count; g.computeBoundingBox(); const bb = g.boundingBox, N = ["x", "y", "z"].map((d) => Math.ceil((bb.max[d] - bb.min[d]) / u) + 5), at = (x, y, z) => x + N[0] * (y + N[1] * z), G = new Uint8Array(N[0] * N[1] * N[2]);
      for (let i = 0; i + 2 < m; i += 3) { for (let j = 0; j < 3; j++) A[j].fromBufferAttribute(pos, ix ? ix.getX(i + j) : i + j); const nu = Math.ceil(A[0].distanceTo(A[1]) / u * 1.5), nw = Math.ceil(A[0].distanceTo(A[2]) / u * 1.5); for (let a = 0; a <= nu; a++) for (let e = 0; e <= nw; e++) { const f = nu ? a / nu : 0, h = nw ? e / nw : 0; if (f + h > 1.001) continue; v.copy(A[0]).multiplyScalar(1 - f - h).addScaledVector(A[1], f).addScaledVector(A[2], h); G[at(Math.floor((v.x - bb.min.x) / u) + 2, Math.floor((v.y - bb.min.y) / u) + 2, Math.floor((v.z - bb.min.z) / u) + 2)] = 1; } }
      const S = [[0, 0, 0]]; G[0] = 2; while (S.length) { const [x, y, z] = S.pop(); for (const [a, e, f] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + a, Y = y + e, Z = z + f; if (X < 0 || Y < 0 || Z < 0 || X >= N[0] || Y >= N[1] || Z >= N[2]) continue; const i = at(X, Y, Z); if (!G[i]) { G[i] = 2; S.push([X, Y, Z]); } } }
      const pts = []; for (let x = 0; x < N[0]; x += 2) for (let y = 0; y < N[1]; y += 2) for (let z = 0; z < N[2]; z += 2) if (!G[at(x, y, z)]) pts.push([bb.min.x + (x - 1.5) * u, bb.min.y + (y - 1.5) * u, bb.min.z + (z - 1.5) * u]); fill.set(k, pts); return pts; };
    const solid = (a) => { const cs = new Map(), bx = new THREE.Box3(), put = (w) => { cs.set(key(w.x, w.y, w.z), [w.x, w.y, w.z]); bx.expandByPoint(w); };
      a.group.traverse((o) => { if (!o.isMesh || !shown(o) || o.geometry.type === "PlaneGeometry" || o.material.transparent) return; for (let y = o; y && y !== a.group; y = y.parent) if (y === a.inst || y.userData.ignoreBounds) return;
        if (!o.isInstancedMesh) { for (const w of inner(o, o.matrixWorld.getMaxScaleOnAxis())) put(W3.set(...w).applyMatrix4(o.matrixWorld)); return; }
        o.geometry.computeBoundingBox(); const h = o.geometry.boundingBox.max; if (h.x <= 0) return;
        for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); const m = new THREE.Matrix4().multiplyMatrices(o.matrixWorld, M), e = m.elements, s = [0, 4, 8].map((c) => Math.hypot(e[c], e[c + 1], e[c + 2])), r = [h.x * s[0] - 0.02, h.y * s[1] - 0.02, h.z * s[2] - 0.02]; if (Math.min(...r) <= 0) continue; const n = r.map((d) => Math.ceil(d / D * 2));
          for (let x = 0; x <= n[0]; x++) for (let y = 0; y <= n[1]; y++) for (let z = 0; z <= n[2]; z++) put(W3.set((x / n[0] * 2 - 1) * r[0] / s[0], (y / n[1] * 2 - 1) * r[1] / s[1], (z / n[2] * 2 - 1) * r[2] / s[2]).applyMatrix4(m)); } });
      return { cs, bx }; };
    const sizes = {};
    for (let x = 0; x < T; x += STEP) {
      st.update(L.t0 + x, x); st.scene.updateMatrixWorld(true);
      const who = Object.entries(st.cast).filter(([, a]) => shown(a.group)).map(([k, a]) => { const s = solid(a); sizes[k] = s.cs.size; return { k, ...s }; });
      for (let i = 0; i < who.length; i++) {
        const a = who[i], hit = {}; let n = 0; for (const [c, w] of a.cs) if (w[1] > 0.16 && cells.has(c)) { n++; const h = cells.get(c); hit[h] = (hit[h] || 0) + 1; } if (n > 5) note(`${a.k} in the scene`, x, n, Object.entries(hit).sort((e, f) => f[1] - e[1])[0][0]);
        for (let j = i + 1; j < who.length; j++) { const e = who[j]; if (!a.bx.intersectsBox(e.bx)) continue; let c = 0; for (const k of a.cs.keys()) if (e.cs.has(k)) c++; if (c > 5) note(`${a.k} and ${e.k}`, x, c, ""); }
      }
      if (Math.round(x / STEP) % 20 === 0) await new Promise((r) => setTimeout(r));
    }
    const span = (at) => { const r = []; for (const t of at) { const l = r[r.length - 1]; if (l && t - l[1] <= STEP * 1.5) l[1] = t; else r.push([t, t]); } return r.map(([a, b]) => { const B = (t) => Math.round(t * L.bpm / 60); return a === b ? `${B(a)}` : `${B(a)}-${B(b)}`; }).join(" "); };
    return [`${P.lesson.title}: ${Object.keys(st.cast).length} people, ${(T / STEP) | 0} moments, a person is about ${Object.values(sizes)[0]} cells of 5 cm`, ...[...bad].sort((a, b) => b[1].n - a[1].n).map(([k, e]) => `  ${String(e.n).padStart(4)}  ${k}${e.what ? ` (${e.what})` : ""}: beats ${span(e.at)}`)].join("\n");
  }, +(process.argv[4] || 0.5));
  console.log(out); await b.close();
})();
