// What you see while you ring (his sketch, Dec 2026): a voxel bell tower filling the screen. The bells hang under the
// roof (in the Clock tower, in the window), the game is in the tower's big window (ropes with lights sliding down, the
// staff with notes sliding in, the wooden board), the rope grips run along the window's bottom, the ringer stands on
// the ledge (sideways: on a balcony beside the tower), and the town sits at the tower's foot, its windows lighting up
// as families come. Towers, bells, doves and houses are props made in code (belfry.js; his uploads win, props.js);
// the ringer is always his drawing. three.js draws the tower; the lanes, grips, ringer and words are the page on top.
import { colorOf, nameOf, staffPos, ledgers } from "./notes.js";
import { BOARD } from "./floors.js";
import * as B from "./belfry.js";
import { loadProps } from "./props.js";
import { styledTake, dressScene } from "./tower-styles.js"; // "Your tower" and "Your bells" looks (part B)
import { bellGridFor } from "./bell-styles.js";
import { registerGamepadHandler } from "./kit/gamepad.js";
import { makeActor, isBig } from "./pull.js";

const BRONZE = "#b9863a", INK = "#1f1a2e";
const SIDE = { blue: "#2f7de1", red: "#e0453f" }, SIDE_TINT = { blue: "rgb(47 125 225 / .16)", red: "rgb(224 69 63 / .16)" }; // Play together: Blue rings the lower bells, Red the higher ones
/** Two hex colors mixed (t of the first), as a plain hex color: older tablets don't know color-mix() in SVG or canvas. */
export function mix(a, b, t) {
  const n = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [n(a), n(b)];
  return `#${x.map((v, i) => Math.round(v * t + y[i] * (1 - t)).toString(16).padStart(2, "0")).join("")}`;
}
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "-", "="];
const px = (v) => `${Math.round(v)}px`;
const RINGER_BIG = 1.9; // how much bigger than his band the ringer stands (roughly twice: he used to be a tiny face)
// The metronome button: a little wooden metronome whose arm swings on each beat while it's on (drawn in code).
const METRONOME = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.6 2.5h6.8L20 21.5H4z" fill="#b9863a" stroke="#6b4a1c" stroke-width="1.2" stroke-linejoin="round"/><path d="M6.4 17.2h11.2" stroke="#f4e4c0" stroke-width="1.6"/><g class="arm"><path d="M12 17.5V5" stroke="#2b2416" stroke-width="2" stroke-linecap="round"/><rect x="10.2" y="7.6" width="3.6" height="2.6" rx=".8" fill="#2b2416"/></g></svg>`;

