// The pieces a table's decor is built from (decor.js, decor-props.js, decor-tables.js). Same toolbox idea as Kitchen's decor-kit.js,
// for a flat screen: the play screen is a grid of cards with free margins, so the decor is a small ORTHOGRAPHIC three.js scene in
// screen pixels (x right, y up from the bottom edge) where each prop is a little voxel model tilted to show its top and side.
// Nothing here is a light: faces are shaded in the vertex colors (top bright, sides darker), glowing bits are flat unlit blocks.
// Still blocks of a piece merge into one mesh; the few moving things (flame, swing, drift) are small real meshes on one `anims` list.

export function seeded(str) {
  let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  let s = ((h >>> 0) % 2147483646) + 1;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

// the six faces of a box: normal, four corners (counter-clockwise from outside), and how bright that face is (no lights needed)
const SHADE = { "1,0,0": 0.74, "-1,0,0": 0.62, "0,1,0": 1.08, "0,-1,0": 0.5, "0,0,1": 0.9, "0,0,-1": 0.6 };
const FACES = (() => {
  const out = [];
  for (const [n, u] of [[[1, 0, 0], [0, 1, 0]], [[-1, 0, 0], [0, 1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0]], [[0, 0, -1], [0, 1, 0]]]) {
    const f = [-n[0], -n[1], -n[2]], r = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [0, 1, 2].map((k) => n[k] * 0.5 + r[k] * a * 0.5 + u[k] * b * 0.5));
    out.push({ c, shade: SHADE[n.join(",")] });
  }
  return out;
})();

function makeBatch(THREE, shaded) {
  const parts = []; let cur = null; const col = new THREE.Color();
  return {
    add(w, h, d, x, y, z, hex) {
      if (!cur || cur.n > 2600) { cur = { pos: [], rgb: [], idx: [], n: 0 }; parts.push(cur); }
      col.set(hex);
      for (const { c, shade } of FACES) {
        const o = cur.pos.length / 3, m = shaded ? shade : 1;
        for (const p of c) { cur.pos.push(p[0] * w + x, p[1] * h + y + h / 2, p[2] * d + z); cur.rgb.push(Math.min(1, col.r * m), Math.min(1, col.g * m), Math.min(1, col.b * m)); }
        cur.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
      cur.n++;
    },
    build(material, parent) {
      for (const p of parts) {
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p.pos), 3));
        g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(p.rgb), 3));
        g.setIndex(new THREE.BufferAttribute(new Uint16Array(p.idx), 1));
        const m = new THREE.Mesh(g, material); m.frustumCulled = false; parent.add(m);
      }
    },
    boxes: () => parts.reduce((s, p) => s + p.n, 0),
  };
}

/**
 * A toolbox for one table's decor. `regions` are the free rectangles of the screen { L, R, T, B } in CSS px (y down), see decor.js.
 * `k.piece(spec, draw)` places a prop in a region (or returns null when it will not fit: that is how decor yields to big boards),
 * `k.drift(...)` adds drifting specks, `k.glow(...)` a soft pulsing patch of light. All of it stays inside the free regions.
 */
