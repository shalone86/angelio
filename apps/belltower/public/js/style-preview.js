// The live close-ups in the pickers: "Your tower" shows the whole tower dressed in a look (it rocks gently so you see it is 3D) and
// "Your bells" shows three bells swinging. Both draw into the canvas they are given with three.js and return a stop function (a
// no-op when WebGL isn't there: the item's `img` tile is still shown). They are the same meshes the game builds (belfry.js's
// meshGrid), at a picker's size: nothing here is used while you play.
import * as B from "./belfry.js";
import { styledTake, dressScene, towerStyleById } from "./tower-styles.js";
import { bellGridFor } from "./bell-styles.js";
import { COLORS } from "./notes.js";

const geoOf = (THREE, m) => {
  const gg = new THREE.BufferGeometry();
  gg.setAttribute("position", new THREE.BufferAttribute(m.pos, 3));
  gg.setAttribute("color", new THREE.BufferAttribute(m.col, 3));
  return gg;
};
function start(canvas, build, selfRender = false) {
  const THREE = typeof window !== "undefined" ? window.THREE : null;
  if (!THREE || !canvas) return () => {};
  let R;
  try { R = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); } catch { return () => {}; }
  const w = Math.max(60, canvas.clientWidth || canvas.parentElement?.clientWidth || 200), h = Math.max(60, canvas.clientHeight || canvas.parentElement?.clientHeight || 240);
  R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); R.setSize(w, h, false); R.setClearColor(0x000000, 0);
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000), mat = new THREE.MeshBasicMaterial({ vertexColors: true });
  const geos = [], mesh = (m, scale = 1) => { const gg = geoOf(THREE, m); geos.push(gg); const o = new THREE.Mesh(gg, mat); o.scale.setScalar(scale); return o; };
  const tick = build({ THREE, scene, cam, mesh, w, h, canvas });
  const still = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  let raf = 0, stopped = false;
  const frame = (ms) => {
    if (stopped) return;
    if (!canvas.isConnected) { stop(); return; }
    tick(ms / 1000, R);
    if (!selfRender) R.render(scene, cam);
    if (!still) raf = requestAnimationFrame(frame);
  };
  const stop = () => { if (stopped) return; stopped = true; cancelAnimationFrame(raf); for (const gg of geos) gg.dispose(); mat.dispose(); R.dispose(); R.forceContextLoss?.(); };
  raf = requestAnimationFrame(frame);
  return stop;
}

/** The look on a tower (the item's `preview` tower, or the Stone spire), as a picture that rocks a little. Returns a stop function. */
export function previewTower(canvas, item) {
  return start(canvas, ({ THREE, scene, cam, mesh, w, h }) => {
    const st = towerStyleById(item?.id), base = B.TOWERS[st.preview ?? (st.id === "starry" ? "night" : "spire")] ?? B.TOWERS.spire;
    const take = styledTake(base, st.id);
    canvas.style.background = take.sky;
    const L = B.layout(take, 390, 760), S = B.buildScene(L, 3, { season: null });
    dressScene(S, L, st.id);
    const g = new THREE.Group();
    g.add(mesh(B.meshGrid(S.g, S.lights)));
    // a few windows lit, as when families have come
    const lm = B.meshGrid(S.lights, S.g), nv = lm.col.length / 3, litC = B.hexN(take.lit), unC = B.hexN(take.unlit);
    for (let i = 0; i < nv; i++) {
      const r = lm.col[i * 3], grp = r > 0 ? Math.round((lm.col[i * 3 + 2] / r) * 255) - 1 : 0, v = grp < 9 ? litC : unC;
      lm.col[i * 3] = (((v >> 16) & 255) / 255) * r; lm.col[i * 3 + 1] = (((v >> 8) & 255) / 255) * r; lm.col[i * 3 + 2] = ((v & 255) / 255) * r;
    }
    g.add(mesh(lm));
    for (const b of S.bells) {
      const band = B.hexN(COLORS[b.i % COLORS.length]), m = mesh(B.meshGrid(bellGridFor(item?.bellStyle ?? "bronze", b.w, band), null, 0.5));
      m.position.set(b.x, b.y, b.z); g.add(m);
    }
    scene.add(g);
    // two slices of the same tower in one picture, the long window between them left out: the roof, the sky and the belfry on top, the ledge, the door and the town below
    const top = Math.round(h * 0.62), Ww = (L.right - L.left) * 1.04, mid = (L.left + L.right) / 2, k = Ww / w;
    cam.position.set(L.sinY * L.cosP * 600, L.sinP * 600, L.cosY * L.cosP * 600); cam.lookAt(0, 0, 0);
    const slice = (viewY, vh, cyTop) => { Object.assign(cam, { left: mid - Ww / 2, right: mid + Ww / 2, top: cyTop, bottom: cyTop - vh * k }); cam.updateProjectionMatrix(); };
    return (t, R) => {
      g.rotation.y = Math.sin(t * 0.8) * 0.2;
      R.setScissorTest(true);
      R.setViewport(0, h - top, w, top); R.setScissor(0, h - top, w, top); slice(0, top, L.top - 0.5);
      R.render(scene, cam);
      R.setViewport(0, 0, w, h - top); R.setScissor(0, 0, w, h - top); slice(0, h - top, L.bottom + (h - top) * k);
      R.render(scene, cam);
    };
  }, true);
}

/** Three bells in a look, swinging (the note colors in their bands, as in play). Returns a stop function. */
export function previewBells(canvas, item) {
  return start(canvas, ({ THREE, scene, cam, mesh, w, h }) => {
    const st = item?.id ?? "bronze";
    canvas.style.background = "linear-gradient(#cfe5f2,#f6f1e4)";
    const beam = new THREE.Mesh(new THREE.BoxGeometry(46, 1.6, 3), new THREE.MeshBasicMaterial({ color: "#6b4a2b" })); beam.position.set(0, 3.6, 0); scene.add(beam);
    const pivots = [], g = new THREE.Group();
    [[-10.5, 8.5, 0], [0, 10, 2], [10.5, 8.5, 4]].forEach(([x, bw, k]) => {
      const p = new THREE.Group(); p.position.set(x, 1.9, 0);
      p.add(mesh(B.meshGrid(bellGridFor(st, bw, B.hexN(COLORS[k % COLORS.length])), null, 0.5)));
      g.add(p); pivots.push(p);
    });
    scene.add(g);
    const aspect = w / h, Hh = Math.max(16, 31 / aspect), Ww = Hh * aspect, cy = -1.6;
    Object.assign(cam, { left: -Ww / 2, right: Ww / 2, top: cy + Hh / 2, bottom: cy - Hh / 2 });
    cam.position.set(0, 140, 560); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    return (t) => { pivots.forEach((p, i) => { p.rotation.z = Math.sin(t * 2.2 + i * 1.3) * 0.2; }); g.rotation.y = Math.sin(t * 0.7) * 0.55; };
  });
}