export function mountTower(app, { title, cy, ringer, ringer2 = null, portrait, tower = "spire", towerStyle = "stone", bellStyle = "bronze", metro = null, onTap, onRelease, onSkip }) {
  // towerStyle / bellStyle: the equipped look ids (styles.js; unknown ids and the starters give today's look)
  const take = styledTake(B.TOWERS[tower] ?? B.TOWERS.spire, towerStyle);
  const badge = `<span class="rg-badge" aria-hidden="true"><b></b><span class="combo-bar"><i></i></span></span>`; // Play together: each ringer's own streak
  app.innerHTML = `
    <section class="bt-play" data-tower="${take.id}" style="--season:${cy.hex};--inside:${take.inside};--trim:${take.trimC};--ground:${take.ground}">
      <div class="bt-sky" style="background:${take.sky}"></div>
      <canvas class="bt-gl" aria-hidden="true"></canvas>
      <div class="bt-window" aria-hidden="true"></div>
      <div class="rain" aria-hidden="true"></div>
      <canvas class="rope-tops" aria-hidden="true"></canvas>
      <div class="lanes" data-lanes><canvas></canvas><div class="row-strip" data-row></div><div class="cue" data-cue></div></div>
      <div class="bells" data-bells></div>
      <div class="bt-ringer${ringer2 ? " blue" : ""}" data-ringer>${portrait ? `<div class="rg-pic"><img class="ringer-face" src="${portrait}" alt=""></div>` : `<div class="rg-pic"><span class="mascot" aria-hidden="true">${ringer.icon}</span></div>`}${badge}</div>
      ${ringer2 ? `<div class="bt-ringer red" data-ringer2><div class="rg-pic"><span class="mascot" aria-hidden="true">${ringer2.icon}</span></div>${badge}</div>` : ""}
      <div class="bt-bubble" aria-live="polite"><p class="say"></p></div>
      <div class="hud">
        <div class="hud-l"><a class="icon-btn" href="#/" aria-label="Stop and go home">✕</a><div class="bt-label"><b data-title>${title}</b><span data-part></span></div></div>
        <div class="hud-r"><div class="score"><div class="score-row"><b data-score>0</b><span data-mult class="streak"></span></div><span class="combo-bar"><i data-streakbar></i></span></div>
        <div class="hud-btns">${metro === null ? "" : `<button type="button" class="icon-btn toggle metro" data-metro aria-pressed="${metro}" title="Metronome" aria-label="Metronome">${METRONOME}</button>`}<button class="icon-btn toggle" data-voice title="Read aloud">🔊</button></div></div>
      </div>
      <span class="people" data-people>⛪ 0</span>
      <div class="doves" data-doves></div>
      <div class="pops" aria-hidden="true"></div>
      <div class="turn-hint" data-turn hidden>↻ Turn your phone sideways for bigger bells</div>
      <span class="safe-probe" aria-hidden="true"></span>
    </section>`;
  const $ = (s) => app.querySelector(s);
  const root = $(".bt-play"), lanes = $("[data-lanes]"), canvas = lanes.querySelector("canvas"), g = canvas.getContext("2d");
  const bellsEl = $("[data-bells]"), popsEl = $(".pops"), say = $(".say"), ringerEl = $("[data-ringer]"), ringer2El = $("[data-ringer2]"), bubble = $(".bt-bubble");
  const glCanvas = $(".bt-gl"), win = $(".bt-window"), probe = $(".safe-probe");
  const topsC = $(".rope-tops"), gt = topsC.getContext("2d");
  const fl = (v, d) => (typeof v === "function" ? !!v(d) : !!v); // a rule that is one thing for a whole round, or (Play together) one thing for each bell
  const softOf = (d) => fl(look.soft, d);
  let bells = [], els = new Map(), look = { names: false, color: true, pads: false }, revealed = new Set(), owners = null; // owners: Map(bell → "blue" | "red") for two players
  let W = 0, H = 0, W0 = 0, H0 = 0, dpr = 1; // the screen's size, and the lanes'
  let O = null, tops = [], reach = 0; // where the overlays sit; how far each rope runs above the lanes to meet its rope up in the tower
  let cur = null, dirty = true; // what the lanes show now (null: just the ropes), and whether they need painting again
  const reduced = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const actors = { blue: makeActor(ringerEl, { still: reduced }), ...(ringer2El ? { red: makeActor(ringer2El, { still: reduced }) } : {}) };
  let dip = 10; const pulled = new Map(), still = window.matchMedia?.("(prefers-reduced-motion: reduce)"); // a rope's pull: how far (px) and when, so the rope in the window comes down with its grip

  // ── the 3D tower ──
  const THREE = window.THREE;
  let R = null;
  try { if (THREE) R = new THREE.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: true, powerPreference: "low-power" }); } catch { R = null; }
  root.classList.toggle("flat", !R);
  const scene = R ? new THREE.Scene() : null, camera = R ? new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 2000) : null;
  const matV = R ? new THREE.MeshBasicMaterial({ vertexColors: true }) : null;
  const geo = (m) => {
    const gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.BufferAttribute(m.pos, 3));
    gg.setAttribute("color", new THREE.BufferAttribute(m.col, 3));
    return gg;
  };
  const glowTex = R ? (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgb(255 255 255 / 1)"); gr.addColorStop(0.35, "rgb(255 255 255 / .55)"); gr.addColorStop(1, "rgb(255 255 255 / 0)");
    x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })() : null;
  const dimColor = take.night ? [0.5, 0.56, 0.78] : [1, 1, 1];
  const unlitC = B.hexN(take.unlit), litC = B.hexN(take.lit);

  let L = null, built = null, theirs = {}, lit = 0;
  const cache = new Map(); // a few built towers (sizes, bell counts), so turning the phone back is instant
  const bellGeos = new Map(), bellState = new Map(), doves = [];
  let bellGroup = null;

  function disposeGroup(grp) { grp?.traverse((o) => { if (o.geometry && !o.userData.shared) o.geometry.dispose(); }); }
  function staticFor(n, board) {
    const key = `${W}x${H}|${n}|${board ? 1 : 0}|${theirs.house ? 1 : 0}`;
    if (cache.has(key)) { const c = cache.get(key); cache.delete(key); cache.set(key, c); return c; }
    const S = B.buildScene(L, n, { board, season: cy.hex, houses: !theirs.house });
    dressScene(S, L, towerStyle);
    const grp = new THREE.Group();
    grp.add(new THREE.Mesh(geo(B.meshGrid(S.g, S.lights)), matV));
    // the windows that light up: each one's group sits in the low byte of the color it was built with
    const lm = B.meshGrid(S.lights, S.g), nv = lm.col.length / 3, groups = new Uint8Array(nv), shade = new Float32Array(nv);
    for (let i = 0; i < nv; i++) { const r = lm.col[i * 3]; shade[i] = r; groups[i] = r > 0 ? Math.round((lm.col[i * 3 + 2] / r) * 255) - 1 : 0; }
    const lightsGeo = geo(lm);
    grp.add(new THREE.Mesh(lightsGeo, matV));
    const ropes = [];
    for (const r of S.ropes) {
      const len = Math.max(0.5, r.y1 - r.y0), m = new THREE.Mesh(new THREE.BoxGeometry(0.6, len, 0.6), new THREE.MeshBasicMaterial({ color: take.rope }));
      m.position.set(r.x, (r.y0 + r.y1) / 2, r.z); grp.add(m); ropes.push(m);
    }
    if (theirs.house) {
      const G = theirs.houseGrid, hg = theirs.houseGeo ??= geo(B.meshGrid(G));
      const mat = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(...dimColor) });
      for (const h of S.houses) {
        const k = Math.min(h.w / G.nx, h.h / G.ny, (h.d + 2) / G.nz), m = new THREE.Mesh(hg, mat);
        m.userData.shared = true; m.scale.setScalar(k); m.position.set(h.x + h.w / 2, 0, h.z - h.d / 2 + 1);
        grp.add(m);
      }
    }
    const c = { S, grp, ropes, lights: { geo: lightsGeo, groups, shade }, lit: -1 };
    cache.set(key, c);
    while (cache.size > 3) { const [k0, old] = cache.entries().next().value; cache.delete(k0); disposeGroup(old.grp); }
    return c;
  }
  function paintLights(c, n) {
    if (c.lit === n) return;
    c.lit = n;
    const col = c.lights.geo.getAttribute("color"), a = col.array;
    for (let i = 0; i < c.lights.groups.length; i++) {
      const v = c.lights.groups[i] < n ? litC : unlitC, s = c.lights.shade[i];
      a[i * 3] = (((v >> 16) & 255) / 255) * s; a[i * 3 + 1] = (((v >> 8) & 255) / 255) * s; a[i * 3 + 2] = ((v & 255) / 255) * s;
    }
    col.needsUpdate = true;
  }

  // the bells in the 3D tower, each on a pivot that swings
  function bellMesh(b, d) {
    const band = b.board ? null : B.hexN(look.color ? colorOf(d) : softOf(d) ? mix(colorOf(d), BRONZE, 0.4) : BRONZE);
    const mine = b.board ? theirs.board : bellStyle === "bronze" ? theirs.bell : null; // his drawn bell stands in for Bronze only
    if (mine) {
      const key = `his|${b.board ? "board" : band}`;
      if (!bellGeos.has(key)) {
        const G = B.gridFromVox(mine, (c) => (c === B.BAND && band !== null ? band : c));
        bellGeos.set(key, { g: geo(B.meshGrid(G)), nx: G.nx, ny: G.ny });
      }
      const e = bellGeos.get(key), k = b.w / e.nx, m = new THREE.Mesh(e.g, matV);
      m.userData.shared = true; m.scale.setScalar(k); m.position.y = -e.ny * k;
      return m;
    }
    const key = b.board ? `board|${b.w}` : `${b.w}|${band}`;
    if (!bellGeos.has(key)) bellGeos.set(key, { g: geo(B.meshGrid(b.board ? B.boardGrid(b.w) : bellGridFor(bellStyle, b.w, band), null, b.board ? 1 : 0.5)) });
    const m = new THREE.Mesh(bellGeos.get(key).g, matV);
    m.userData.shared = true;
    return m;
  }
  function hangBells3d() {
    if (!R || !built) return;
    if (bellGroup) { scene.remove(bellGroup); disposeGroup(bellGroup); }
    bellGroup = new THREE.Group();
    const prev = new Map(bellState);
    bellState.clear();
    built.S.bells.forEach((b, i) => {
      const d = bells[i];
      if (d === undefined) return;
      const pivot = new THREE.Group();
      pivot.position.set(b.x, b.y, b.z);
      pivot.add(bellMesh(b, d));
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: b.board ? "#ffe9b0" : colorOf(d), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      const h = b.board ? 3 : B.bellHeight(b.w);
      sp.scale.setScalar(b.w * 2.6); sp.position.set(b.x, b.y - h / 2, b.z + 1); sp.visible = false;
      bellGroup.add(pivot, sp);
      const was = prev.get(d);
      bellState.set(d, { b, pivot, sp, h, t0: was?.t0 ?? -9, amp: was?.amp ?? 0, lit: !!was?.lit, ahead: !!was?.ahead, glow: 0 });
    });
    scene.add(bellGroup);
  }

  // doves: two drift across a daytime sky; more fly up from the belfry when a family comes
  const doveGeo = R ? (() => { const p = B.doveGrids(); return { body: geo(B.meshGrid(p.body, null, 0.5)), wingL: geo(B.meshGrid(p.wingL, null, 0.5)), wingR: geo(B.meshGrid(p.wingR, null, 0.5)) }; })() : null;
  const doveMat = R ? new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(...dimColor) }) : null;
  function makeDove() {
    const grp = new THREE.Group();
    if (theirs.dove) {
      const e = theirs.doveGeo ??= (() => { const G = B.gridFromVox(theirs.dove); return { g: geo(B.meshGrid(G)), nx: G.nx, ny: G.ny }; })();
      const m = new THREE.Mesh(e.g, doveMat), k = 6 / e.nx;
      m.userData.shared = true; m.scale.setScalar(k); m.position.y = -(e.ny * k) / 2; grp.add(m);
      return { grp, wings: [] };
    }
    const wings = [], body = new THREE.Mesh(doveGeo.body, doveMat);
    body.userData.shared = true; grp.add(body);
    for (const [gg, s] of [[doveGeo.wingL, 1], [doveGeo.wingR, -1]]) {
      const p = new THREE.Group(), m = new THREE.Mesh(gg, doveMat);
      m.userData.shared = true; p.position.y = 0.5; p.add(m); p.userData.s = s; grp.add(p); wings.push(p);
    }
    return { grp, wings };
  }
  function addDove(from, ambient) {
    if (!R || !L) return;
    const dv = makeDove(), dir = Math.random() < 0.5 ? -1 : 1, span = L.Fw / L.cosY / 2 + 8;
    const y = from ? from.y : L.y.roof[0] + Math.random() * Math.max(4, L.Hv - L.y.roof[0] - 8);
    dv.grp.position.set(from ? from.x : -dir * span, y, from ? from.z : 6 + Math.random() * 4);
    dv.grp.rotation.y = dir < 0 ? Math.PI : 0;
    const now = performance.now() / 1000;
    Object.assign(dv, { vx: dir * (from ? 7 + Math.random() * 2 : 4 + Math.random() * 2), vy: from ? 3 + Math.random() * 2 : 0, born: now, last: now, life: from ? 3.2 : 99, ambient, span, phase: Math.random() * 6 });
    scene.add(dv.grp); doves.push(dv);
  }
  function dropDove(dv) { scene.remove(dv.grp); doves.splice(doves.indexOf(dv), 1); }

  // ── where everything goes: the tower fills the screen; the page lays the lanes, grips and ringer over its window ──
  function relayout(force = false) {
    const r = root.getBoundingClientRect();
    const w = Math.round(r.width), h = Math.round(r.height);
    if (!w || !h || (!force && w === W && h === H)) return;
    W = w; H = h;
    const sideways = W > H;
    const safeTop = probe.offsetHeight || 0, pv = H / (sideways ? B.clamp(Math.round(H / 6.4), 54, 84) : B.clamp(Math.round(H / 6), 100, 160));
    L = B.layout(take, W, H, { topV: sideways ? 0 : Math.ceil(safeTop / pv) });
    root.classList.toggle("sideways", sideways);
    O = B.overlayRects(L);
    const place = (el, b) => Object.assign(el.style, { left: px(b.x), top: px(b.y), width: px(b.w), height: px(b.h) });
    place(lanes, O.lanes); place(bellsEl, O.grips);
    dip = B.clamp(Math.round(O.grips.h * 0.22), 6, 14); // how far a rope comes down when it's pulled
    root.style.setProperty("--dip", px(dip));
    const safeL = probe.offsetWidth || 0, rx = Math.max(O.ringer.x, safeL + 4);
    // the ringer stands bigger than his band: his top stays under the grips and he grows down over the ledge (never into the lanes)
    const rh0 = O.ringer.h, room = Math.max(0, H - (O.ringer.y + rh0) - (sideways ? 4 : 10));
    const rh = Math.round(Math.min(rh0 * RINGER_BIG, rh0 + room));
    // Play together: Red stands at the other end of the ledge (mirrored) and the bubble between them. Upright, two pictures and a bubble
    // don't fit across the window, so each ringer's box is only as wide as the figure (the picture's empty sides spill past it, harmlessly).
    const fw = ringer2El && !sideways ? Math.round(rh * 0.7) : rh, lx1 = O.lanes.x + O.lanes.w, rx2 = sideways ? W - rx - rh : lx1 - 6 - fw;
    for (const el of [ringerEl, ringer2El]) el?.style.setProperty("--rgw", px(rh));
    place(ringerEl, { x: rx, y: O.ringer.y, w: fw, h: rh });
    if (ringer2El) place(ringer2El, { x: rx2, y: O.ringer.y, w: fw, h: rh });
    root.style.setProperty("--rh", px(rh0));
    if (O.bubble.up) Object.assign(bubble.style, { left: px(Math.max(O.bubble.x, safeL + 4)), top: "auto", bottom: px(H - O.bubble.bottom), width: px(O.bubble.w), height: "auto" });
    else {
      const bx = Math.max(O.bubble.x, rx + fw + 8), bEnd = ringer2El ? rx2 - 8 : O.lanes.x + O.lanes.w - 4;
      Object.assign(bubble.style, { left: px(bx), top: px(O.bubble.y), bottom: "auto", width: px(bEnd - bx), height: px(ringer2El ? Math.max(O.bubble.h, Math.round(rh * 0.9)) : O.bubble.h) });
    }
    const [tl] = B.proj(L, -L.half - 1, 0, 0), [, wTop] = B.proj(L, 0, L.win.y1 + 1, 0), [, wBot] = B.proj(L, 0, L.y.ledge[1], 0);
    root.style.setProperty("--side", px(tl));
    place(win, { x: O.lanes.x - 6, y: wTop, w: O.lanes.w + 12, h: wBot - wTop });
    root.style.setProperty("--town", px(H - B.proj(L, 0, L.town, 0)[1]));
    if (R) {
      R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
      R.setSize(W, H, false);
      Object.assign(camera, { left: L.left, right: L.right, top: L.top, bottom: L.bottom, near: 1, far: 2000 });
      camera.position.set(L.sinY * L.cosP * 600, L.sinP * 600, L.cosY * L.cosP * 600);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      rebuild(true);
    }
    fit();
  }
  let shown = "";
  function rebuild(resized = false) {
    if (!R || !L) return;
    const board = bells[0] === BOARD, n = board ? 1 : Math.max(1, bells.length || 3);
    const c = staticFor(n, board);
    if (built !== c) { if (built) scene.remove(built.grp); built = c; scene.add(c.grp); }
    for (const m of c.ropes) m.visible = !look.pads; // the pads have no ropes
    paintLights(c, lit);
    hangBells3d();
    const key = `${W}x${H}`;
    if (resized || shown !== key) {
      shown = key;
      for (const dv of [...doves]) dropDove(dv);
      if (!take.night) { addDove(null, true); addDove(null, true); }
    }
  }
  let rt = 0;
  const ro = new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(() => relayout(), 120); });
  ro.observe(root);

  const fit = () => {
    const r = lanes.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1); W0 = r.width; H0 = r.height;
    canvas.width = Math.round(W0 * dpr); canvas.height = Math.round(H0 * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    // the ropes up in the tower stop at the belfry floor; a strip just above the lanes joins each one to its rope in the lanes
    tops = []; reach = 0;
    if (R && built && O && ropesShow()) {
      tops = built.S.ropes.map((rp) => Math.max(0, O.lanes.y - B.proj(L, rp.x, rp.y0, rp.z)[1]));
      reach = Math.ceil(Math.max(0, ...tops)) + 1;
    }
    topsC.hidden = reach < 3;
    if (!topsC.hidden) {
      Object.assign(topsC.style, { left: px(O.lanes.x), top: px(O.lanes.y - reach), width: px(O.lanes.w), height: px(reach) });
      topsC.width = Math.round(O.lanes.w * dpr); topsC.height = Math.round(reach * dpr);
      gt.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const turn = $("[data-turn]");
    if (turn) turn.hidden = !(bells.length > 8 && W < H && W < 600); // (gone once the finish screen has taken the page)
    dirty = true;
  };
  const ropesShow = () => bells.length > 0 && bells[0] !== BOARD && !look.pads;
  const lro = new ResizeObserver(fit); lro.observe(lanes);

  // one frame: swings, glows and doves
  let raf = 0;
  const frame = (ms) => {
    if (!glCanvas.isConnected) { destroy(); return; } // the finish screen took its place
    raf = requestAnimationFrame(frame);
    if (!cur && (dirty || pulled.size)) paint(null); // between the timed parts, the ropes still come down when pulled
    if (!R) return;
    const t = ms / 1000;
    for (const s of bellState.values()) {
      const e = t - s.t0;
      if (s.b.board) s.pivot.rotation.x = e < 1.5 ? s.amp * 0.6 * Math.exp(-e / 0.2) * Math.sin(25 * e) : 0;
      else s.pivot.rotation.z = e < 4 ? s.amp * Math.exp(-e / 0.8) * Math.sin(10 * e) : 0;
      const want = s.lit ? 0.9 : s.ahead ? 0.32 + 0.14 * Math.sin(t * 6) : 0;
      s.glow += (want - s.glow) * 0.25;
      s.sp.material.opacity = s.glow;
      s.sp.visible = s.glow > 0.01;
    }
    for (const dv of [...doves]) {
      const dt = Math.min(0.1, t - dv.last); dv.last = t;
      dv.grp.position.x += dv.vx * dt; dv.grp.position.y += dv.vy * dt + (dv.ambient ? Math.sin(t * 1.6 + dv.phase) * 0.02 : 0);
      for (const wg of dv.wings) wg.rotation.x = wg.userData.s * 0.75 * Math.sin(t * (dv.ambient ? 9 : 16) + dv.phase);
      if (t - dv.born > dv.life || Math.abs(dv.grp.position.x) > dv.span + 2) {
        dropDove(dv);
        if (dv.ambient) setTimeout(() => { if (R && doves.filter((x) => x.ambient).length < 2) addDove(null, true); }, 1500 + Math.random() * 4000);
      }
    }
    if (R && L) R.render(scene, camera);
  };
  raf = requestAnimationFrame(frame);

  // his props, when he has uploaded some
  loadProps().then((p) => {
    if (!R || !p || !Object.keys(p).length) return;
    theirs = { ...p, houseGrid: p.house ? B.gridFromVox(p.house) : null };
    for (const e of bellGeos.values()) e.g.dispose();
    bellGeos.clear();
    for (const [, c] of cache) { scene.remove(c.grp); disposeGroup(c.grp); }
    cache.clear(); built = null;
    rebuild(true);
  }).catch(() => {});

  // ── the bells' grips along the window's bottom ──
  function hang(list, opts = {}) {
    bells = list.slice().sort((a, b) => a - b);
    pulled.clear();
    owners = opts.owners ?? null;
    root.classList.toggle("two", !!owners);
    look = { names: !!opts.names, reveal: opts.names === "reveal", color: opts.color !== false, soft: typeof opts.soft === "function" ? opts.soft : !!opts.soft, pads: !!opts.pads };
    if (!look.reveal) revealed = new Set();
    root.dataset.n = bells.length;
    const board = bells[0] === BOARD;
    bellsEl.innerHTML = bells.map((d, i) => {
      if (board) return `<button type="button" class="board-btn" data-d="${d}" aria-label="The wooden board"><span class="plank"></span><span class="bell-name">tap</span></button>`;
      const color = look.color ? colorOf(d) : softOf(d) ? mix(colorOf(d), BRONZE, 0.4) : BRONZE;
      const name = !look.names ? "" : look.reveal && !revealed.has(d) ? "?" : nameOf(d);
      if (look.pads) return `<button type="button" class="pad" data-d="${d}" style="--c:${colorOf(d)}" aria-label="${nameOf(d)}"><i></i><span class="bell-name">${nameOf(d)}</span><kbd>${KEYS[i] ?? ""}</kbd></button>`;
      return `<button type="button" class="bell${owners ? ` own own-${owners.get(d)}` : ""}" data-d="${d}" style="--c:${color}" aria-label="${nameOf(d)} bell${owners ? `, ${owners.get(d) === "blue" ? "Blue's" : "Red's"}` : ""}"><span class="rope"></span><span class="sally"></span><span class="bell-name${name ? "" : " blank"}">${name}</span><kbd>${KEYS[i] ?? ""}</kbd></button>`;
    }).join("");
    els = new Map([...bellsEl.querySelectorAll("[data-d]")].map((b) => [Number(b.dataset.d), b]));
    for (const [d, b] of els) {
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); onTap(d, e); });
      const up = (e) => onRelease?.(d, e);
      b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up); b.addEventListener("lostpointercapture", up);
    }
    rebuild();
    fit();
  }
  const reveal = (d) => {
    if (!look.reveal || revealed.has(d)) return false;
    revealed.add(d);
    const n = els.get(d)?.querySelector(".bell-name");
    if (n) { n.textContent = nameOf(d); n.classList.remove("blank"); n.classList.add("new-name"); }
    return true;
  };
  const swing = (d, cls = "swing") => {
    const s = bellState.get(d);
    if (s) { s.t0 = performance.now() / 1000; s.amp = cls === "swing-soft" ? 0.18 : 0.42; }
    if (!still?.matches && ropesShow()) pulled.set(d, { t0: performance.now() / 1000, k: cls === "swing-soft" ? 0.45 : 1 });
    const b = els.get(d); if (!b) return;
    b.classList.remove("swing", "swing-soft"); void b.offsetWidth; b.classList.add(cls);
    if (cls === "swing") actors[owners?.get(d) ?? "blue"]?.pull({ big: isBig(d, bells) }); // the ringer pulls the rope with every bell (in Play together, the one whose bell it is)
  };
  const glow = (d, on, cls = "lit") => {
    const s = bellState.get(d);
    if (s) s[cls === "lit" ? "lit" : "ahead"] = !!on;
    els.get(d)?.classList.toggle(cls, on);
  };
  const clearGlow = (cls = "lit") => {
    els.forEach((b) => b.classList.remove(cls));
    for (const s of bellState.values()) s[cls === "lit" ? "lit" : "ahead"] = false;
  };
  const held = (d, on) => els.get(d)?.classList.toggle("held", on);
  const bellAt = (x) => { const i = Math.floor((x / W0) * bells.length); return bells[Math.max(0, Math.min(bells.length - 1, i))]; };

  // taps anywhere in a bell's column (ropes, board, pads) ring it too, and so do the bells up in the tower
  lanes.addEventListener("pointerdown", (e) => {
    if (!lanes.dataset.cols) return;
    e.preventDefault();
    const r = lanes.getBoundingClientRect(), d = bellAt(e.clientX - r.left);
    lanes.setPointerCapture?.(e.pointerId); lanes.dataset.held = d;
    onTap(d, e);
  });
  const laneUp = (e) => { if (lanes.dataset.held !== undefined) { onRelease?.(Number(lanes.dataset.held), e); delete lanes.dataset.held; } };
  lanes.addEventListener("pointerup", laneUp); lanes.addEventListener("pointercancel", laneUp);
  let skyHeld = null;
  glCanvas.addEventListener("pointerdown", (e) => {
    if (!L || !bells.length) return;
    const r = root.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, pv = H / L.Fh;
    let best = null, bestD = Infinity;
    for (const [d, s] of bellState) {
      const [bx, by] = B.proj(L, s.b.x, s.b.y - s.h / 2, s.b.z), dd = Math.hypot(bx - x, by - y);
      if (dd < Math.max(18, s.b.w * pv * 0.6) && dd < bestD) { best = d; bestD = dd; }
    }
    if (best === null) return;
    e.preventDefault(); skyHeld = best; onTap(best, e);
  });
  const skyUp = (e) => { if (skyHeld !== null) { onRelease?.(skyHeld, e); skyHeld = null; } };
  glCanvas.addEventListener("pointerup", skyUp); glCanvas.addEventListener("pointercancel", skyUp);
  const down = new Set();
  const onKey = (e) => {
    const i = KEYS.indexOf(e.key);
    if (i < 0 || i >= bells.length || e.metaKey || e.ctrlKey) return;
    e.preventDefault();
    if (e.type === "keydown") { if (down.has(i)) return; down.add(i); onTap(bells[i], e); }
    else { down.delete(i); onRelease?.(bells[i], e); }
  };
  addEventListener("keydown", onKey); addEventListener("keyup", onKey);
  const GP_BTNS = ["left", "down", "up", "right", "x", "a", "b", "y"];
  const stopGp = registerGamepadHandler((cur, prev) => {
    if (!bells.length || !root.isConnected) return false; // the tower's gone (the finish screen): the controller moves the menu again
    if (bells.length === 1) {
      const hitNow = cur.a || cur.b || cur.x || cur.y;
      const hitPrev = prev.a || prev.b || prev.x || prev.y;
      if (hitNow && !hitPrev) onTap(bells[0]);
      else if (!hitNow && hitPrev) onRelease?.(bells[0]);
      return true;
    }
    for (let i = 0; i < Math.min(bells.length, GP_BTNS.length); i++) {
      const k = GP_BTNS[i];
      if (cur[k] && !prev[k]) onTap(bells[i]);
      else if (!cur[k] && prev[k]) onRelease?.(bells[i]);
    }
    return true;
  });
  bubble.addEventListener("click", () => onSkip?.());
  ringerEl.addEventListener("click", () => onSkip?.()); ringer2El?.addEventListener("click", () => onSkip?.());

  // ── words, pops, the town ──
  const setPart = (t) => { $("[data-part]").textContent = t ? ` · ${t}` : ""; };
  const speakLine = (t) => { say.textContent = t; bubble.classList.toggle("quiet", !t); };
  speakLine("");
  const setScore = (st, mult, feast, sides = null) => {
    $("[data-score]").textContent = st.score;
    if (sides) for (const [side, v] of Object.entries(sides)) { // Play together: each ringer's own streak and Feast Peal, next to them
      const el = side === "red" ? ringer2El : ringerEl;
      el.classList.toggle("feasting", !!v.feast); el.classList.toggle("hot", v.streak > 0);
      el.querySelector(".rg-badge b").textContent = v.mult > 1 ? `×${v.mult}` : "";
      el.querySelector(".rg-badge i").style.width = `${v.bar * 100}%`;
    }
    $("[data-mult]").textContent = mult > 1 ? `×${mult}` : "";
    $("[data-streakbar]").style.width = `${((st.streak % 4) / 4) * 100}%`;
    root.classList.toggle("feast", !!feast);
    $("[data-people]").textContent = `⛪ ${st.people}`;
    lit = feast ? 20 : Math.min(20, Math.floor(st.people / 3));
    if (built) paintLights(built, lit);
  };
  // the ringers' reactions: a rope pull with every bell (pull.js), a cheer on Amen (CSS: .bt-ringer.cheer)
  const react = (kind) => { if (kind === "cheer") for (const a of Object.values(actors)) a.cheer(); };
  const setRinger = (p, side = "blue") => actors[side]?.set(p); // his portrait (frames and rope-pull poses from portraits.js), alive on its idle frames
  const pop = (text, d = null, cls = "") => {
    const anchor = d !== null && els.get(d) ? els.get(d) : lanes;
    const r = anchor.getBoundingClientRect(), el = document.createElement("div");
    el.className = `pop ${cls}${d !== null && owners?.get(d) ? ` ${owners.get(d)}` : ""}`; el.textContent = text;
    el.style.left = `${r.left + r.width / 2}px`; el.style.top = `${r.top + (d !== null ? 0 : r.height * 0.45)}px`;
    popsEl.append(el); setTimeout(() => el.remove(), 1100);
    if (cls === "amen") react("cheer");
  };
  const dove = () => {
    if (R && built) { for (let k = 0; k < 2; k++) addDove(built.S.launch, false); return; }
    const el = document.createElement("span");
    el.className = "dove"; el.textContent = "🕊️"; el.style.setProperty("--dy", `${-10 - Math.random() * 30}px`);
    el.style.left = `${48 + Math.random() * 4}%`;
    $("[data-doves]").append(el); setTimeout(() => el.remove(), 2600);
  };
  const storm = (on) => root.classList.toggle("storm", on);
  const cue = (t, cls = "") => { const c = $("[data-cue]"); c.textContent = t ?? ""; c.className = `cue ${cls}`; };
  const row = (html) => { $("[data-row]").innerHTML = html ?? ""; };

  // ── the lanes: one drawing per frame ──
  function draw(f) { cur = f ?? null; paint(cur); }
  function paint(f) {
    const W = W0, H = H0;
    dirty = false;
    g.clearRect(0, 0, W, H);
    lanes.dataset.cols = f && ["ropes", "board", "hold"].includes(f.style) ? "1" : "";
    for (const d of [...pulled.keys()]) pullOf(d); // drop the pulls that are over
    // every rope runs from its bell down to its grip, whatever the lanes show over it
    const n = bells.length, cw = W / n, ropes = ropesShow();
    if (!topsC.hidden) gt.clearRect(0, 0, W, reach);
    if (ropes) for (let i = 0; i < n; i++) {
      const x = cw * (i + 0.5), off = pullOf(bells[i]);
      drawRope(g, x, 0, H, 0, off);
      if (!topsC.hidden && tops[i] !== undefined) drawRope(gt, x, reach - tops[i] - 1, reach, reach, off);
    }
    if (!f) return;
    if (f.style === "staff" || f.style === "color" || f.style === "ink") return drawStaff(f);
    const hitY = H - 10;
    const look = Math.max(1.3, f.look);
    // the board's lane, or the pads' lanes; the ropes' grips, each in its bell's color, hang just below, on the window's sill
    for (let i = 0; i < n; i++) {
      const x = cw * (i + 0.5);
      if (owners && f.style !== "board") { g.fillStyle = SIDE_TINT[owners.get(bells[i])] ?? "transparent"; g.fillRect(i * cw, 0, cw, H); }
      if (f.style === "board") { g.fillStyle = "rgb(255 230 190 / .1)"; g.fillRect(x - cw * 0.3, 0, cw * 0.6, H); continue; }
      if (f.style === "hold") { g.fillStyle = "rgb(255 255 255 / .07)"; g.fillRect(i * cw + 3, 0, cw - 6, H); continue; }
    }
    if (f.staff === "faint") drawFaintStaff();
    g.strokeStyle = "rgb(255 255 255 / .6)"; g.lineWidth = 2; g.beginPath(); g.moveTo(0, hitY); g.lineTo(W, hitY); g.stroke();
    for (const nt of f.notes) {
      if (nt.state === "hit" && !(f.style === "hold" && nt.holding)) continue;
      const dt = nt.t - f.time;
      const i = bells.indexOf(nt.d);
      if (i < 0 || dt > look || dt + nt.dur < -0.4) continue;
      const x = cw * (i + 0.5), y = hitY - (dt / look) * hitY;
      if (f.style === "hold") {
        const len = Math.max(14, (nt.dur / look) * hitY), top = y - len;
        g.globalAlpha = nt.state === "miss" ? 0.25 : 1;
        g.fillStyle = colorOf(nt.d); roundRect(i * cw + 8, top, cw - 16, len, 10); g.fill();
        if (nt.holding) { g.fillStyle = "rgb(255 255 255 / .45)"; roundRect(i * cw + 8, Math.max(top, hitY - 6), cw - 16, Math.min(len, hitY - top), 10); g.fill(); }
        g.globalAlpha = 1; continue;
      }
      g.globalAlpha = nt.state === "miss" ? 0.25 : nt.hidden ? (fl(f.showHidden, nt.d) ? 0.28 : 0) : 1;
      if (nt.hidden && !fl(f.showHidden, nt.d) && dt < look) { g.globalAlpha = 0.9; g.fillStyle = "#fff"; g.font = "800 20px system-ui"; g.textAlign = "center"; g.fillText("?", W / 2, Math.min(y, hitY - 20)); g.globalAlpha = 1; continue; }
      if (nt.grace) drawStar(x, y, 13); else if (f.style === "board") drawKnock(x, y, cw); else { const br = Math.min(nt.beats >= 2 ? 17 : 14, cw * 0.42); drawBall(x, y, colorOf(nt.d), br); ringOf(x, y, br + 3, nt.d); }
      g.globalAlpha = 1;
    }
    if (f.glowAhead) clearGlow("ahead");
    if (f.glowAhead) for (const nt of f.notes) if (!nt.state && !nt.grace && fl(f.glowAhead, nt.d) && nt.t - f.time < f.beat * 1.2 && nt.t - f.time > 0) glow(nt.d, true, "ahead");
  }
  // a rope from y0 to y1: plain with darker twists every few pixels; pulled, the twists slide down with its grip and back up.
  // base is where the lanes' top is on this canvas, so the twists line up across the two canvases
  function drawRope(c, x, y0, y1, base, off) {
    c.strokeStyle = "rgb(226 204 160 / .9)"; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke();
    c.save(); c.beginPath(); c.rect(x - 3, y0, 6, y1 - y0); c.clip();
    c.strokeStyle = "rgb(150 120 72 / .8)"; c.lineWidth = 1.5; c.beginPath();
    for (let y = y0 + ((((base + off - y0) % 7) + 7) % 7) - 7; y < y1 + 7; y += 7) { c.moveTo(x - 2, y + 1.5); c.lineTo(x + 2, y - 1.5); }
    c.stroke(); c.restore();
  }
  // the grip's pull in the CSS (app.css @keyframes pull): down to the dip, a little bounce up, then still
  function pullOf(d) {
    const p = pulled.get(d);
    if (!p) return 0;
    const e = performance.now() / 1000 - p.t0, T = p.k < 1 ? 0.45 : 0.55;
    if (e >= T) { pulled.delete(d); return 0; }
    const u = e / T, ease = (a) => 0.5 - 0.5 * Math.cos(Math.PI * a);
    const v = p.k < 1 ? (u < 0.25 ? 1 - (1 - u / 0.25) ** 2 : 1 - (u - 0.25) / 0.75)
      : u < 0.2 ? 1 - (1 - u / 0.2) ** 2 : u < 0.52 ? 1 - 1.22 * ease((u - 0.2) / 0.32) : u < 0.76 ? -0.22 + 0.29 * ease((u - 0.52) / 0.24) : 0.07 * (1 - (u - 0.76) / 0.24);
    return dip * p.k * v;
  }
  function drawFaintStaff() {
    g.strokeStyle = "rgb(255 240 210 / .16)"; g.lineWidth = 1.5;
    for (let k = 0; k < 5; k++) { const y = H0 * 0.18 + k * 12; g.beginPath(); g.moveTo(0, y); g.lineTo(W0, y); g.stroke(); }
  }
  function drawBall(x, y, c, r) {
    const grd = g.createRadialGradient(x - r / 3, y - r / 3, 2, x, y, r * 1.6);
    grd.addColorStop(0, "#fff"); grd.addColorStop(0.35, c); grd.addColorStop(1, "rgb(0 0 0 / 0)");
    g.fillStyle = grd; g.beginPath(); g.arc(x, y, r * 1.6, 0, 7); g.fill();
    g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  // two players: a ring in the ringer's color around a note, so each one sees which notes are theirs
  function ringOf(x, y, r, d) {
    const side = owners?.get(d); if (!side) return;
    g.strokeStyle = SIDE[side]; g.lineWidth = 3.5; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
  }
  function drawStar(x, y, r) {
    g.fillStyle = "#ffd24c"; g.strokeStyle = "#b88200"; g.lineWidth = 2; g.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, rr = k % 2 ? r * 0.45 : r; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); }
    g.closePath(); g.fill(); g.stroke();
  }
  function drawKnock(x, y, cw) { g.fillStyle = "#8a5a2b"; roundRect(x - cw * 0.22, y - 8, cw * 0.44, 16, 8); g.fill(); g.fillStyle = "#c48a4a"; roundRect(x - cw * 0.18, y - 6, cw * 0.36, 5, 3); g.fill(); }
  function roundRect(x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }

  // the staff: five lines, a "do" tag, notes sliding in from the right to the reading line
  function drawStaff(f) {
    const W = W0, H = H0, ink = f.style === "ink";
    const ds = f.notes.map((n) => n.d).filter((d) => d !== null);
    const topPos = Math.max(8, ...ds.map(staffPos)) + 2, botPos = Math.min(-2, ...ds.map(staffPos)) - 2;
    const s = Math.min(26, (H - 8) / ((topPos - botPos) / 2)); // s = the gap between two staff lines
    const bottom = 4 + topPos * (s / 2); // y of the bottom line (staffPos 0)
    const yOf = (d) => bottom - staffPos(d) * (s / 2);
    const hi = Math.max(...ds), lo = Math.min(...ds);
    const playX = 74, look = Math.max(2, f.look * 1.25), right = W - 12;
    // the paper is only as tall as the staff, a little above the middle, so the ropes show above and below it
    const tall = (topPos - botPos) * (s / 2) + 4, oy = Math.max(0, (H - tall - 4) * 0.42);
    g.save(); g.translate(0, oy);
    g.fillStyle = ink ? "rgb(255 250 238 / .96)" : "rgb(255 250 238 / .93)"; roundRect(2, 2, W - 4, tall, 12); g.fill();
    // the ropes still show faintly through the paper, under the staff lines and the notes
    if (ropesShow()) {
      const cw = W / bells.length;
      g.strokeStyle = "rgb(226 204 160 / .5)"; g.lineWidth = 4; g.beginPath();
      for (let i = 0; i < bells.length; i++) { g.moveTo(cw * (i + 0.5), 2); g.lineTo(cw * (i + 0.5), 2 + tall); }
      g.stroke();
      if (owners) for (let i = 0; i < bells.length; i++) { g.fillStyle = SIDE_TINT[owners.get(bells[i])] ?? "transparent"; g.fillRect(cw * i, 2, cw, tall); }
    }
    g.strokeStyle = INK; g.lineWidth = 1.4;
    for (let k = 0; k < 5; k++) { const y = bottom - k * s; g.beginPath(); g.moveTo(14, y); g.lineTo(W - 14, y); g.stroke(); }
    // the "do" tag: where do sits on this staff
    g.fillStyle = ink ? INK : colorOf(0); g.font = `800 ${Math.round(s * 0.62)}px system-ui`; g.textAlign = "left"; g.fillText("do", 18, yOf(0) + s * 0.22);
    g.strokeStyle = INK; g.beginPath(); g.moveTo(44, yOf(0)); g.lineTo(58, yOf(0)); g.stroke();
    // the reading line
    g.fillStyle = "rgb(255 196 40 / .35)"; g.fillRect(playX - s * 0.7, Math.min(yOf(hi), bottom - 4 * s) - s, s * 1.4, Math.max(yOf(lo), bottom) - Math.min(yOf(hi), bottom - 4 * s) + 2 * s);
    for (const nt of f.notes) {
      if (nt.state === "hit") continue;
      const dt = nt.t - f.time;
      if (dt > look || dt < -0.35) continue;
      const x = playX + (dt / look) * (right - playX), y = yOf(nt.d);
      if (nt.grace) { drawStar(x, y, s * 0.5); continue; }
      g.globalAlpha = nt.state === "miss" ? 0.25 : nt.hidden ? (fl(f.showHidden, nt.d) ? 0.3 : 0) : 1;
      if (nt.hidden && !fl(f.showHidden, nt.d)) { g.globalAlpha = 1; g.fillStyle = INK; g.font = `800 ${Math.round(s)}px system-ui`; g.textAlign = "center"; g.fillText("?", x, bottom - s * 1.5); continue; }
      g.strokeStyle = INK; g.lineWidth = 1.4;
      for (const ly of ledgers(nt.d)) { const yy = bottom - ly * (s / 2); g.beginPath(); g.moveTo(x - s * 0.85, yy); g.lineTo(x + s * 0.85, yy); g.stroke(); }
      const c = ink ? (fl(f.soft, nt.d) ? mix(colorOf(nt.d), INK, 0.45) : INK) : colorOf(nt.d);
      const open = nt.beats >= 2;
      g.save(); g.translate(x, y); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, s * 0.62, s * 0.44, 0, 0, 7);
      if (open) { g.lineWidth = s * 0.22; g.strokeStyle = c; g.stroke(); } else { g.fillStyle = c; g.fill(); }
      g.restore();
      if (owners?.get(nt.d)) { g.strokeStyle = SIDE[owners.get(nt.d)]; g.lineWidth = 3; g.beginPath(); g.arc(x, y, s * 0.82, 0, 7); g.stroke(); }
      if (nt.beats < 4) { // a stem: up for low notes, down for high ones
        const up = staffPos(nt.d) < 4; g.strokeStyle = c; g.lineWidth = 1.6; g.beginPath();
        g.moveTo(x + (up ? s * 0.56 : -s * 0.56), y); g.lineTo(x + (up ? s * 0.56 : -s * 0.56), y + (up ? -3.2 * s : 3.2 * s)); g.stroke();
      }
      g.globalAlpha = 1;
    }
    g.restore();
  }

  function destroy() {
    cancelAnimationFrame(raf); clearTimeout(rt); for (const a of Object.values(actors)) a.stop(); ro.disconnect(); lro.disconnect();
    stopGp();
    removeEventListener("keydown", onKey); removeEventListener("keyup", onKey);
    if (R) {
      for (const [, c] of cache) disposeGroup(c.grp);
      for (const e of bellGeos.values()) e.g.dispose();
      R.dispose(); R.forceContextLoss?.(); R = null;
    }
  }

  // the metronome button: on or off, and its arm swings over on each beat
  const metroBtn = $("[data-metro]");
  const setMetro = (on) => { if (metroBtn) { metroBtn.setAttribute("aria-pressed", String(!!on)); metroBtn.setAttribute("aria-label", on ? "Metronome on" : "Metronome off"); } };
  const tock = (k) => metroBtn?.classList.toggle("right", k % 2 === 1);
  setMetro(metro);

  relayout(true);
  return {
    hang, reveal, swing, glow, clearGlow, held, setPart, speakLine, setRinger, setScore, pop, dove, storm, cue, row, draw, destroy, setMetro, tock, metroBtn,
    get bells() { return bells; }, el: root, tower: take.id,
  };
}
