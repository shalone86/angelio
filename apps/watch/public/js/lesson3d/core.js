// Lesson core: turns a lesson file into a timeline, and the timeline into a three.js scene at any moment t.
// Everything on screen is a pure function of t (plus `idle`, used only for flicker and breathing), so the player can
// pause for a child's tap, seek anywhere, and the MP4 export can step frame by frame and get the same picture.
// No DOM here: the same file runs in the browser and in node (headless tests). three.js r128 (Angelio's vendored copy).
(function (root) {
  "use strict";

  // ───────── little helpers ─────────
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const lerp = (a, b, k) => a + (b - a) * k;
  // ───────── keeping clear of the furniture (the same code as the games': kit/steer.js is the master) ─────────
  // <route>
  const grow = (w, by) => ({ x0: w.x - w.w / 2 - by, x1: w.x + w.w / 2 + by, z0: w.z - w.d / 2 - by, z1: w.z + w.d / 2 + by });
  const within = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;
  /** Does the straight walk from (ax, az) to (bx, bz) go through box b (not just along its edge)? */
  function crosses(b, ax, az, bx, bz) {
    let t0 = 0, t1 = 1;
    for (const [p, d, lo, hi] of [[ax, bx - ax, b.x0, b.x1], [az, bz - az, b.z0, b.z1]]) {
      if (Math.abs(d) < 1e-9) { if (p <= lo || p >= hi) return false; continue; }
      let u0 = (lo - p) / d, u1 = (hi - p) / d;
      if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0); t1 = Math.min(t1, u1);
      if (t1 - t0 < 1e-9) return false;
    }
    return true;
  }

  /** Is the straight walk from `from` to `to` clear of every wall, for someone `r` wide (half their width)? */
  function clearWalk(from, to, walls = [], r = 0) {
    return walls.every((w) => !crosses(grow(w, r), from.x, from.z, to.x, to.z));
  }

  /**
   * The way from `from` to `to` round the walls, for someone `r` wide: [{ x, z }, …] to walk to in turn, ending at `to`.
   * Straight there when nothing is in the way (so a walk that was already clear doesn't change); else the shortest way
   * round the walls' corners, `pad` clear of them. A wall either end is already standing in may be walked out of (or
   * into): the way is only kept clear of the others. If there is no way round at all, straight there (never stuck).
   */
  function routeAround(from, to, walls = [], r = 0, pad = 0.25) {
    const end = { x: to.x, z: to.z };
    if (!walls.length) return [end];
    const hard = walls.map((w) => grow(w, r)), soft = walls.map((w) => grow(w, r + pad));
    const mine = new Set(hard.filter((b) => within(b, from.x, from.z) || within(b, to.x, to.z)));
    const clear = (a, b) => hard.every((h) => mine.has(h) || !crosses(h, a.x, a.z, b.x, b.z));
    if (clear(from, end)) return [end];
    const nodes = [from, end];
    for (const s of soft) for (const [x, z] of [[s.x0, s.z0], [s.x0, s.z1], [s.x1, s.z0], [s.x1, s.z1]]) if (!hard.some((h) => within(h, x, z))) nodes.push({ x, z });
    const n = nodes.length, far = Array(n).fill(Infinity), prev = Array(n).fill(-1), done = Array(n).fill(false);
    far[0] = 0;
    for (;;) {
      let u = -1;
      for (let i = 0; i < n; i++) if (!done[i] && far[i] < Infinity && (u < 0 || far[i] < far[u])) u = i;
      if (u < 0 || u === 1) break;
      done[u] = true;
      for (let v = 1; v < n; v++) {
        if (done[v]) continue;
        const d = far[u] + Math.hypot(nodes[v].x - nodes[u].x, nodes[v].z - nodes[u].z);
        if (d < far[v] && clear(nodes[u], nodes[v])) { far[v] = d; prev[v] = u; }
      }
    }
    if (far[1] === Infinity) return [end];
    const path = [];
    for (let i = 1; i > 0; i = prev[i]) path.unshift({ x: nodes[i].x, z: nodes[i].z });
    return path;
  }
  // </route>
  // A walk from one mark to another goes straight there, as always, unless a set's furniture (`solids`) is in the way:
  // then round its corners (his note, Dec 18: "clipping into things ... fix this once and for all"). WALK_R is slimmer
  // than anyone, so a walk that was already clear is never changed; a way round keeps WALK_R + WALK_PAD clear.
  const WALK_R = 0.18, WALK_PAD = 0.3;
  /** The points to walk to in turn ([[x, z], …], ending at `to`) from `from` ([x, y, z]) to `to`, round `solids` ([x, z, w, d, h]). */
  function walkWay(from, to, solids) {
    const walls = (solids || []).map(([x, z, w, d]) => ({ x, z, w, d }));
    return routeAround({ x: from[0], z: from[2] }, { x: to[0], z: to[2] }, walls, WALK_R, WALK_PAD).map((p) => [p.x, p.z]);
  }
  /** Where someone is `k` (0 to 1) of the way along `way` from `from`: { pos, heading }. */
  function walkAlong(from, way, k) {
    const pts = [[from[0], from[2]], ...way], lens = way.map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
    let d = lens.reduce((n, l) => n + l, 0) * k, i = 0;
    while (i < lens.length - 1 && d > lens[i]) d -= lens[i++];
    const u = lens[i] > 1e-9 ? d / lens[i] : 1, A = pts[i], B = pts[i + 1];
    return { pos: u >= 1 ? [B[0], 0, B[1]] : [lerp(A[0], B[0], u), 0, lerp(A[1], B[1], u)], heading: Math.atan2(B[0] - A[0], B[1] - A[1]) };
  }
  const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
  const hash = (x, y, z) => (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;

  // ───────── 1. the timeline ─────────
  // Sections play one after another. A section lasts as long as its voice (or `hold` seconds). A section with an
  // `ask` plays its question, then waits for the child at `waitAt`; a right answer jumps the clock to `autoAt`, where
  // the outcome happens. A build question has one step per piece, each with its own wait. Played straight through
  // (or exported), the clock just runs past every wait, so the video shows the outcomes with no one there.
  /** His pose frames: one <body>-poses.vox per body (Angelio's docs/diorama-poses.md). point (10) is new, for hosts. */
  const POSES = { stand: 1, walk: [2, 3], kneel: 4, sit: 5, wave: 6, reach: 7, peek: 8, hold: 9, point: 10, pray: 4, bless: 7, pour: 7, "hold-wide": 9, "hold-close": 9, "hold-one": 9, "hold-left": 9 };
  /** His <body>-poses.vox (Dec 15, 2026): 12 frames, counted from 0 here. stand plays 0 and 1 (his idle); hold is two hands close. */
  const SHEET = { stand: [0, 1], walk: [2, 3], kneel: [4], pray: [4], sit: [5], wave: [6], reach: [7], bless: [7], pour: [7], peek: [8], "hold-wide": [9], "hold-close": [10], hold: [10], "hold-one": [11], point: [0, 1] };
  const HAND = "#00ff00";                                         // his hand voxel in a hold pose: held things sit on it
  // From his poses file: the left-hand hold (his right-hand hold with the arm mirrored); point, until he draws frame 12
  // (his reach with only the reaching arm: the feet and the other arm stay as in stand; his pick, Dec 16); and each arm
  // gesture done over his idle too (what the arm changes from frame 0, put on frame 1), so a figure holding or pointing still bobs.
  const GESTURES = ["wave", "reach", "hold-wide", "hold-close", "hold-one", "hold-left", "point"];
  function sheetFrames(list) {
    const L = list.slice(), ids = { ...SHEET }, key = (c) => `${c[0]},${c[1]},${c[2]}`;
    const map = (f) => new Map(f.map((c) => [key(c), c]));
    const diff = (a, b) => { const A = map(a), B = map(b); return { add: [...B.values()].filter((c) => A.get(key(c))?.[3] !== c[3]), del: [...A.values()].filter((c) => !B.has(key(c))) }; };
    const apply = (f, d, fx = (c) => c) => { const M = map(f); for (const c of d.del) M.delete(key(fx(c))); for (const c of d.add) { const m = fx(c); M.set(key(m), m); } return [...M.values()]; };
    const has = (i) => L[i]?.length;
    if (!has(0)) return { L, ids };
    const xs = L[0].map((c) => c[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2, floor = Math.min(...L[0].map((c) => c[1]));
    if (has(11)) ids["hold-left"] = [L.push(apply(L[0], diff(L[0], L[11]), (c) => [2 * mid - c[0], ...c.slice(1)])) - 1];
    if (has(12)) ids.point = [12];
    else if (has(7)) {
      const d = diff(L[0], L[7]), up = d.add.filter((c) => c[1] > floor);
      if (up.length) {
        const top = up.reduce((a, c) => (c[1] > a[1] ? c : a)), side = (c) => Math.sign(c[0] - mid) === Math.sign(top[0] - mid);
        const arm = (c) => c[1] > floor && side(c);
        ids.point = [L.push(apply(L[0], { add: d.add.filter(arm), del: d.del.filter(arm) })) - 1];
      }
    }
    if (has(1)) for (const name of GESTURES) {
      const v = ids[name];
      if (v?.length !== 1 || !has(v[0])) continue;
      ids[name] = [v[0], L.push(apply(L[1], diff(L[0], L[v[0]]))) - 1];
    }
    return { L, ids };
  }
  // The line shown with a question: its own `q:`, else the first sentence that asks something, else the last sentence.
  const askLine = (say) => {
    const ss = String(say || "").match(/[^.!?]+[.!?]+/g) || [String(say || "")];
    const i = ss.findIndex((x) => x.includes("?")), line = (i >= 0 ? ss[i] : ss[ss.length - 1]).trim();
    // "True or false?" alone says nothing: show it with the sentence it's about
    if (/^true or false\??$/i.test(line)) { const about = ss[i + 1] || ss[i - 1]; if (about) return `True or false? ${about.trim()}`; }
    return line;
  };

  /** A section with `recap: all` is followed by every earlier question again (each ask's `recap:` block). */
  function expand(lesson) {
    const out = [], withRecap = lesson.sections.filter((s) => s.ask && s.ask.recap);
    for (const s of lesson.sections) {
      out.push(s);
      if (s.recap !== "all") continue;
      withRecap.forEach((q) => {
        const r = q.ask.recap, own = q.ask.choose ? q.ask : {};
        out.push({
          id: `${q.id}-recap`, say: r.say, q: r.q, words: r.words, audio: r.audio, dur: r.dur, recapOf: q.id, cues: r.cues,
          ask: { choose: r.choose || own.choose, answer: r.answer ?? own.answer, auto: r.auto ?? 1.4, hold: r.hold ?? 1.8 },
        });
      });
    }
    return out;
  }

  function compile(lesson) {
    const sections = [], cues = [], asks = [];
    const castNames = [...Object.keys((lesson.stage && lesson.stage.cast) || {}),
      ...Object.values((lesson.stage && lesson.stage.away) || {}).flatMap((a) => Object.keys(a.cast || {}))];
    let t = 0, recapAt = null;
    for (const s of expand(lesson)) {
      const words = (s.words || []).map(([a, b, w]) => [t + a, t + b, w]);
      const lastWord = s.words && s.words.length ? s.words[s.words.length - 1][1] : 0;
      const spoken = s.say ? Math.max(lastWord + 0.35, (s.dur || 0) + 0.1) : 0;
      const A = s.ask;
      const kind = !A ? null : A.tap ? "tap" : A.build ? "build" : A.write ? "teach" : "choose";
      const n = kind === "build" ? A.build.length : 1;
      const auto = A ? A.auto ?? 1.5 : 0, gap = A ? A.gap ?? 1.2 : 0;
      const dur = A ? spoken + auto + (n - 1) * gap + (A.hold ?? 3) : Math.max(spoken + (s.pad ?? 0.5), s.hold ?? 0);
      const sec = { id: s.id, t0: t, t1: t + dur, words, spoken, audio: s.audio, say: s.say, quote: s.quote, src: s, recapOf: s.recapOf };
      if (s.recap === "all") recapAt = t;
      if (A) {
        const steps = [];
        for (let i = 0; i < n; i++) {
          const autoAt = Math.min(t + spoken + auto + i * gap, sec.t1 - 0.3);
          steps.push({ i, id: `${s.id}#${i}`, section: s.id, waitAt: i ? autoAt - gap * 0.45 : t + spoken, autoAt });
        }
        const choices = (A.choose || []).map((c, i) => {
          const o = typeof c === "string" ? { text: c } : { ...c };
          o.right = i + 1 === A.answer; o.at = findAt(o.say || o.text, sec);
          return o;
        });
        if ((kind === "choose" || kind === "teach") && !choices.some((c) => c.right)) throw new Error(`Question "${s.id}": answer must be a number from 1 to ${choices.length}.`);
        const tray = kind === "build" ? Object.entries(A.tray).map(([id, p]) => ({ id, ...p })) : [];
        const a = { ...A, kind, section: s.id, steps, waitAt: steps[0].waitAt, autoAt: steps[n - 1].autoAt, choices, tray,
          recapOf: s.recapOf, t0: sec.t0, t1: sec.t1, q: A.q || s.q || askLine(s.say) };
        sec.ask = a; asks.push(a);
        if (A.sound !== "none") steps.forEach((st) => cues.push({ chime: kind === "build" ? 0.75 : 1, t: st.autoAt, from: s.id }));
        if (kind === "build") A.build.forEach((b, i) => cues.push({ place: b.slot, t: steps[i].autoAt, from: s.id }));
        if (kind === "teach") cues.push({ write: A.write, text: choices.find((c) => c.right).text, t: a.autoAt, from: s.id });
        if (A.then) cues.push({ ...A.then, t: a.autoAt, from: s.id });
      }
      for (const c of s.cues || []) cues.push({ ...c, t: resolveAt(c.at, sec), from: s.id });
      sections.push(sec);
      t += dur;
    }
    for (const c of cues) for (const name of castNames) {
      const v = c[name];
      const p = typeof v === "string" ? v : v && typeof v === "object" ? v.pose : null;
      if (p && !(p in POSES)) throw new Error(`"${name}: ${p}" in section "${c.from}": the poses are ${Object.keys(POSES).join(", ")}.`);
    }
    cues.sort((a, b) => a.t - b.t);
    return { lesson, sections, cues, asks, duration: t, recapAt };
  }

  /** `at:` is seconds into the section, "end", or a phrase from the voice (its first word's time). */
  function resolveAt(at, sec) {
    if (at == null || at === 0 || at === "start") return sec.t0;
    if (typeof at === "number") return sec.t0 + at;
    if (at === "end") return sec.t1 - 0.05;
    const found = findAt(at, sec);
    if (found == null) throw new Error(`Section "${sec.id}": I can't find "${at}" in the voice.`);
    return found;
  }
  function findAt(phrase, sec) {
    const want = norm(phrase).split(" ").filter(Boolean);
    const got = sec.words.map((w) => norm(w[2]));
    for (let i = 0; want.length && i + want.length <= got.length; i++) {
      if (want.every((w, j) => got[i + j] === w)) return sec.words[i][0];
    }
    return null;
  }

  // ───────── 2. the kit: a voxel sculptor ─────────
  class Vox {
    constructor() { this.m = new Map(); }
    set(x, y, z, c) { this.m.set(`${x},${y},${z}`, [x, y, z, typeof c === "function" ? c(x, y, z) : c]); }
    box(x0, y0, z0, x1, y1, z1, c) { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) this.set(x, y, z, c); }
    mesh(THREE, size, opts = {}) {
      const list = [...this.m.values()];
      const geo = new THREE.BoxGeometry(size, size, size);
      const mat = opts.material ?? new THREE.MeshLambertMaterial({ color: 0xffffff, ...opts.mat });   // opts.material: its own (e.g. gold foil)
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      const m4 = new THREE.Matrix4(), col = new THREE.Color();
      list.forEach(([x, y, z, c], i) => {
        m4.makeTranslation((x + 0.5) * size, (y + 0.5) * size, (z + 0.5) * size);
        mesh.setMatrixAt(i, m4);
        mesh.setColorAt(i, col.set(c));
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.castShadow = opts.shadow !== false; mesh.receiveShadow = true;
      return mesh;
    }
  }
  const tint = (hex, amt) => (x, y, z) => {
    const n = parseInt(hex.slice(1), 16), k = 1 + (hash(x, y, z) - 0.5) * 2 * amt;
    const ch = (v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
    return "#" + ch((n >> 16) & 255) + ch((n >> 8) & 255) + ch(n & 255);
  };

  // ───────── 3. the stage ─────────
  /** opts.makeCanvas(w, h): a 2D canvas for the class board and pictures (the browser's by default; node passes one).
   *  opts.images: { name: image or canvas } for the lesson's real pictures (missing ones show a "your picture" card). */
  function buildStage(THREE, lesson, opts = {}) {
    const tl = compile(lesson);
    const makeCanvas = opts.makeCanvas || ((w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; });
    const images = opts.images || {};
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#120c1e");
    scene.fog = new THREE.Fog("#120c1e", 7, 14);
    const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 40);
    const set = SETS[lesson.stage.set](THREE, scene, lesson.stage);
    // Away scenes (`stage.away: { creation: { set: creation } }`): whole other places the lesson cuts to with a cue
    // `go: creation`, and back with `go: home`. Each is its own scene with its own camera shots and parts.
    const away = {};
    for (const [name, a] of Object.entries(lesson.stage.away || {})) {
      const sc = new THREE.Scene(); sc.background = new THREE.Color("#000000");
      away[name] = { scene: sc, set: SETS[a.set](THREE, sc, a), spec: a };
    }
    // Eliminates shadow-map acne seams between touching voxel faces on outdoor/church sets.
    for (const sc of [scene, ...Object.values(away).map((a) => a.scene)]) {
      sc.traverse((o) => {
        if (o.isLight && o.castShadow && o.shadow) {
          if (o.shadow.mapSize.width <= 512) o.shadow.mapSize.set(1024, 1024);
          if (!o.shadow.bias) o.shadow.bias = -0.002;
          if (!o.shadow.normalBias) o.shadow.normalBias = 0.035;
        }
      });
    }
    let active = scene;
    const glowMats = [];
    const glow = (color, size) => {
      const mat = new THREE.ShaderMaterial({
        // pulled toward the camera by half its size, so it never cuts through the thing it shines on (no hard edges)
        uniforms: { color: { value: new THREE.Color(color) }, amt: { value: 1 }, push: { value: size * 0.5 } },
        vertexShader: "uniform float push; varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); mv.xyz += normalize(-mv.xyz) * min(push, max(0.0, length(mv.xyz) - 0.3)); gl_Position = projectionMatrix * mv; }",
        fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.2)*amt; gl_FragColor = vec4(color*a, a); }",
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      glowMats.push(mat);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), mat);
      m.userData.billboard = true;
      return m;
    };

    // props from the kit
    const props = {};
    for (const [name, p] of Object.entries(lesson.stage.props || {})) {
      const built = PROPS[p.kit](THREE, { glow, Vox, tint, makeCanvas, spec: p });
      const mark = set.marks[p.mark];
      built.group.position.set(...mark.pos);
      built.group.rotation.y = mark.face ?? 0;
      scene.add(built.group);
      props[name] = { ...built, spec: p };
    }
    // props in an away scene (`stage.away.<name>.props`): built there, on that scene's marks
    for (const a of Object.values(away)) for (const [name, p] of Object.entries(a.spec.props || {})) {
      const built = PROPS[p.kit](THREE, { glow, Vox, tint, makeCanvas, spec: p });
      const mark = a.set.marks[p.mark];
      if (!mark) throw new Error(`No mark "${p.mark}" in the ${a.spec.set} scene (for ${name}).`);
      built.group.position.set(...mark.pos);
      built.group.rotation.y = mark.face ?? 0;
      a.scene.add(built.group);
      props[name] = { ...built, spec: p };
    }
    // the cast: his characters. Stand-ins are built here only until his <body>-poses.vox files are loaded instead.
    const cast = {};
    for (const [name, c] of Object.entries(lesson.stage.cast || {})) {
      const fig = (opts.figures && opts.figures[name]) || (c.cells ? voxFigure(THREE, c.cells, name, c.size ?? (/^child/.test(c.body) ? 0.8 : 1), false, c.poseCells, { halo: c.halo, glow }) : standIn(THREE, /^child/.test(c.body) ? 0.68 : 1, name));
      const mark = set.marks[c.mark];
      fig.group.position.set(...mark.pos);
      fig.group.rotation.y = mark.face ?? 0;
      scene.add(fig.group); glowFigure(THREE, fig, c.glow);
      cast[name] = { ...fig, spec: c, home: c.mark, marks: set.marks, solids: set.solids };
    }
    // people in an away scene (`stage.away.<name>.cast`): his characters there, on that scene's marks (`lie: true` lies down)
    for (const a of Object.values(away)) for (const [name, c] of Object.entries(a.spec.cast || {})) {
      const fig = c.cells ? voxFigure(THREE, c.cells, name, c.size ?? (/^child/.test(c.body) ? 0.8 : 1), c.lie, c.poseCells, { halo: c.halo, glow }) : standIn(THREE, /^child/.test(c.body) ? 0.68 : 1, name);
      a.scene.add(fig.group); glowFigure(THREE, fig, c.glow);
      cast[name] = { ...fig, spec: c, home: c.mark, marks: a.set.marks, solids: a.set.solids };
    }

    // the parts a cue can turn on: "wreath.candle1", "window.dawn"
    const parts = {};
    for (const [name, p] of Object.entries(props)) for (const [k, v] of Object.entries(p.parts || {})) parts[`${name}.${k}`] = v;
    for (const [k, v] of Object.entries(set.parts || {})) parts[k] = v;
    for (const a of Object.values(away)) for (const [k, v] of Object.entries(a.set.parts || {})) parts[k] = v;

    function shot(name, where = set) {
      if (where !== set) return where.shots[name] || Object.values(where.shots)[0];
      if (set.shots[name]) return set.shots[name];
      throw new Error(`No camera shot "${name}" in this set.`);
    }

    const WAYS = new WeakMap(); // each walk cue's way, per person (walkWay)
    /** Where each actor is at time t, and its pose: walks are worked out from their cues, in order. */
    function actorAt(name, t) {
      const a = cast[name];
      const M = a.marks;
      let pos = M[a.home].pos.slice(), face = M[a.home].face ?? 0, pose = a.spec.pose || "stand", prev = pose, poseAt = -9, walk = null;
      let tilt = 0, tiltFrom = 0, tiltAt = -9;
      for (const c of tl.cues) {
        if (c.t > t) break;
        const v = c[name];
        if (v == null) continue;
        if (typeof v === "string") { prev = pose; pose = v; poseAt = c.t; continue; }
        if (v.pose) { prev = pose; pose = v.pose; poseAt = c.t; }
        if (v.tilt != null) { tiltFrom = tilt; tilt = v.tilt; tiltAt = c.t; }
        else if (v.walk && tilt !== 0) { tiltFrom = tilt; tilt = 0; tiltAt = c.t; }
        if (v.walk) {
          const to = M[v.walk], from = pos;
          // straight there, or round the set's furniture when it's in the way (walkWay; worked out once for each cue)
          let ways = WAYS.get(c); if (!ways) WAYS.set(c, ways = {});
          const way = ways[name] || (ways[name] = walkWay(from, to.pos, a.solids));
          const dist = way.reduce((n, p, i) => n + Math.hypot(p[0] - (i ? way[i - 1][0] : from[0]), p[1] - (i ? way[i - 1][1] : from[2])), 0);
          const dur = dist / (v.speed ?? 0.85);
          const k = clamp((t - c.t) / dur);
          const last = way.length > 1 ? way[way.length - 2] : [from[0], from[2]];
          const heading = Math.atan2(to.pos[0] - last[0], to.pos[2] - last[1]);
          if (k < 1) {
            walk = { phase: (t - c.t) * 6.5 };
            if (way.length === 1) { face = heading; pos = [lerp(from[0], to.pos[0], k), 0, lerp(from[2], to.pos[2], k)]; }
            else { const w = walkAlong(from, way, k); face = w.heading; pos = w.pos; }
          }
          else { pos = to.pos.slice(); face = to.face ?? heading; }
        }
      }
      return { pos, face, pose, prev, poseAt, walk, tilt: lerp(tiltFrom, tilt, smooth((t - tiltAt) / 0.45)) };
    }

    /** Everything that depends on t (and only on t). */
    function state(t) {
      const st = { t, camFrom: null, camTo: null, camK: 1, shown: {}, on: {}, placed: {}, written: {}, pictures: {}, holds: {}, card: null, section: null, ask: null };
      let camPrev = null, camCur = null;
      for (const c of tl.cues) {
        if (c.t > t) break;
        if (c.camera) { camPrev = camCur; camCur = c; }
        if (c.go) { st.place = c.go === "home" ? null : c.go; st.placeAt = c.t; }
        if (c.show) for (const n of [].concat(c.show)) st.shown[n] = c.t;
        if (c.hide) for (const n of [].concat(c.hide)) st.shown[n] = -c.t;
        if (c.light) for (const n of [].concat(c.light)) st.on[n] = c.t;          // one part, or a list of them
        // `holds: { bread: kid }`: the thing (a prop, or one a set offers as `held`) stays in that person's hand (his
        // #00FF00 voxel in a hold pose) until `holds: { bread: none }`
        // #00FF00 voxel in a hold pose) until `holds: { bread: none }`; handed to someone else, it goes over hand to hand
        if (c.holds) for (const [thing, who] of Object.entries(c.holds)) st.holds[thing] = { who: who === "none" ? null : who, from: st.holds[thing]?.who ?? null, at: c.t };
        if (c.unlight) for (const n of [].concat(c.unlight)) delete st.on[n];
        if (c.place) st.placed[c.place] = c.t;
        if (c.write) st.written[c.write] = { t: c.t, text: c.text };
        if (c.picture) st.pictures[c.picture] = { image: c.image, t: c.t };
        if (c.card) st.card = c.card === "none" ? { off: c.t, was: st.card }
          : typeof c.card === "object" ? { kind: "image", ...c.card, at: c.t, from: c.from } : { kind: c.card, at: c.t, from: c.from };
      }
      st.camTo = camCur ? camCur.camera : "wide";
      st.camFrom = camPrev ? camPrev.camera : st.camTo;
      st.camK = camCur ? smooth((t - camCur.t) / (camCur.ease ?? (camPrev ? 1.4 : 0.01))) : 1;
      // a cut to another place: no easing from a shot that was somewhere else
      if (st.placeAt != null && camCur && camCur.t < st.placeAt) { st.camTo = st.place ? "" : st.camTo; st.camFrom = st.camTo; st.camK = 1; }
      else if (st.placeAt != null && camPrev && camPrev.t < st.placeAt) { st.camFrom = st.camTo; st.camK = 1; }
      st.section = tl.sections.find((s) => t >= s.t0 && t < s.t1) || tl.sections[tl.sections.length - 1];
      st.ask = st.section.ask || null;
      return st;
    }

    const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
    const faceCam = (o, rootScene) => {
      o.quaternion.copy(camera.quaternion);
      if (o.parent && o.parent !== rootScene) { o.parent.getWorldQuaternion(tmpQ); o.quaternion.premultiply(tmpQ.invert()); }
    };
    function update(t, idle = t) {
      const st = state(t);
      // camera: ease from the last shot to this one
      const here = st.place ? away[st.place] : null;
      active = here ? here.scene : scene;
      const A = shot(st.camFrom, here ? here.set : set), B = shot(st.camTo, here ? here.set : set), k = st.camK;
      camera.position.copy(tmpA.fromArray(A.pos).lerp(tmpB.fromArray(B.pos), k));
      const look = tmpA.fromArray(A.look).lerp(tmpB.fromArray(B.look), k);
      // a slow drift so held shots breathe (a pure function of t)
      camera.position.x += Math.sin(t * 0.21) * 0.03; camera.position.y += Math.sin(t * 0.17) * 0.015;
      camera.lookAt(look);
      // props appearing (a little pop) or hidden, pieces placed, the board written, pictures shown
      for (const [name, p] of Object.entries(props)) {
        const at = st.shown[name];
        if (p.spec.hidden) {
          const k = at != null && at >= 0 ? clamp((t - at) / 0.6) : 0;
          p.group.visible = k > 0;
          p.group.scale.setScalar(0.3 + 0.7 * smooth(k) + Math.sin(k * Math.PI) * 0.15);
        } else p.group.visible = !(at != null && at < 0);
        if (p.places) for (const [k, pl] of Object.entries(p.places)) {
          const when = st.placed[`${name}.${k}`];
          pl.set(p.spec.start === "empty" ? (when != null ? clamp((t - when) / 0.5) : 0) : 1);
        }
        if (p.write) { const w = st.written[name]; p.write(w ? w.text : "", w ? clamp((t - w.t - 0.2) / (w.text.length / 22)) : 0); }
        if (p.picture) { const pc = st.pictures[name] || (p.spec.image ? { image: p.spec.image, t: -9 } : null); p.picture(pc ? images[pc.image] || null : null, pc ? pc.image : null); }
        if (p.tick) p.tick(t, idle);
      }
      // parts switched on (candles, dawn light…), each with its own fade
      for (const [key, part] of Object.entries(parts)) part.set(st.on[key] != null ? clamp((t - st.on[key]) / (part.fade ?? 0.5)) : 0, idle);
      // people: hidden ones pop in when shown
      for (const [name, a] of Object.entries(cast)) {
        const at = st.shown[name];
        let vis = 1;
        if (a.spec.hidden) vis = at != null && at >= 0 ? clamp((t - at) / 0.45) : 0;
        else if (at != null && at < 0) vis = 0;
        a.group.visible = vis > 0;
        const s = actorAt(name, t);
        a.group.position.set(s.pos[0], s.pos[1] ?? 0, s.pos[2]);
        a.group.rotation.order = "YXZ";
        a.group.rotation.y = s.face;
        a.group.rotation.x = s.tilt || 0;
        a.group.scale.setScalar(vis < 1 ? 0.5 + 0.5 * smooth(vis) : 1);
        a.pose(s.pose, clamp((t - s.poseAt) / 0.35), s.walk, idle, s.prev);
        if (a.censer) (a.smoke ??= smoke(THREE, a)).tick(t);          // incense from his censer
      }
      // glows always face the camera
      scene.traverse((o) => { if (o.userData.billboard) faceCam(o, scene); });
      if (set.tick) set.tick(t, idle);
      if (here) {
        here.scene.traverse((o) => { if (o.userData.billboard) faceCam(o, here.scene); });
        if (here.set.tick) here.set.tick(t, idle, t - st.placeAt);
      }
      for (const [thing, h] of Object.entries(st.holds)) {
        const obj = props[thing]?.group ?? (here ? here.set.held?.[thing] : null) ?? set.held?.[thing];
        if (!obj?.parent || !h.who || !cast[h.who]?.hand) continue;
        const on = onHand(obj, cast[h.who], tmpA), k = smooth((t - h.at) / 0.8);
        if (h.from && cast[h.from]?.hand && k < 1) on.lerp(onHand(obj, cast[h.from], tmpB), 1 - k).y += Math.sin(k * Math.PI) * 0.12;
        obj.position.copy(obj.parent.worldToLocal(on));
      }
      return st;
    }

    /** Where a held thing goes: on top of that person's hand voxel, its back at the hand's middle (so it rests on the hand
     *  in front of the body, not through it), turned the way the person faces. */
    function onHand(obj, a, out) {
      if (!obj.userData.box) { const q = obj.quaternion.clone(); obj.quaternion.identity(); obj.updateMatrixWorld(true); obj.userData.box = new THREE.Box3().setFromObject(obj).getSize(new THREE.Vector3()); obj.quaternion.copy(q); }
      const b = obj.userData.box, V = a.hand.userData.V ?? 0.15;
      a.group.updateMatrixWorld(true);
      obj.quaternion.copy(a.group.getWorldQuaternion(new THREE.Quaternion()));
      return a.hand.localToWorld(out.set(0, V / 2 + b.y / 2, b.z / 2));
    }

    /** What a tap can hit: "wreath.candle1" → its (generous) hit box. */
    function target(key) {
      const [prop, part] = key.split(".");
      return props[prop] && props[prop].hits && props[prop].hits[part];
    }
    /** A point in the scene for the overlay: where to draw a label or a hint ring. */
    function anchor(key) {
      if (cast[key]) return cast[key].head.getWorldPosition(new THREE.Vector3());
      const [prop, part] = key.split(".");
      const spot = props[prop] && props[prop].spots && props[prop].spots[part];
      if (spot) return spot.getWorldPosition(new THREE.Vector3());
      const hit = target(key);
      if (hit) return hit.getWorldPosition(new THREE.Vector3());
      return null;
    }

    /**
     * Who walks or stands inside someone or something (his rule, as in his games: nobody overlaps). Steps through the
     * whole lesson and returns [{ t, a, b, place }]: each pair once, with the first time it happens. People are their
     * visible blocks; props too (lights and glows don't count); furniture drawn by a set is its `solids`
     * ([x, z, width, depth, height], named by `solidNames`). A lying figure (the Child in the manger) and pairs in
     * `stage.touch` ([["mary", "baby"]]) may touch.
     */
    function collisions(step = 0.25, margin = 0.01) {
      const B = (o) => {
        const box = new THREE.Box3(), b = new THREE.Box3();
        o.updateMatrixWorld(true);
        o.traverse((m) => {
          if (!m.isMesh || !m.visible || m.userData.billboard || m.userData.ignoreBounds || !m.material || m.material.visible === false || m.material.transparent || m.material.isShaderMaterial) return;
          let p = m; while (p) { if (!p.visible) return; p = p.parent; }
          if (m.isInstancedMesh) {                                   // every block, not just the first
            if (!m.userData.localBox) {
              const lb = new THREE.Box3(), one = new THREE.Box3(), mm = new THREE.Matrix4();
              if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
              for (let k = 0; k < m.count; k++) { m.getMatrixAt(k, mm); one.copy(m.geometry.boundingBox).applyMatrix4(mm); lb.union(one); }
              m.userData.localBox = lb;
            }
            b.copy(m.userData.localBox).applyMatrix4(m.matrixWorld);
          } else b.setFromObject(m);
          box.union(b);
        });
        return box.isEmpty() ? null : box.expandByScalar(-margin);
      };
      const touch = new Set((lesson.stage.touch || []).map((p) => [...p].sort().join("|")));
      const places = [[null, scene, set], ...Object.entries(away).map(([n, a]) => [n, a.scene, a.set])];
      const found = new Map(), end = tl.sections.length ? tl.sections[tl.sections.length - 1].t1 : 0;
      for (let t = 0; t <= end; t += step) {
        update(t, t);
        for (const [place, sc, st] of places) {
          const things = [];
          for (const [n, a] of Object.entries(cast)) if (a.group.parent === sc && a.group.visible && !a.spec.lie && !/lying/.test(a.spec.figure || "")) {
            // a person is a circle on the floor (his blocks' width, not the box around them when turned)
            if (a.r == null) { const rot = a.group.rotation.y; a.group.rotation.y = 0; const lb = B(a.group); a.group.rotation.y = rot;
              a.r = lb ? Math.max(lb.max.x - lb.min.x, lb.max.z - lb.min.z) / 2 * 0.95 + 0.03 : 0.3; }
            const b = B(a.group); if (b) things.push({ n, b, person: true, x: a.group.position.x, z: a.group.position.z, r: a.r });
          }
          // a prop made of things standing apart (a flock) lists them as `pieces`: each is checked on its own
          for (const [n, p] of Object.entries(props)) if (p.group.parent === sc && p.group.visible) for (const o of (p.group.updateMatrixWorld(true), p.pieces || [p.group])) { const b = B(o); if (b) things.push({ n, b }); }
          (st.solids || []).forEach(([x, z, w, d, h], i) => things.push({ n: (st.solidNames || [])[i] || `furniture ${i + 1}`,
            b: new THREE.Box3(new THREE.Vector3(x - w / 2, 0, z - d / 2), new THREE.Vector3(x + w / 2, h, z + d / 2)).expandByScalar(-margin) }));
          for (let i = 0; i < things.length; i++) for (let j = i + 1; j < things.length; j++) {
            const A = things[i], C = things[j];
            if (!A.person && !C.person) continue;
            const key = [A.n, C.n].sort().join("|");
            if (touch.has(key) || found.has(key)) continue;
            const hitCircle = (P, Q) => {                                  // a person against a person, or against a box
              if (Q.person) return Math.hypot(P.x - Q.x, P.z - Q.z) < P.r + Q.r;
              if (P.b.min.y > Q.b.max.y || P.b.max.y < Q.b.min.y) return false;
              const cx = Math.max(Q.b.min.x, Math.min(P.x, Q.b.max.x)), cz = Math.max(Q.b.min.z, Math.min(P.z, Q.b.max.z));
              return Math.hypot(P.x - cx, P.z - cz) < P.r;
            };
            if (!(A.person ? hitCircle(A, C) : hitCircle(C, A))) continue;
            found.set(key, { t: Math.round(t * 10) / 10, a: A.n, b: C.n, place: place || "home" });
          }
        }
      }
      return [...found.values()];
    }

    return { THREE, get scene() { return active; }, home: scene, away, camera, timeline: tl, update, state, target, anchor, cast, props, glowMats, images, collisions };
  }

  // ───────── 4. a stand-in person (until his <body>-poses.vox is loaded) ─────────
  // A plain grey mannequin built from voxels, the size of his characters, with his pose frames' names. His file swaps
  // whole frames (stand = 1, walk = 2 and 3 in turn, … point = 10); the stand-in eases between them instead.
  function standIn(THREE, scale, name) {
    const V = 0.062 * scale;
    const group = new THREE.Group();
    const body = new Vox(), lArm = new Vox(), rArm = new Vox(), head = new Vox(), lLeg = new Vox(), rLeg = new Vox();
    const grey = tint("#8c97a3", 0.06), dark = tint("#5d6670", 0.06), light = tint("#c5ccd4", 0.04);
    // feet at y=0; 28 voxels tall at scale 1 (about 1.74 m)
    lLeg.box(-3, -12, -1, -1, -1, 1, dark); rLeg.box(1, -12, -1, 3, -1, 1, dark);
    body.box(-3, 0, -2, 3, 9, 2, grey);
    body.box(-1, 10, -1, 1, 10, 1, light);
    head.box(-3, 0, -3, 3, 5, 3, light);
    head.set(-1, 3, 3, "#2a2f36"); head.set(1, 3, 3, "#2a2f36");
    lArm.box(-1, -10, -1, 0, 0, 0, grey); rArm.box(0, -10, -1, 1, 0, 0, grey);
    const hips = new THREE.Group(); group.add(hips);                 // everything above the legs hangs from the hips
    const part = (vx, parent, x, y) => { const g = new THREE.Group(); g.add(vx.mesh(THREE, V)); g.position.set(x * V, y * V, 0); parent.add(g); return g; };
    hips.position.y = 12 * V;
    const torso = new THREE.Group(); hips.add(torso);
    const bodyG = part(body, torso, 0, 0);
    const legL = part(lLeg, hips, 0, 0), legR = part(rLeg, hips, 0, 0);
    const armL = part(lArm, torso, -4, 9), armR = part(rArm, torso, 4, 9);
    const headG = part(head, torso, 0, 11);
    const headTop = new THREE.Object3D(); headTop.position.set(0, 7 * V, 0); headG.add(headTop);
    // each pose: [right arm x, right arm z], [left arm x, left arm z], lean forward, hips down (voxels), legs x
    const P = (idle) => ({
      stand: [[0, -0.06], [0, 0.06], 0, 0, 0],
      point: [[-1.0, 0.8], [0, 0.06], 0, 0, 0],
      wave: [[-2.6, 0.35 + Math.sin(idle * 7) * 0.35], [0, 0.06], 0, 0, 0],
      reach: [[-2.0, 0.1], [-0.3, 0.06], 0.12, 0, 0],
      peek: [[-2.5, 0.95], [0, 0.06], 0.28, 0, 0],
      hold: [[-1.25, 0.2], [-1.25, -0.2], 0, 0, 0],
      sit: [[-0.6, -0.1], [-0.6, 0.1], 0, 10.5, -Math.PI / 2],
      kneel: [[-0.25, -0.06], [-0.25, 0.06], 0, 5.5, 1.15],
    });
    function pose(name, k, walk, idle, prev) {
      const all = P(idle), A = all[prev] || all.stand, B = all[name] || all.stand, e = smooth(k);
      const L = (i, j) => lerp(j == null ? A[i] : A[i][j], j == null ? B[i] : B[i][j], e);
      const breathe = Math.sin(idle * 1.9 + scale * 3) * 0.012;
      bodyG.scale.y = 1 + breathe;
      armR.rotation.x = L(0, 0); armR.rotation.z = L(0, 1);
      armL.rotation.x = L(1, 0); armL.rotation.z = L(1, 1);
      torso.rotation.x = L(2);
      hips.position.y = (12 - L(3)) * V;
      legL.rotation.x = legR.rotation.x = L(4);
      if (name === "kneel") legR.rotation.x = lerp(A[4], 0.25, e);         // one knee up
      if (walk) {                                                        // frames 2 and 3, in turn
        const s = Math.sin(walk.phase) * 0.5;
        legL.rotation.x = s; legR.rotation.x = -s;
        armL.rotation.x = -s * 0.9; if (name === "stand") armR.rotation.x = s * 0.9;
      }
    }
    return { group, pose, head: headTop, standIn: true, label: name };
  }

  // ───────── 4b. his own character, from one of his idle .vox files (until his <body>-poses.vox has every pose) ─────────
  // `cells`: his idle's frames, each [[x, y, z, "#color"]] (y up, centered, standing on y = 0, facing +z), already in
  // the lesson's look. It plays its two idle frames; walking bobs it along. His other poses come with his poses file.
  const FIG_V = 0.15;                                                   // one of his voxels: a grown-up (8 tall) is 1.2 high
  // His models are 8 blocks tall; one made at double detail (16 tall, like Mary holding Jesus) is drawn at half the
  // block size, so everyone stands the same height. `poses` ({ walk, kneel }: his walk and kneel models' frames) are
  // shown while walking and for the kneel/pray pose.
  // `glow: "#ffe7a8"` on a cast member: their whole body gives off that light (the Child in the manger)
  function glowFigure(THREE, fig, color) {
    if (!color) return;
    fig.group.traverse((o) => { if (o.isMesh && o.material?.emissive) { o.material.emissive = new THREE.Color(color); o.material.emissiveIntensity = 0.3; } });
    const l = new THREE.PointLight(color, 0.9, 1.6, 2); l.position.y = 0.25; fig.group.add(l);
  }

  function voxFigure(THREE, cells, name, size = 1, lie = false, poses = {}, opts = {}) {
    const frames = (Array.isArray(cells[0]?.[0]) ? cells : [cells]).filter((f) => f.length);
    const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
    const tall = Math.max(...frames[0].map((c) => c[1])) + 0.5;
    const V = FIG_V * size * (tall > 12 ? 8 / Math.round(tall / 8) / 8 : 1), geo = new THREE.BoxGeometry(V, V, V), m4 = new THREE.Matrix4(), col = new THREE.Color();
    const torsoZs = lie ? frames[0].filter((c) => c[1] <= 3.0).map((c) => c[2]) : [];
    const lieMinZ = lie ? (torsoZs.length ? Math.min(...torsoZs) : Math.min(...frames[0].map((c) => c[2]))) : -Infinity;
    const haloCol = opts.halo === true ? "#ffd75e" : typeof opts.halo === "string" ? opts.halo.toLowerCase() : null;
    let haloGlowAdded = false;
    const build = (f0, i) => {
      // his #00FF00 voxel is the hand: drawn in the skin color three.mjs gives it (c[4]), else the nearest other voxel's
      const isHand = (c) => String(c[3]).toLowerCase() === HAND, hand = f0.filter(isHand), rest = f0.filter((c) => !isHand(c));
      const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
      let f = hand.length ? [...rest, ...hand.map((h) => [h[0], h[1], h[2], h[4] ?? rest.reduce((a, c) => (d2(c, h) < d2(a, h) ? c : a))[3]])] : rest;
      if (lie) {
        const occ = new Set(f.filter((c) => c[2] >= lieMinZ).map((c) => `${c[0]}|${c[1]}|${c[2]}`));
        const flat = [];
        for (const c of f) {
          if (c[2] >= lieMinZ) { flat.push(c); continue; }
          const k = `${c[0]}|${c[1]}|${lieMinZ}`;
          if (!occ.has(k)) { occ.add(k); flat.push([c[0], c[1], lieMinZ, c[3], c[4], c[5]]); }
        }
        f = flat;
      }
      const haloCells = haloCol ? f.filter((c) => String(c[3]).toLowerCase() === haloCol) : [];
      const bodyCells = haloCells.length ? f.filter((c) => String(c[3]).toLowerCase() !== haloCol) : f;
      const drawCells = bodyCells.length ? bodyCells : f;
      const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: 0xffffff }), drawCells.length);
      if (hand.length) mesh.userData.hand = [0, 1, 2].map((k) => hand.reduce((a, c) => a + c[k], 0) / hand.length * V);
      const cen = f0.find((c) => c[5] === 1);                         // his censer voxel (three.mjs marks it): the smoke's source
      if (cen) mesh.userData.censer = [cen[0] * V, (cen[1] + 0.6) * V, cen[2] * V];
      drawCells.forEach(([x, y, z, c], j) => { m4.makeTranslation(x * V, y * V, z * V); mesh.setMatrixAt(j, m4); mesh.setColorAt(j, col.set(c)); });
      mesh.castShadow = true; mesh.receiveShadow = true; mesh.visible = i === 0; body.add(mesh);
      if (haloCells.length && bodyCells.length) {
        const hMesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({
          color: 0xffffff, transparent: true, opacity: 0.44, emissive: new THREE.Color(haloCol), emissiveIntensity: 0.95, depthWrite: false,
        }), haloCells.length);
        haloCells.forEach(([x, y, z, c], j) => { m4.makeTranslation(x * V, y * V, z * V); hMesh.setMatrixAt(j, m4); hMesh.setColorAt(j, col.set(c)); });
        hMesh.instanceMatrix.needsUpdate = true;
        if (hMesh.instanceColor) hMesh.instanceColor.needsUpdate = true;
        hMesh.castShadow = false; hMesh.receiveShadow = false; hMesh.renderOrder = 2; hMesh.userData.ignoreBounds = true;
        mesh.add(hMesh);
        if (!haloGlowAdded) {
          haloGlowAdded = true;
          const center = [0, 1, 2].map((k) => haloCells.reduce((s, c) => s + c[k], 0) / haloCells.length * V);
          const hl = new THREE.PointLight(haloCol, 1.0, 2.8, 1.6); hl.position.set(...center); body.add(hl);
          if (opts.glow) {
            const hg = opts.glow(haloCol, 1.15);
            hg.material.uniforms.amt.value = 0.52;
            hg.position.set(...center);
            hg.renderOrder = 1;
            body.add(hg);
          }
        }
      }
      return mesh;
    };
    const meshes = frames.map(build);
    const extra = {};
    let sheetIds = SHEET;
    for (const [k, list] of Object.entries(poses || {})) {
      const fr = (Array.isArray(list?.[0]?.[0]) ? list : [list]).filter((f) => f?.length);
      if (k === "sheet") { const { L, ids } = sheetFrames(list); extra.sheet = L.map((f) => (f?.length ? build(f, 1) : null)); sheetIds = ids; continue; }   // frame numbers matter here
      if (fr.length) extra[k] = fr.map((f) => build(f, 1));
    }
    const all = [...meshes, ...Object.values(extra).flat().filter(Boolean)];
    if (lie) {                                                          // lying on his back, head toward -z (back hair squished flush with torso)
      body.rotation.x = -Math.PI / 2; body.position.y = (-lieMinZ + 0.5) * V;
    }
    const top = Math.max(...frames[0].map((c) => c[1])) + 0.5;
    const head = new THREE.Object3D(); head.position.y = top * V; group.add(head);
    const handSpot = new THREE.Object3D(); handSpot.userData.V = V; body.add(handSpot);          // his #00FF00 voxel in a hold pose: held things go here
    function pose(poseName, k, walk, idle) {
      // walking: his walk frames in step (else the idle, bobbing); kneel or pray: his kneel model; else his idle
      // his poses file has them all: each pose its frames (SHEET), the hand where he painted it
      if (extra.sheet) {
        const S = sheetIds, ids = (walk ? S.walk : S[poseName] || S.stand).filter((k) => extra.sheet[k]);
        const k = walk ? Math.floor(walk.phase / Math.PI) % ids.length : Math.floor(idle / 0.6) % ids.length;
        const m = extra.sheet[ids[k]] ?? extra.sheet[0] ?? meshes[0];
        all.forEach((x) => { x.visible = false; }); m.visible = true;
        if (m.userData.hand) handSpot.position.set(...m.userData.hand);
        if (!lie) body.position.y = 0;
        return;
      }
      const set = walk && extra.walk ? extra.walk
        : !walk && (poseName === "kneel" || poseName === "pray") && extra.kneel ? extra.kneel
        : !walk && (poseName === "bless" || poseName === "pour") && extra.bless ? extra.bless
        : meshes;
      const f = walk && set === extra.walk ? Math.floor(walk.phase / Math.PI) % set.length
        : set === extra.bless ? Math.floor(idle / 0.28) % set.length
        : walk ? 0 : Math.floor(idle / 0.6) % set.length;
      all.forEach((m) => { m.visible = false; }); set[f].visible = true;
      if (!lie) body.position.y = walk && set !== extra.walk ? Math.abs(Math.sin(walk.phase)) * V * 0.8 : 0;
    }
    // incense: the middle of where his censer swings, in the body's own space (one steady column, not one per swing)
    const cens = meshes.map((m) => m.userData.censer).filter(Boolean);
    const censer = cens.length ? new THREE.Vector3(...[0, 1, 2].map((k) => cens.reduce((a, c) => a + c[k], 0) / cens.length)) : null;
    return { group, pose, head, hand: handSpot, standIn: false, label: name, censer, V };
  }

  // Incense smoke (like the Candle Rack game's): soft gray-white puffs rise from a censer, spread and fade. Worked out from
  // the clock alone (puff i is born every 0.13 s and lives 2.6 s), so a video frame at any time is always the same.
  let smokeTex = null;
  function smoke(THREE, a) {
    if (!smokeTex) {
      const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d");
      const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(245,245,250,.9)"); gr.addColorStop(0.5, "rgba(225,225,235,.45)"); gr.addColorStop(1, "rgba(220,220,230,0)");
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64); smokeTex = new THREE.CanvasTexture(c);
    }
    const N = 20, EVERY = 0.13, LIFE = N * EVERY, u = a.V;   // u: one voxel of this figure, in meters
    const puffs = Array.from({ length: N }, () => new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0 })));
    const at = new THREE.Vector3();
    return {
      tick(t) {
        const parent = a.group.parent;
        for (const s of puffs) if (s.parent !== parent) parent?.add(s);
        a.group.updateMatrixWorld(true); at.copy(a.censer); a.group.children[0].localToWorld(at);
        for (let i = 0; i < N; i++) {
          const born = Math.floor((t - i * EVERY) / LIFE) * LIFE + i * EVERY, life = t - born, seed = (Math.floor(born / LIFE) * 7 + i * 13) % 6;
          const s = puffs[i];
          s.visible = a.group.visible && life >= 0;
          s.position.set(at.x + Math.sin(life * 2 + seed) * 0.3 * u * Math.min(1, life), at.y + life * 2.3 * u, at.z);
          const k = (0.55 + life * 0.8) * u; s.scale.set(k, k, 1);
          s.material.opacity = 0.85 * Math.max(0, 1 - life / LIFE);
        }
      },
    };
  }

  // ───────── the world outside a window (every room's window shows the same one) ─────────
  // outside(THREE, scene, { x, z, day }): behind a back wall at depth z (the window around x), rolling grass, hills, a
  // few trees, clouds and the sky; at night stars and a moon. Everything out there is unlit by the room (it only gets
  // brighter or darker with the time of day). Returns setDay(k): 0 night … 1 day (dawn on the way).
  function outside(THREE, scene, { x = 0, z = -2.6, day = 0 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const tinted = [];                                                  // materials that go dark at night
    const vox = (V, size, nightCol) => { const m = V.mesh(THREE, size, { shadow: false }); m.castShadow = false; m.receiveShadow = false;
      m.material = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }); tinted.push({ mat: m.material, night: new THREE.Color(nightCol) }); g.add(m); return m; };
    // the sky: a big dome-like backdrop
    const skyMat = new THREE.ShaderMaterial({
      uniforms: { day: { value: day } }, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `uniform float day; varying vec2 vUv;
        void main(){ float y = clamp((vUv.y - 0.25) / 0.75, 0.0, 1.0);
          vec3 nTop = vec3(0.03,0.04,0.14), nLow = vec3(0.10,0.11,0.30);
          vec3 aTop = vec3(0.32,0.36,0.66), aLow = vec3(1.0,0.66,0.45);
          vec3 dTop = vec3(0.30,0.56,0.92), dLow = vec3(0.70,0.86,0.98);
          vec3 night = mix(nLow, nTop, y), dawn = mix(aLow, aTop, pow(y, 0.8)), noon = mix(dLow, dTop, y);
          vec3 c = day < 0.5 ? mix(night, dawn, day * 2.0) : mix(dawn, noon, day * 2.0 - 1.0);
          gl_FragColor = vec4(c, 1.0); }`,
    });
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 26), skyMat); sky.position.set(0, 8, -18); g.add(sky);
    // stars and the moon
    const starMat = new THREE.MeshBasicMaterial({ color: "#fff6d8", transparent: true, fog: false });
    const starGeo = new THREE.BoxGeometry(0.09, 0.09, 0.09);
    for (let i = 0; i < 90; i++) { const st = new THREE.Mesh(starGeo, starMat); st.position.set((hash(i, 3, 1) - 0.5) * 34, 2.6 + hash(i, 8, 2) * 10, -17.5); st.scale.setScalar(0.6 + hash(i, 1, 9) * 0.9); g.add(st); }
    const moonMat = new THREE.MeshBasicMaterial({ color: "#f4f0d8", transparent: true, fog: false });
    const moon = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), moonMat); moon.position.set(-2.2, 6.4, -17.4); g.add(moon);
    const bite = new THREE.Mesh(new THREE.CircleGeometry(0.66, 24), skyMat); bite.position.set(-1.9, 6.6, -17.38); g.add(bite);   // a crescent
    const moonGlow = (() => { const mat = new THREE.ShaderMaterial({ uniforms: { amt: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv-0.5)*2.0; float a = pow(max(0.0,1.0-d),2.0)*0.35*amt; gl_FragColor = vec4(vec3(0.8,0.85,1.0)*a, a); }" });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat); m.position.set(-2.2, 6.4, -17.45); g.add(m); return mat; })();
    // clouds: soft white voxel puffs
    const clouds = new Vox();
    [[-9, 34, -2], [4, 40, 3], [16, 30, -1], [-20, 42, 1], [28, 38, 0]].forEach(([cx, cy], n) => {
      for (let i = -7; i <= 7; i++) for (let j = 0; j <= 3; j++) for (let k = -2; k <= 2; k++) {
        const r = (i * i) / 49 + ((j - 1) * (j - 1)) / 6 + (k * k) / 6;
        if (r <= 1 + (hash(i + n, j, k) - 0.5) * 0.4) clouds.set(cx + i, cy + j, k + n * 3, hash(i, j, k + n) < 0.5 ? "#ffffff" : "#eef2f8");
      }
    });
    const cm = vox(clouds, 0.25, "#3a4266"); cm.position.set(0, -4, -15);
    // the land: grass near, rolling hills behind, and a few trees
    const land = new Vox();
    for (let i = -40; i <= 40; i++) for (let k = -48; k <= -1; k++) {
      const hill = Math.max(0, Math.round(1.3 * Math.sin(i * 0.12 + 1.3) + 1.0 * Math.sin(i * 0.05 - 0.6) + (k < -40 ? (-40 - k) * 0.3 : 0) - 0.5));
      for (let y = 0; y <= hill; y++) land.set(i, y, k, y === hill ? (hash(i, y, k) < 0.5 ? "#5fa83e" : "#55993a") : "#4a8a34");
    }
    const lm = vox(land, 0.35, "#1e3050"); lm.position.set(0, -0.36, 0);
    const trees = new Vox();
    const tree = (tx, tz, h, r) => {
      for (let y = 0; y < h; y++) trees.set(tx, y, tz, "#6b4528");
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++)
        if (i * i + j * j * 1.2 + k * k <= r * r + 0.5) trees.set(tx + i, h + j, tz + k, hash(tx + i, j, tz + k) < 0.5 ? "#2f7a34" : "#3a8f3e");
    };
    [[-15, -38, 4, 2], [-6, -44, 5, 3], [4, -40, 4, 2], [12, -46, 5, 3], [19, -39, 4, 2], [-24, -45, 5, 3], [27, -44, 5, 3]].forEach((t) => tree(...t));
    const tm = vox(trees, 0.35, "#162640"); tm.position.set(0, -0.36, 0);
    function setDay(k) {
      skyMat.uniforms.day.value = k;
      const n = clamp(1 - k * 1.6);                                    // stars and moon fade out by morning
      starMat.opacity = n; moonMat.opacity = n; moonGlow.uniforms.amt.value = n;
      for (const t of tinted) t.mat.color.set("#ffffff").lerp(t.night, clamp(1 - k * 1.25));
    }
    setDay(day);
    return { setDay, group: g };
  }

  // ───────── 5. sets ─────────
  const SETS = {
    // A family prayer corner at night: plank floor, a window on the back wall, a table for the wreath, a lectern.
    "prayer-corner"(THREE, scene, opts = {}) {
      const box = (w, h, d, color, x, y, z, o = {}) => {
        const { cast, ...mo } = o;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
        m.position.set(x, y, z); m.castShadow = cast ?? true; m.receiveShadow = true; scene.add(m); return m;
      };
      // floor planks
      for (let i = 0; i < 24; i++) {
        const c = ["#6b4528", "#734b2b", "#5f3d23", "#7a5130"][i % 4];
        box(0.26, 0.04, 6, c, -3.1 + i * 0.27, -0.02, 0, { cast: false });
      }
      // walls: back wall with a window opening, left wall, a darker skirting
      const wall = "#d9c9b0", wx = 1.55, ww = 1.0, wy = 1.0, wh = 1.25;
      box(wx - ww / 2 + 3.2, 3.2, 0.12, wall, (-3.2 + wx - ww / 2) / 2, 1.6, -2.56);
      box(3.2 - (wx + ww / 2), 3.2, 0.12, wall, (wx + ww / 2 + 3.2) / 2, 1.6, -2.56);
      box(ww, wy, 0.12, wall, wx, wy / 2, -2.56);
      box(ww, 3.2 - wy - wh, 0.12, wall, wx, wy + wh + (3.2 - wy - wh) / 2, -2.56);
      box(0.12, 3.2, 5.2, "#cfbea4", -3.2, 1.6, 0);
      box(0.12, 3.2, 5.2, "#cfbea4", 3.2, 1.6, 0, { cast: false });
      box(6.4, 0.14, 0.05, "#4a2f1c", 0, 0.07, -2.49);
      box(0.05, 0.14, 5.2, "#4a2f1c", -3.13, 0.07, 0);
      // window frame, sill and the sky behind it (night that can turn to dawn)
      box(ww + 0.12, 0.08, 0.2, "#efe6d4", wx, wy - 0.02, -2.46);
      box(ww + 0.12, 0.06, 0.16, "#efe6d4", wx, wy + wh, -2.5);
      box(0.06, wh, 0.16, "#efe6d4", wx - ww / 2, wy + wh / 2, -2.5);
      box(0.06, wh, 0.16, "#efe6d4", wx + ww / 2, wy + wh / 2, -2.5);
      box(0.04, wh, 0.08, "#efe6d4", wx, wy + wh / 2, -2.52);
      box(ww, 0.04, 0.08, "#efe6d4", wx, wy + wh * 0.55, -2.52);
      const world = outside(THREE, scene, { x: wx, z: -2.62, day: opts.sky === "day" ? 1 : 0 });   // the same world in every window
      // table with an Advent-purple runner
      box(1.3, 0.06, 0.75, "#8a5a32", 0.2, 0.74, -1.45);
      for (const [x, z] of [[-0.38, -1.75], [0.78, -1.75], [-0.38, -1.15], [0.78, -1.15]]) box(0.06, 0.72, 0.06, "#6e4526", x, 0.36, z);
      box(0.42, 0.012, 0.8, "#5b2d86", 0.2, 0.776, -1.45, { cast: false });
      box(0.42, 0.25, 0.012, "#5b2d86", 0.2, 0.66, -1.06, { cast: false });
      // lectern with an open book
      // (lectern-high: about his chest, never his face; it stands clear of his shoulder)
      const LX = -1.35, LZ = -0.7, LH = 0.66;
      box(0.1, LH, 0.1, "#6e4526", LX, LH / 2, LZ);
      box(0.44, 0.05, 0.36, "#6e4526", LX, 0.03, LZ);
      const top = box(0.5, 0.05, 0.38, "#8a5a32", LX, LH + 0.04, LZ); top.rotation.x = 0.35;
      const page = (x) => { const p = box(0.2, 0.02, 0.27, "#f4ecd8", LX + x, LH + 0.08, LZ + 0.01); p.rotation.x = 0.35; p.rotation.z = x > 0 ? -0.05 : 0.05; };
      page(-0.105); page(0.105);
      const ribbon = box(0.015, 0.005, 0.2, "#b8262f", LX + 0.02, LH + 0.09, LZ + 0.13, { cast: false }); ribbon.rotation.x = 0.6;
      // a bookshelf on the left wall
      box(0.32, 1.5, 1.0, "#5c3a21", -2.96, 0.75, 0.9);
      const bookC = ["#2f5d8a", "#8c2f2f", "#d0a24a", "#3f6b3a", "#6a3d8a", "#c9c2b0"];
      for (let row = 0; row < 3; row++) {
        box(0.3, 0.03, 0.96, "#4a2f1c", -2.92, 0.32 + row * 0.42, 0.9);
        let z = 0.45;
        for (let i = 0; z < 1.32; i++) {
          const w = 0.05 + hash(i, row, 3) * 0.04, h = 0.22 + hash(row, i, 7) * 0.1;
          box(0.2, h, w, bookC[(i * 3 + row) % bookC.length], -2.88, 0.335 + row * 0.42 + h / 2, z, { cast: false });
          z += w + 0.008;
        }
      }
      // a wooden cross on the back wall, a round rug, a floor lamp
      box(0.07, 0.55, 0.04, "#7a4b28", -0.55, 2.05, -2.48); box(0.34, 0.07, 0.04, "#7a4b28", -0.55, 2.17, -2.48);
      const rug = new Vox();
      for (let x = -14; x <= 14; x++) for (let z = -9; z <= 9; z++) {
        const r = Math.hypot(x / 14, z / 9);
        if (r <= 1) rug.set(x, 0, z, r > 0.86 ? "#7d2f3f" : r > 0.7 ? "#e2c27a" : tint("#a8455a", 0.05));
      }
      const rugM = rug.mesh(THREE, 0.06, { shadow: false }); rugM.scale.y = 0.15; rugM.position.set(0.9, 0, 0.55); scene.add(rugM);
      box(0.05, 1.5, 0.05, "#2e2a26", 2.55, 0.75, -1.9); box(0.3, 0.05, 0.3, "#2e2a26", 2.55, 0.03, -1.9);
      box(0.42, 0.28, 0.42, "#f2d7a1", 2.55, 1.58, -1.9, { emissive: new THREE.Color("#a8742c"), cast: false });

      // light: warm lamp, a little moonlight through the window, soft fill
      scene.add(new THREE.HemisphereLight("#ffd9b8", "#2a1a2e", 0.42));
      const lamp = new THREE.PointLight("#ffc07a", 1.0, 6, 1.6); lamp.position.set(2.45, 1.55, -1.7); scene.add(lamp);
      const key = new THREE.DirectionalLight("#ffd2a0", 0.42);
      key.position.set(2.5, 3.2, 2.0); key.target.position.set(-0.6, 0.6, -1.2);
      key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
      Object.assign(key.shadow.camera, { left: -3.5, right: 3.5, top: 3.5, bottom: -3.5, near: 0.5, far: 10 });
      key.shadow.bias = -0.002; key.shadow.normalBias = 0.02;
      scene.add(key, key.target);
      const moon = new THREE.DirectionalLight("#8fa2ff", 0.18); moon.position.set(1.5, 2.5, -4); scene.add(moon);

      return {
        marks: {
          "lectern-side": { pos: [-2.1, 0, -0.9], face: 0.6 },
          rug: { pos: [1.15, 0, 0.75], face: -0.3 },
          "table-front": { pos: [1.1, 0, -0.6], face: -2.4 },
          table: { pos: [0.2, 0.78, -1.45] },
          window: { pos: [wx, wy + 0.82, -2.85] },
          icon: { pos: [0.22, 1.66, -2.49] },
          board: { pos: [2.62, 0, 0.35], face: -Math.PI / 2 },
          "board-side": { pos: [2.15, 0, -0.5], face: -0.75 },
          "class-a": { pos: [1.05, 0, 1.05], face: 1.9 },
          "class-b": { pos: [1.05, 0, 0.2], face: 1.38 },
        },
        shots: {
          wide: { pos: [0.7, 1.85, 3.7], look: [-0.3, 0.95, -1.1] },
          dad: { pos: [-0.95, 1.2, 1.55], look: [-1.8, 0.78, -0.8] },
          lectern: { pos: [-0.7, 1.3, 1.0], look: [-1.65, 0.72, -0.8] },
          window: { pos: [0.75, 1.35, 0.55], look: [1.5, 1.65, -2.6] },
          wreath: { pos: [-0.6, 1.5, 0.15], look: [0.2, 0.84, -1.45] },
          "wreath-close": { pos: [-0.2, 1.36, -0.3], look: [0.18, 0.93, -1.45] },
          end: { pos: [0.2, 2.15, 4.2], look: [-0.1, 0.9, -1.2] },
          icon: { pos: [0.1, 1.55, -0.85], look: [0.22, 1.5, -2.5] },
          class: { pos: [-0.2, 1.75, 2.4], look: [2.3, 0.75, 0.2] },
          board: { pos: [1.3, 1.45, -0.6], look: [2.62, 1.0, 0.65] },
        },
        parts: {
          "window.dawn": {
            fade: 2.5,
            set(k) { world.setDay(opts.sky === "day" ? 1 : k * 0.85); moon.color.set("#8fa2ff").lerp(new THREE.Color("#ffb38a"), k); moon.intensity = 0.18 + k * 0.35; },
          },
        },
        solids: [[0.2, -1.45, 1.3, 0.75, 0.78], [-1.35, -0.7, 0.44, 0.4, 0.75], [-2.96, 0.9, 0.32, 1.0, 1.5], [2.55, -1.9, 0.42, 0.42, 1.7]],
        solidNames: ["the table", "the lectern", "the bookshelf", "the lamp"],
        tick(t, idle) { lamp.intensity = 1.0 + Math.sin(idle * 2.3) * 0.02; },
      };
    },
  };

  // ───────── 6. props ─────────
  const PROPS = {
    // An Advent wreath: fir ring with berries, three purple candles and one rose one. candle1..4 can be lit, and
    // placed (`start: empty` leaves the four brass holders bare until a build question puts each candle in).
    "advent-wreath"(THREE, { glow, Vox, tint }) {
      const V = 0.026, group = new THREE.Group();
      const ring = new Vox();
      const R = 8.2, r = 2.6;
      for (let x = -12; x <= 12; x++) for (let z = -12; z <= 12; z++) for (let y = 0; y <= 5; y++) {
        if (Math.hypot(Math.hypot(x, z) - R, (y - 1.6) * 1.15) <= r) {
          const h = hash(x, y, z);
          ring.set(x, y, z, h < 0.06 ? "#d63a3a" : h < 0.4 ? "#1f6b34" : h < 0.7 ? "#2b8741" : "#175a2a");
        }
      }
      // a purple bow at the front
      ring.box(-2, 3, 10, 2, 4, 11, "#6a35a0"); ring.set(-3, 4, 11, "#7d45b8"); ring.set(3, 4, 11, "#7d45b8"); ring.box(-1, 1, 11, -1, 2, 11, "#6a35a0"); ring.box(1, 1, 11, 1, 2, 11, "#6a35a0");
      const angles = [-Math.PI * 0.25, -Math.PI * 0.75, Math.PI * 0.75, Math.PI * 0.25]; // candle1 front left, then round
      for (const a of angles) {                                          // a brass holder under each candle
        const cx = Math.round(Math.sin(a) * R), cz = Math.round(Math.cos(a) * R);
        ring.box(cx - 2, 3, cz - 2, cx + 1, 3, cz + 1, (x, y, z) => (hash(x, y, z) < 0.5 ? "#c9a24a" : "#b08a3a"));
        for (let x = cx - 2; x <= cx + 1; x++) for (let z = cz - 2; z <= cz + 1; z++) for (let y = 4; y <= 6; y++) ring.m.delete(`${x},${y},${z}`);
      }
      const ringM = ring.mesh(THREE, V); ringM.position.set(-0.5 * V, 0, -0.5 * V); group.add(ringM);
      const parts = {}, hits = {}, places = {}, spots = {};
      const colors = ["#6a2fa3", "#6a2fa3", "#e58fb5", "#6a2fa3"];
      angles.forEach((a, i) => {
        const cg = new THREE.Group();
        const c = new Vox();
        c.box(-1, 0, -1, 0, 8, 0, tint(colors[i], 0.05));
        c.set(-1, 9, -1, "#3a2a20");
        const cm = c.mesh(THREE, V); cg.add(cm);
        const baseY = 4 * V;
        cg.position.set(Math.sin(a) * R * V, baseY, Math.cos(a) * R * V);
        group.add(cg);
        places[`candle${i + 1}`] = {
          set(k) {                                                         // drops in from above with a little bounce
            cg.visible = k > 0.001;
            const e = smooth(k);
            cg.position.y = baseY + (1 - e) * 0.3 + Math.sin(clamp((k - 0.6) / 0.4) * Math.PI) * 0.025;
          },
        };
        // the flame: two voxels and a glow, and its light
        const flame = new THREE.Group();
        const outer = new THREE.Mesh(new THREE.BoxGeometry(V * 1.6, V * 3, V * 1.6), new THREE.MeshBasicMaterial({ color: "#ff9a2a" }));
        const inner = new THREE.Mesh(new THREE.BoxGeometry(V * 0.9, V * 1.8, V * 0.9), new THREE.MeshBasicMaterial({ color: "#fff4c2" }));
        outer.position.y = V * 11.6; inner.position.y = V * 11.2;
        const halo = glow("#ffb347", 0.5); halo.position.y = V * 11.8;
        flame.add(outer, inner, halo); flame.position.set(-0.5 * V, 0, -0.5 * V);
        cg.add(flame);
        const light = new THREE.PointLight("#ffa04a", 0, 2.2, 2); light.position.set(0, V * 12, 0); cg.add(light);
        // a hit box bigger than the candle, for small fingers
        const spot = new THREE.Object3D(); spot.position.set(cg.position.x, baseY + 0.14, cg.position.z); group.add(spot);
        spots[`candle${i + 1}`] = spot;                                    // where the candle stands, placed or not
        const hit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.42, 0.16), new THREE.MeshBasicMaterial({ visible: false }));
        hit.position.y = 0.14; cg.add(hit);
        hits[`candle${i + 1}`] = hit;
        parts[`candle${i + 1}`] = {
          fade: 0.45,
          set(k, idle) {
            flame.visible = k > 0.001;
            const f = 1 + Math.sin(idle * 13 + i) * 0.08 + Math.sin(idle * 7.3 + i * 2) * 0.06;
            flame.scale.set(k, k * f, k);
            halo.material.uniforms.amt.value = k * (0.85 + Math.sin(idle * 9 + i) * 0.1);
            light.intensity = k * 1.3 * f;
          },
        };
      });
      return { group, parts, hits, places, spots };
    },

    // The star of Bethlehem, seen through the window.
    "night-star"(THREE, { glow, Vox }) {
      const group = new THREE.Group();
      const s = new Vox();
      for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) {
        const a = Math.atan2(y, x), r = Math.hypot(x, y);
        const spike = 3.2 + 3.6 * Math.pow(Math.abs(Math.cos(a * 2.5)), 6);
        if (r <= spike) s.set(x, y, 0, r < 2 ? "#fffbe6" : "#ffd35c");
      }
      const m = s.mesh(THREE, 0.022, { mat: { emissive: new THREE.Color("#ffcf4a") }, shadow: false });
      group.add(m);
      const g = glow("#ffd77a", 1.0); g.position.z = 0.02; group.add(g);
      return { group, tick(t, idle) { m.rotation.z = Math.sin(idle * 0.6) * 0.06; g.material.uniforms.amt.value = 0.8 + Math.sin(idle * 2.1) * 0.15; } };
    },

    // A chalkboard on an easel, for "now you teach": `title` is chalked at the top; a teach question writes its answer.
    chalkboard(THREE, { makeCanvas, spec }) {
      const group = new THREE.Group(), bw = 1.1, bh = 0.72, by = 0.78;
      const wood = new THREE.MeshLambertMaterial({ color: "#7a4b28" });
      const add = (w, h, d, mat, x, y, z, rx = 0) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.rotation.x = rx;
        m.castShadow = true; m.receiveShadow = true; group.add(m); return m;
      };
      add(0.05, 1.72, 0.05, wood, -0.46, 0.86, 0.02); add(0.05, 1.72, 0.05, wood, 0.46, 0.86, 0.02);
      add(0.05, 1.7, 0.05, wood, 0, 0.8, -0.3, 0.33);
      add(bw + 0.14, 0.04, 0.1, wood, 0, by - 0.05, 0.08);
      add(bw + 0.08, bh + 0.08, 0.035, wood, 0, by + bh / 2, 0.05);
      const chalk = new THREE.MeshLambertMaterial({ color: "#f4efe2" });
      add(0.08, 0.018, 0.018, chalk, 0.3, by - 0.02, 0.1); add(0.06, 0.018, 0.018, chalk, 0.4, by - 0.02, 0.09);
      const W = 1024, H = Math.round(W * bh / bw), cv = makeCanvas(W, H), c = cv.getContext("2d");
      const tex = new THREE.CanvasTexture(cv); tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      const mat = new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#4a4a4a"), emissiveMap: tex });
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(bw, bh), mat);
      surf.position.set(0, by + bh / 2, 0.07); surf.receiveShadow = true; group.add(surf);
      const FONT = "'Baloo 2', 'Trebuchet MS', sans-serif";
      let drawn = null;
      function write(text, k) {
        const n = Math.round(text.length * clamp(k)), key = text.slice(0, n);
        if (key === drawn) return;
        drawn = key;
        c.fillStyle = "#24392d"; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 16; i++) {                                    // old chalk smudges
          c.fillStyle = `rgba(255,255,255,${0.025 + hash(i, 2, 3) * 0.03})`;
          c.beginPath(); c.ellipse(hash(i, 1, 1) * W, hash(i, 4, 2) * H, 60 + hash(i, 3, 3) * 150, 18 + hash(i, 5, 5) * 40, hash(i, 6, 6) * 3, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = "rgba(255,250,235,0.93)"; c.textAlign = "center"; c.textBaseline = "alphabetic";
        c.font = `800 104px ${FONT}`; c.fillText(spec.title || "", W / 2, 128);
        c.fillRect(W / 2 - 150, 146, 300, 6);
        c.textAlign = "left"; c.font = `800 70px ${FONT}`;
        const lines = [], sp = c.measureText(" ").width; let line = "";
        for (const word of text.split(" ")) { const tryL = line ? line + " " + word : word; if (line && c.measureText(tryL).width > W - 120) { lines.push(line); line = word; } else line = tryL; }
        if (line) lines.push(line);
        let left = n, y = 260, x = 60;
        for (const l of lines) {
          if (left <= 0) break;
          const part = l.slice(0, left); left -= l.length + 1;
          c.fillText(part, 60, y); x = 60 + c.measureText(part).width; y += 88;
        }
        if (n > 0 && n < text.length) { c.fillStyle = "#ffffff"; c.fillRect(x + 6, y - 88 - 34, 12, 34); }   // the chalk tip
        tex.needsUpdate = true;
      }
      write("", 0);
      return { group, write, hits: { surface: surf } };
    },

    // A framed picture on the wall: one of the lesson's real images (an icon, a painting, a photo).
    "picture-frame"(THREE, { makeCanvas, spec }) {
      const group = new THREE.Group(), w = spec.w ?? 0.44, h = spec.h ?? 0.56, b = 0.045;
      const gold = new THREE.MeshLambertMaterial({ color: "#c79a3e", emissive: new THREE.Color("#3a2810") });
      const add = (x, y, sx, sy) => { const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, 0.04), gold); m.position.set(x, y, 0.02); m.castShadow = true; group.add(m); };
      add(0, h / 2 + b / 2, w + 2 * b, b); add(0, -h / 2 - b / 2, w + 2 * b, b); add(-w / 2 - b / 2, 0, b, h); add(w / 2 + b / 2, 0, b, h);
      const cv = makeCanvas(400, Math.round(400 * h / w)), tex = new THREE.CanvasTexture(cv);
      tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
      const surf = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshLambertMaterial({ map: tex, emissive: new THREE.Color("#555555"), emissiveMap: tex }));
      surf.position.z = 0.015; group.add(surf);
      let last = undefined;
      function picture(img, name) {
        if (img === last) return;
        last = img; drawPicture(cv.getContext("2d"), cv.width, cv.height, img, name); tex.needsUpdate = true;
      }
      return { group, picture, hits: { picture: surf } };
    },
  };

  /** A real picture, cropped to fill w × h; until there is one, a plain card that says which picture goes here. */
  function drawPicture(c, w, h, img, name) {
    c.save();
    if (img && (img.naturalWidth || img.width)) {
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height, s = Math.max(w / iw, h / ih);
      c.drawImage(img, (w - iw * s) / 2, (h - ih * s) / 2, iw * s, ih * s);
    } else {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#2b2350"); g.addColorStop(1, "#5a3f78");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(255,240,210,0.55)"; c.lineWidth = Math.max(3, w / 90); c.setLineDash([w / 30, w / 45]);
      c.strokeRect(w * 0.06, h * 0.06, w * 0.88, h * 0.88); c.setLineDash([]);
      const cx = w / 2, cy = h * 0.4, r = Math.min(w, h) * 0.16;            // a little star over a stable roof
      c.fillStyle = "#ffd35c"; c.beginPath();
      for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.42 : r; c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      c.fill();
      c.fillStyle = "rgba(255,240,210,0.85)"; c.beginPath(); c.moveTo(w * 0.28, h * 0.68); c.lineTo(cx, h * 0.56); c.lineTo(w * 0.72, h * 0.68); c.closePath(); c.fill();
      c.fillRect(w * 0.33, h * 0.68, w * 0.34, h * 0.1);
      c.fillStyle = "#fff4e0"; c.textAlign = "center"; c.font = `800 ${Math.round(w / 9)}px Nunito, sans-serif`;
      c.fillText("Your picture", cx, h * 0.88);
    }
    c.restore();
  }

  root.LessonCore = { compile, buildStage, resolveAt, SETS, PROPS, Vox, POSES, drawPicture, outside, walkWay, walkAlong };
})(typeof window !== "undefined" ? window : globalThis);