export function makeKit({ THREE, group, id, W, H, regions, cap = 1.35, track = false, phoneIds = null }) {
  const rnd = seeded(id), anims = [], box = new THREE.BoxGeometry(1, 1, 1);
  const mats = new Map(), geos = [], placed = [], placedIds = [], parts = [], seen = track ? [] : null;
  const basic = (hex, extra = {}) => { const k = hex + JSON.stringify(extra); if (!mats.has(k)) mats.set(k, new THREE.MeshBasicMaterial({ color: hex, ...extra })); return mats.get(k); };
  const R = (a, b) => a + rnd() * (b - a);

  /** A part: a group with its own merged still blocks (S shaded, L flat/glowing) and real movable ones (M, F). */
  function part(parent) {
    const g = new THREE.Group(); parent.add(g);
    const sB = makeBatch(THREE, true), lB = makeBatch(THREE, false); parts.push({ sB, lB, g });
    const note = (w, h, d, x, y, z) => seen && seen.push({ w, h, d, x, y, z, g });
    const o = {
      group: g,
      /** A shaded block (w, h, d), its bottom-center at x, y, z. */
      S: (w, h, d, x, y, z, hex) => { note(w, h, d, x, y, z); sB.add(w, h, d, x, y, z, hex); },
      /** A flat unlit block (flames, glass, stars). */
      L: (w, h, d, x, y, z, hex) => { note(w, h, d, x, y, z); lB.add(w, h, d, x, y, z, hex); },
      /** A real (movable) unlit block: scale it, move it, tilt it. */
      M: (w, h, d, x, y, z, hex, to = g) => { const m = new THREE.Mesh(box, basic(hex)); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); to.add(m); note(w, h, d, x, y, z); return m; },
      /** A real translucent block (a light beam, a glass pane): same as M with an opacity. */
      T: (w, h, d, x, y, z, hex, alpha = 0.3, to = g) => { const m = new THREE.Mesh(box, basic(hex, { transparent: true, opacity: alpha, depthWrite: false })); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); to.add(m); return m; },
      /** A pivot to hang moving things from: a part of its own. */
      G: (x = 0, y = 0, z = 0) => { const c = part(g); c.group.position.set(x, y, z); return c; },
      anim: (fn) => anims.push(fn),
      /** A candle flame that flickers. */
      flame(x, y, z, { hex = "#ffb02e", size = 1, core = "#fff0a0" } = {}) {
        const w = 5 * size, h0 = 9 * size, a = o.M(w, h0, w, x, y, z, hex), b = o.M(w * 0.5, h0 * 0.55, w * 0.5, x, y, z + 0.5, core), ph = rnd() * 9;
        anims.push((t) => { const f = 0.85 + 0.15 * Math.sin(t * 9 + ph) + 0.08 * Math.sin(t * 17 + ph * 3); a.scale.set(w * f, h0 * f * 1.1, w * f); b.scale.set(w * 0.5 * f, h0 * 0.55 * f * 1.1, w * 0.5 * f); });
      },
      /** Twinkling specks at fixed spots. */
      twinkle(pts, hex = "#fff6c8", size = 3) { pts.forEach(([x, y], i) => { const m = o.M(size, size, size, x, y, 0, hex), ph = i * 1.9 + rnd() * 3; anims.push((t) => m.scale.setScalar(size * (0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2 + ph))))); }); },
      /** Swing a group about its pivot (a hanging lamp, a bell, a rope). */
      swing(c, { amp = 0.12, speed = 1.2, ph = rnd() * 6, axis = "z" } = {}) { anims.push((t) => { c.group.rotation[axis] = Math.sin(t * speed + ph) * amp; }); },
    };
    return o;
  }

  /** Does the rectangle [x0, x1, y0, y1] (screen px) overlap a piece already placed? */
  const hits = (r) => placed.some((q) => r[0] < q[1] + 3 && r[1] > q[0] - 3 && r[2] < q[3] + 3 && r[3] > q[2] - 3);

  /** Build the still blocks of a part and of every part hung from it now (so it can be measured); finish() skips them. */
  const buildNow = (root) => { for (const q of parts) { if (q.done) continue; let g = q.g, inside = false; while (g) { if (g === root) { inside = true; break; } g = g.parent; } if (!inside) continue; q.sB.build(phoneMat(), q.g); q.lB.build(phoneMat(), q.g); q.done = true; } };
  let sMatShared = null; const phoneMat = () => (sMatShared ??= new THREE.MeshBasicMaterial({ vertexColors: true }));

  /**
   * An upright phone shows only a table's two chosen props (PHONE in decor-tables.js): the first in the left margin, the second in the right
   * (on a big board with no margins: one at each end of a band). The prop is drawn, measured as it really looks, then made as big as the
   * free space allows (never under or over a card, the HUD, the status strip or the bubble: the regions already leave those out).
   */
  function phonePiece(spec, draw) {
    const i = phoneIds.indexOf(spec.id); if (i < 0) return null;
    const side = i ? "R" : "L", at = regions[side] ? side : regions.T ? "T" : regions.B ? "B" : null; if (!at) return null;
    const Rg = regions[at], vert = at === side, rw = Rg.x1 - Rg.x0, rh = Rg.y1 - Rg.y0, pad = vert ? 3 : 4;
    const p = part(group); p.group.rotation.set(0.42, (vert ? (at === "R" ? -1 : 1) : 0) * 0.38, 0);
    draw(p, true); buildNow(p.group); p.group.updateMatrixWorld(true);
    const bb = new THREE.Box3(), grow = () => { p.group.updateMatrixWorld(true); p.group.traverse((o) => { if (o.isMesh) bb.expandByObject(o); }); };
    grow(); for (let tm = 0.3; tm < 9; tm += 0.6) { for (const a of anims) a(tm, 0); grow(); } // (its whole swing and flap counts, not only how it rests)
    const bw = bb.max.x - bb.min.x, bh = bb.max.y - bb.min.y;
    const s = Math.min(spec.pcap ?? (vert ? 2.4 : 1.5), (rw - 2 * pad) / bw, (rh - 2 * pad) / bh);
    if (!(bw > 0) || !(s >= 0.35)) { group.remove(p.group); return null; }
    const w = bw * s, h = bh * s, t = vert ? spec.pt ?? spec.t ?? 0.5 : i ? 0.92 : 0.08;
    const cx = vert ? (Rg.x0 + Rg.x1) / 2 : Rg.x0 + w / 2 + pad + t * (rw - w - 2 * pad);
    const by = vert ? Rg.y0 + h + t * (rh - h) : spec.anchor === "top" ? Rg.y0 + h + pad : Rg.y1 - pad;
    if (hits([cx - w / 2, cx + w / 2, by - h, by])) { group.remove(p.group); return null; }
    placed.push([cx - w / 2, cx + w / 2, by - h, by]); placedIds.push(spec.id);
    p.group.scale.setScalar(s);
    p.group.position.set(cx - s * (bb.min.x + bb.max.x) / 2, (H - by) - s * bb.min.y, 0);
    p.rect = placed[placed.length - 1]; p.scale = s; p.spec = spec;
    return p;
  }

  /**
   * Place a prop. spec: { at: "L"|"R"|"T"|"B", t: 0..1 along the region, w, h: design size in px at scale 1, min: smallest scale it may shrink to
   * (default .5), anchor: "bottom"|"top" for T/B regions, tilt: -1|1 which way it turns (default: toward the board) }.
   * `draw(p)` builds it with the part's S/L/M/G/flame/anim, x centered on 0, y up from the base, depth z toward you.
   */
  function piece(spec, draw) {
    if (phoneIds) return phonePiece(spec, draw);
    const Rg = regions[spec.at]; if (!Rg) return null;
    const rw = Rg.x1 - Rg.x0, rh = Rg.y1 - Rg.y0, pad = 2, dd = (spec.d ?? 20) * 0.26; // the tilt makes the front of a prop hang a little below its base and its back rise above its top
    const vert = spec.at === "L" || spec.at === "R"; // (wide bands have more room to show a prop bigger)
    const s = Math.min(spec.cap ?? (vert ? cap : cap * 1.15), (rw - 2 * pad) / (spec.w * 1.08), (rh - 2 * pad) / (spec.h + 2 * dd));
    if (!(s >= (spec.min ?? 0.5))) return null;
    const w = spec.w * s * 1.08, h = (spec.h + 2 * dd) * s, vertical = spec.at === "L" || spec.at === "R";
    const at = (t) => {
      if (vertical) { const by = Rg.y0 + h + t * (rh - h), cx = (Rg.x0 + Rg.x1) / 2; return { cx, by, rect: [cx - w / 2, cx + w / 2, by - h, by] }; }
      const cx = Rg.x0 + w / 2 + t * (rw - w), by = spec.anchor === "top" ? Rg.y0 + h : Rg.y1; return { cx, by, rect: [cx - w / 2, cx + w / 2, by - h, by] };
    };
    let pos;
    if (spec.t === "auto") { // the free spot farthest from what is already there (so fillers spread out evenly)
      let best = -1;
      for (let j = 0; j <= 24; j++) {
        const c = at(j / 24); if (hits(c.rect)) continue;
        let gap = 1e9; for (const q of placed) { const dy = vertical ? Math.max(q[2] - c.rect[3], c.rect[2] - q[3]) : Math.max(q[0] - c.rect[1], c.rect[0] - q[1]); gap = Math.min(gap, dy); }
        if (gap > best) { best = gap; pos = c; }
      }
      if (!pos) return null;
    } else { pos = at(spec.t ?? 0.5); if (hits(pos.rect)) return null; }
    const { cx, by, rect } = pos;
    placed.push(rect); placedIds.push(spec.id ?? null);
    const p = part(group); p.group.scale.setScalar(s); p.group.position.set(cx, H - by + dd * s, 0); // (raised so the front edge is on the rect's bottom)
    const turn = spec.tilt ?? (spec.at === "R" ? -1 : spec.at === "L" ? 1 : 0);
    p.group.rotation.set(0.42, turn * 0.38, 0);
    p.rect = rect; p.scale = s; p.spec = spec;
    draw(p);
    return p;
  }

  /** Drifting specks (snow, petals, sparks, smoke, dust...) kept inside the free regions. kind: "fall" (down) or "rise" (up). */
  function drift({ n = 10, cols = ["#ffffff"], size = [2, 4], speed = [10, 22], sway = 6, kind = "fall", at = ["L", "R", "T", "B"], twirl = false } = {}) {
    const rs = at.map((a) => regions[a]).filter((r) => r && r.x1 - r.x0 > 14 && r.y1 - r.y0 > 14);
    const area = rs.reduce((s, r) => s + (r.x1 - r.x0) * (r.y1 - r.y0), 0);
    if (!area) return;
    const total = Math.max(2, Math.round(n * Math.min(1, area / 90000 + 0.25)));
    for (let i = 0; i < total; i++) {
      let pick = rnd() * area, r = rs[0]; for (const q of rs) { pick -= (q.x1 - q.x0) * (q.y1 - q.y0); if (pick <= 0) { r = q; break; } }
      const sz = R(size[0], size[1]), m = new THREE.Mesh(box, basic(cols[i % cols.length])); m.scale.set(sz, sz, sz); group.add(m);
      const x0 = R(r.x0 + sz, r.x1 - sz), sp = R(speed[0], speed[1]), ph = rnd() * 6, hgt = r.y1 - r.y0, off = rnd() * hgt, wid = R(0.5, 1.2);
      anims.push((tm) => {
        const u = ((off + tm * sp * (kind === "fall" ? 1 : -1)) % hgt + hgt) % hgt; // 0..hgt down the region
        const x = Math.min(r.x1 - sz, Math.max(r.x0 + sz, x0 + Math.sin(tm * wid + ph) * sway));
        const fade = Math.min(1, u / 8, (hgt - u) / 8); // dim in and out at the region's ends
        m.position.set(x, H - (r.y0 + u), 40); m.scale.setScalar(sz * Math.max(0.05, fade));
        if (twirl) { m.rotation.z = tm * 1.5 + ph; m.rotation.x = tm + ph; }
      });
    }
  }

  /** A soft patch of light that breathes (colored light through a window, a halo). Flat and translucent; it stays inside the region. */
  function glow({ at = "L", t = 0.5, w = 40, h = 40, hex = "#ffe9a0", alpha = 0.22, speed = 0.8 } = {}) {
    if (phoneIds) return null; // (a phone shows two props and specks only: a flat patch of light would look like a box)
    const Rg = regions[at]; if (!Rg) return null;
    const rw = Rg.x1 - Rg.x0, rh = Rg.y1 - Rg.y0, gw = Math.min(w, rw - 4), gh = Math.min(h, rh - 4);
    if (gw < 12 || gh < 12) return null;
    const vertical = at === "L" || at === "R", x = vertical ? (Rg.x0 + Rg.x1) / 2 : Rg.x0 + gw / 2 + t * (rw - gw), y = vertical ? Rg.y0 + gh / 2 + t * (rh - gh) : (Rg.y0 + Rg.y1) / 2;
    const m = new THREE.Mesh(box, basic(hex, { transparent: true, opacity: alpha, depthWrite: false })); m.scale.set(gw, gh, 1); m.position.set(x, H - y, -20); group.add(m);
    const ph = rnd() * 6; anims.push((tm) => { const k = 0.78 + 0.22 * Math.sin(tm * speed + ph); m.scale.set(gw * (0.9 + 0.1 * k), gh * (0.9 + 0.1 * k), 1); m.material.opacity = alpha * k; });
    return m;
  }

  const update = (t, dt) => { for (let i = 0; i < anims.length; i++) anims[i](t, dt); };
  const finish = () => {
    const sMat = new THREE.MeshBasicMaterial({ vertexColors: true });
    for (const q of parts) { if (q.done) continue; q.sB.build(sMat, q.g); q.lB.build(sMat, q.g); }
    geos.push(sMat); if (sMatShared) geos.push(sMatShared);
  };
  const dispose = () => {
    box.dispose();
    for (const m of mats.values()) m.dispose();
    group.traverse((o) => { if (o.geometry && o.geometry !== box) o.geometry.dispose?.(); if (o.material && o.material.vertexColors) o.material.dispose?.(); });
  };
  return { THREE, group, seen, rnd, R, anims, piece, drift, glow, update, finish, dispose, placed, placedIds, regions, W, H, basic,
    boxes: () => parts.reduce((s, p) => s + p.sB.boxes() + p.lB.boxes(), 0) };
}
