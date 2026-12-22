// Finds places that will flicker: two different-colored faces lying in the same plane, so the screen can't decide
// which one is in front (his note, Dec 22: the ivy on a column's foot behind the sunflowers).
// Run with a Studio open: PLAYWRIGHT=<path> STUDIO=http://localhost:5278 node tools/lesson-flicker-check.cjs <lesson id>…
const { chromium } = require(process.env.PLAYWRIGHT || "playwright");
(async () => {
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
  await Promise.all(process.argv.slice(2).map(async (id) => {
    const p = await b.newPage(); await p.goto(`${process.env.STUDIO || "http://localhost:5278"}/three?id=${id}`); await p.waitForFunction(() => window.LessonPlayer?.timeline); 
    console.log(id + "\n" + await p.evaluate(() => {
      const P = LessonPlayer; P.pause(); const st = LessonCore.buildStage(THREE, P.lesson, { images: P.images, makeCanvas: P.newCanvas }), out = [], tops = new Map(); st.update(0.1, 0.1);
      const people = new Set(Object.values(st.cast).map((a) => a.group));
      const add = (o) => { let q = o; while (q.parent) { if (people.has(q)) return; q = q.parent; } o.updateWorldMatrix(true, false); (tops.get(q) || tops.set(q, []).get(q)).push(o); };
      const seen = new Set(); const walk = (sc) => { if (!sc || seen.has(sc)) return; seen.add(sc); sc.traverse((o) => o.isMesh && add(o)); };
      walk(st.scene); for (const a of Object.values(st.cast)) { let q = a.group; while (q.parent) q = q.parent; walk(q); }
      let n = 0;
      for (const [root, meshes] of tops) {
        const first = out.length;
        const planes = new Map(), M = new THREE.Matrix4(), I = new THREE.Matrix4(), v = [0, 1, 2, 3].map(() => new THREE.Vector3()), C = new THREE.Color();
        const face = (pts, col, mi) => { const E = [0, 1, 2].map((k) => pts[1].getComponent(k) - pts[0].getComponent(k)); if (E.filter((x) => Math.abs(x) > 1e-3).length > 1) return;   /* a turned thing: not in line with anything */ for (let ax = 0; ax < 3; ax++) { const e = pts.map((q) => q.getComponent(ax)); if (Math.max(...e) - Math.min(...e) > 1e-4) continue; const [u, w] = [0, 1, 2].filter((k) => k !== ax), U = pts.map((q) => q.getComponent(u)), W = pts.map((q) => q.getComponent(w)), nrm = new THREE.Vector3().subVectors(pts[1], pts[0]).cross(new THREE.Vector3().subVectors(pts[2], pts[0])).getComponent(ax) > 0;
          if (ax === 1 && !nrm) return;                                                           // undersides are never seen
          const key = ax + (nrm ? "+" : "-") + Math.round(e[0] * 1000); (planes.get(key) || planes.set(key, []).get(key)).push([Math.min(...U), Math.max(...U), Math.min(...W), Math.max(...W), col, mi, ax, e[0]]); n++; return; } };
        meshes.forEach((o, mi) => {
          if (o.material.transparent || o.material.polygonOffset || o.isSkinnedMesh) return; const g = o.geometry, pos = g.attributes.position, ix = g.index; if (!ix || (o.count ?? 1) * ix.count > 400000) return;
          const cAttr = g.attributes.color;
          for (let k = 0; k < (o.count ?? 1); k++) { M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); if (o.instanceColor) o.getColorAt(k, C); } else C.copy(o.material.color || C.set("#fff"));
            for (let f = 0; f + 5 < ix.count; f += 6) { const q = [0, 1, 2, 5].map((d) => ix.getX(f + d)); q.forEach((a, d) => v[d].fromBufferAttribute(pos, a).applyMatrix4(M)); face(v, cAttr ? [0, 1, 2].map((d) => Math.round(cAttr.array[q[0] * cAttr.itemSize + d] * 40)).join() : C.toArray().map((x) => Math.round(x * 40)).join(), mi); } }
        });
        const bad = new Map();
        for (const L of planes.values()) { L.sort((a, b2) => a[0] - b2[0]); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length && L[j][0] < L[i][1] - 0.004; j++) { const a = L[i], c = L[j]; if (a[4] === c[4] || a[5] === c[5]) continue; const du = Math.min(a[1], c[1]) - Math.max(a[0], c[0]), dw = Math.min(a[3], c[3]) - Math.max(a[2], c[2]); if (du < 0.004 || dw < 0.004) continue;
          const at = [Math.max(a[0], c[0]), Math.max(a[2], c[2])]; at.splice(a[6], 0, a[7]); const k = [a[5], c[5], "xyz"[a[6]], a[7].toFixed(2), ...at.map((x) => Math.round(x))].join(); const e = bad.get(k) || bad.set(k, { area: 0, at }).get(k); e.area += du * dw; } }
        for (const [k, e] of [...bad].sort((a, b2) => b2[1].area - a[1].area).slice(0, 25)) out.push(`  ${(e.area * 1e4).toFixed(0)} cm² at ${e.at.map((x) => x.toFixed(2)).join(", ")}  (pieces ${k.split(",").slice(0, 2).join(" and ")}, facing ${k.split(",")[2]})`);
        if (out.length > first) out.splice(first, 0, `  in the scene with ${Object.entries(st.cast).filter(([, a]) => { let q = a.group; while (q.parent) q = q.parent; return q === root; }).map(([k]) => k).join(", ") || "nobody"}:`);
      }
      return `${n} faces looked at\n` + (out.join("\n") || "  nothing flickers");
    }));
  }));
  await b.close();
})();
