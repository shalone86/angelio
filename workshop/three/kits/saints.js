// The Saints lessons (saints-3d, Dec 2026): life stories in the saint's own world. Loaded after places-bible, christmas,
// life-of-jesus, risen, believe and how-we-live, whose places it wraps.
//   SETS["john-ephesus"]   a stone house in Ephesus by the sea, where old Saint John writes his Gospel. Marks: scroll (PROPS john-scroll), writer (on the
//                          stool: a `…-writing` figure), speaker, l1…l5 (friends listening). Shots: wide, desk, friends, ask.
//   SETS["john-supper"]    the Last Supper (last-supper) with everyone sitting on top of the cushions: `pose: sit`. Marks and shots as there.
//   SETS["john-race"]      the garden tomb (easter-garden) with marks for the run: far-1, far-2, john-tomb, peter-behind,
//                          peter-tomb. Shots: race, tomb, ask.
//   SETS["andrew-jordan"]  the bank of the Jordan. Marks: baptist, andrew, friend, pass-1, pass-2 (Jesus walking by), meet-1, meet-2, tell.
//                          Shots: bank, meet, ask.
//   SETS["saints-shore"]   the lake of Galilee (galilee-day) with a real hillside. Marks and shots as there.
//   SETS["patras"]         the shore at Patras in Greece: a white temple, Andrew's X-shaped cross. Marks: cross, preach, cross-side,
//                          g1…g6. Shots: wide, cross, ask.
//   SETS["thomas-road"]    the road to Judea (jericho-road). Marks: r1…r6. Shots: wide, brave, ask.
//   SETS["thomas-room"]    the locked room (apostles-room) with marks door, thomas, thomas-near, thomas-kneel. Shots: wide, meet, ask.
//   SETS["india-shore"]    the coast of India: coconut palms, a boat, a little church. Marks: church, thomas, give, king, poor-1…3, i1…i3.
//                          Shots: wide, story, church, ask.
//   SETS["tabor"]          the top of a high mountain: rock, clouds below it, fields and a lake far down (sky and clouds of mount-of-olives).
//                          Marks: jesus, moses, elijah, peter, james, john. Light: tabor.come (Moses and Elijah come in light), ascend.cloud.
//   SETS["santiago"]       the pilgrims' green before the cathedral of Saint James in Spain (church-green). Marks: stone (PROPS pilgrim-stone),
//                          james, w1…w4. Shots: wide, story, stone, ask.
//   SETS["bethany-home"]   Martha's house (nazareth-home). Marks: martha, martha-ask, jesus, sister. Shots: wide, ask.
//   SETS["bethany-road"]   the road where Martha met Jesus (fathers-house). Marks: door, martha, jesus, p1, p2. Shots: wide, meet, ask.
//   SETS["bethany-tomb"]   Lazarus's tomb (easter-garden by day, no crosses). Marks: jesus, martha, sister, lazarus-in, lazarus, f1, f2.
//                          Part tomb.stone. Shots: wide, close, ask.
//   SETS["bethany-supper"] the supper at Bethany (matthews-house without the coins). Everyone `pose: sit`. Marks: jesus, a2…a5, martha, basket (PROPS bread-basket, tap bread).
//   SETS["herod-hall"]     King Herod's hall: throne-hall with the king a step out from his throne.
//   SETS["egg-hall"]       the emperor's hall in Rome (throne-hall). Marks: emperor, mary, guard-l, guard-r, egg (PROPS red-egg). Held: egg;
//                          part egg.red turns it red (`still: true` for a second scene here: no part). Shots: wide, talk, egg, ask.
//   PROPS["santiago-cathedral"], ["pilgrim-stone"] (tap shell), ["red-egg"] (tap egg), ["gold-bag"] (held): as .vox on his checklist.
//   PROPS["andrew-cross"], ["greek-temple"], ["coconut-palm"], ["thomas-church"], ["john-scroll"]: as .vox on his checklist.
(function (root) {
  "use strict";
  const { SETS, PROPS, Vox } = root.LessonCore;
  const hash = (i, j = 0, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const pick = (list, i, j, k) => list[Math.floor(hash(i, j, k) * list.length)];
  const toward = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
  const at = (x, z, tx, tz, y = 0) => ({ pos: [x, y, z], face: toward(x, z, tx, tz) });
  const boxer = (THREE, into) => (w, h, d, color, x, y, z, o = {}) => {
    const { cast, recv, ry, rx, rz, ...mo } = o, m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color, ...mo }));
    m.position.set(x, y, z); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = cast ?? true; m.receiveShadow = recv ?? true; into.add(m); return m;
  };
  /** Only the blocks with a side showing, so a big model stays light on a phone. */
  const shell = (v) => { const out = new Vox(), has = (x, y, z) => v.m.has(`${x},${y},${z}`); for (const [x, y, z, c] of v.m.values()) if (!(has(x + 1, y, z) && has(x - 1, y, z) && has(x, y + 1, z) && has(x, y - 1, z) && has(x, y, z + 1) && has(x, y, z - 1))) out.set(x, y, z, c); return out; };
  /** A prop from its blocks. tap: { name, box: [w, h, d], at: [x, y, z] } is the part a child can tap. */
  const prop = (vox, size, tap) => {
    const P = (THREE, { spec } = {}) => {
      const group = new THREE.Group(), out = { group }, own = new Vox();
      for (const [x, y, z, c] of spec?.cells ?? []) own.set(x, y, z, c);        // his own drawing (Drawings checklist) wins, its middle where ours is
      if (own.m.size) { const at = (k) => { const v = [...own.m.values()].map((c) => c[k]); return [Math.min(...v), Math.max(...v)]; }, [xa, xb] = at(0), [ya] = at(1), [za, zb] = at(2), mid = [Math.round((xa + xb) / 2), Math.round((za + zb) / 2)], cells = [...own.m.values()]; own.m.clear(); for (const [x, y, z, c] of cells) own.set(x - mid[0], y - ya, z - mid[1], c); }
      group.add(shell(own.m.size ? own : vox()).mesh(THREE, spec?.size ?? size));
      if (tap) {
        const hit = new THREE.Mesh(new THREE.BoxGeometry(...tap.box), new THREE.MeshBasicMaterial({ visible: false })), spot = new THREE.Group();
        hit.position.set(...tap.at); spot.position.set(...tap.at); group.add(hit, spot); out.hits = { [tap.name]: hit }; out.spots = { [tap.name]: spot };
      }
      return out;
    };
    P.vox = vox; return P;
  };
  const put = (THREE, scene, vox, size, x, y, z, ry = 0) => { const m = shell(vox).mesh(THREE, size); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const near = (scene, x, z, r, keep = () => false) => { for (const o of scene.children) if ((o.isMesh || o.type === "Group") && Math.hypot(o.position.x - x, o.position.z - z) < r && !keep(o)) o.visible = false; };

  /** The set's furniture without a rock that was taken away at (x, z), so nobody walks round it. */
  const without = (base, x, z) => { const keep = (base.solids || []).map((q) => Math.hypot(q[0] - x, q[1] - z) > 0.6); return { solids: (base.solids || []).filter((_, i) => keep[i]), solidNames: (base.solidNames || []).filter((_, i) => keep[i]) }; };

  // ───────── new things, built from many small blocks ─────────
  // Andrew's cross: two beams crossed like an X, with rope round the middle
  const crossVox = () => {
    const v = new Vox(), W = ["#7a5230", "#6e4828", "#85603a", "#744c2c"];
    for (const s of [-1, 1]) for (let t = 0; t <= 74; t++) for (let a = -2; a <= 2; a++) for (let z = 0; z <= 3; z++) {
      const x = Math.round(s * (t - 37) * 0.62) + a, zz = z + (s > 0 ? 2 : 0), end = t < 1 || t > 73;
      v.set(x, t, zz, end ? "#a8845a" : a === (t >> 3) % 3 - 1 && hash(t >> 2, s) < 0.45 ? "#5a3a20" : pick(W, t >> 2, a, z));
    }
    for (let k = -4; k <= 4; k++) for (const s of [-1, 1]) for (const z of [-1, 6]) { v.set(k, 37 + s * k, z, "#d8c090"); v.set(k, 38 + s * k, z, "#c8ae7c"); }
    for (let x = -16; x <= -28 + 20; x++) for (const z of [-1, 0, 5, 6]) v.set(x - 14, 0, z, pick(["#8f877b", "#a09789"], x, z));
    return v;
  };
  // a white Greek temple: steps, fluted columns, a carved gable, red tiles
  const templeVox = () => {
    const v = new Vox(), M = ["#f0ebe0", "#e8e2d4", "#f6f2ea", "#e2dccc"], m = (x, y, z) => pick(M, x >> 1, y >> 1, z >> 1);
    for (let k = 0; k < 3; k++) for (let x = -40 + k * 2; x <= 40 - k * 2; x++) for (let z = -26 + k * 2; z <= 26 - k * 2; z++) for (let y = k * 2; y <= k * 2 + 1; y++) v.set(x, y, z, m(x, y, z));
    const col = (cx, cz) => { for (let y = 6; y <= 40; y++) { const r = y < 8 || y > 38 ? 4 : 3.1 - (y - 8) * 0.012; for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= r) v.set(cx + x, y, cz + z, y > 7 && y < 39 && (x + z) & 1 && Math.hypot(x, z) > 2.2 ? "#d4ccba" : m(cx + x, y, cz + z)); } };
    for (const x of [-32, -19, -6, 7, 20, 32]) col(x, 20); for (const z of [8, -6, -20]) for (const x of [-32, 32]) col(x, z);
    for (let x = -24; x <= 24; x++) for (let y = 6; y <= 40; y++) for (let z = -18; z <= 8; z++) { if (Math.abs(x) < 23 && z > -17 && z < 7) continue; const door = z >= 7 && Math.abs(x) <= 7 && y <= 30; if (door && z === 8) continue; v.set(x, y, z, door ? (x === 0 ? "#3a2414" : y % 8 === 0 ? "#c8963a" : pick(["#6a4424", "#5e3a1e"], x >> 1, y >> 2)) : y % 6 === 0 || (x + (y / 6 | 0) * 5) % 10 === 0 ? "#d2c9b6" : m(x, y, z)); }
    for (let x = -37; x <= 37; x++) for (let z = -25; z <= 25; z++) for (let y = 41; y <= 45; y++) v.set(x, y, z, y === 45 ? "#d8b05a" : y > 41 && z === 25 && (x + 200) % 7 < 3 ? "#5a7ab0" : m(x, y, z));
    for (let k = 0; k <= 15; k++) for (let x = -39 + Math.round(k * 2.6); x <= 39 - Math.round(k * 2.6); x++) for (let z = -26; z <= 26; z++) { const edge = Math.abs(x) >= 37 - k * 2.6; v.set(x, 46 + k, z, edge ? pick(["#c0633a", "#b05530", "#cc7044"], x, z >> 1) : z === 26 && Math.hypot(x, k - 5) < 3.4 ? "#d8b05a" : m(x, k, z)); }
    return v;
  };
  // a cloth bag of gold, tied, its coins heaped at the mouth and one coin on the front
  const goldVox = () => {
    const v = new Vox(), B = ["#8a5a2a", "#7e5024", "#966434"], G = ["#f2c21a", "#ffd84a", "#e0ac10"];
    for (let y = 0; y <= 9; y++) { const r = y < 2 ? 4.6 : y < 6 ? 5.6 : 5.6 - (y - 5) * 0.75; for (let x = -6; x <= 6; x++) for (let z = -6; z <= 6; z++) if (Math.hypot(x, z) <= r) v.set(x, y, z, y === 9 ? "#d8b46a" : pick(B, x >> 1, y >> 1, z >> 1)); }
    for (let y = 10; y <= 11; y++) for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) if (Math.hypot(x, z) <= 4.3) v.set(x, y, z, pick(B, x, y, z));
    for (let x = -4; x <= 4; x++) for (let z = -4; z <= 4; z++) { const h = Math.round(3.4 - Math.hypot(x, z) * 0.7 + hash(x, z, 4)); if (Math.hypot(x, z) <= 3.9) for (let y = 11; y < 12 + h; y++) v.set(x, y, z, pick(G, x, y, z)); }
    for (let x = -2; x <= 2; x++) for (let y = 2; y <= 6; y++) if (Math.hypot(x, y - 4) <= 2.3) v.set(x, y, 6, Math.hypot(x, y - 4) < 1.2 ? "#e0ac10" : "#ffd84a");
    return v;
  };
  // a tall coconut palm: a leaning ringed trunk, long drooping leaves, a bunch of coconuts
  const palmVox = (seed = 1) => {
    const v = new Vox(), H = 62, bend = (y) => Math.round(9 * (y / H) ** 1.7);
    for (let y = 0; y <= H; y++) { const r = y < 4 ? 3.2 : 2.1 - y * 0.008; for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) if (Math.hypot(x, z) <= r) v.set(bend(y) + x, y, z, y % 5 === 0 ? "#7a6448" : pick(["#a08a68", "#94805e", "#ac9674"], x + seed, y, z)); }
    const cx = bend(H);
    for (let k = 0; k < 11; k++) { const a = k / 11 * Math.PI * 2 + seed * 0.7, L = 25 + hash(k, seed) * 6, up = 5 + hash(k, seed + 2) * 4;
      for (let t = 0; t <= L; t += 0.5) { const q = t / L, y = H + 1 + up * Math.sin(q * 2.0) - q * q * 17, w = Math.max(0, 3.6 * Math.sin(Math.PI * Math.min(1, 0.12 + q * 0.88)));
        for (let s = -Math.ceil(w); s <= Math.ceil(w); s++) { if (Math.abs(s) > w || (s && Math.floor(t) % 3 === 2 && Math.abs(s) > 1)) continue; v.set(Math.round(cx + Math.cos(a) * t - Math.sin(a) * s), Math.round(y - Math.abs(s) * 0.7), Math.round(Math.sin(a) * t + Math.cos(a) * s), s === 0 ? "#a8b858" : pick(["#4f9440", "#5fa84c", "#438438", "#6cb456"], t | 0, s, k)); } } }
    for (const [x, y, z] of [[4, -3, 0], [-3, -3, 3], [0, -4, -4], [1, -4, 4]]) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) for (let c = -2; c <= 2; c++) if (Math.hypot(a, b, c) <= 2.4) v.set(cx + x + a, H + y + b, z + c, b > 0 ? "#8a9a3e" : pick(["#7a5a30", "#8a6838"], a, b, c));
    return v;
  };
  // a little church of red laterite stone with a white front, a tiled roof and a cross; double doors standing open
  const churchVox = () => {
    const v = new Vox(), L = ["#b0583a", "#a44e32", "#bc6444", "#98482e"], W = ["#f6f1e4", "#eee8d8", "#faf6ec"];
    for (let x = -26; x <= 26; x++) for (let z = -34; z <= 34; z++) for (let y = 0; y <= 2; y++) v.set(x, y, z, pick(["#a89a88", "#988a78", "#b4a694"], x >> 2, y, z >> 2));
    for (let x = -22; x <= 22; x++) for (let z = -30; z <= 30; z++) for (let y = 3; y <= 36; y++) {
      const side = Math.abs(x) >= 21, front = z >= 29, back = z <= -29; if (!side && !front && !back) continue;
      if (front && Math.abs(x) <= 9 && y <= 24 && Math.hypot(x, Math.max(0, y - 16)) <= 9.4) continue;
      const wz = ((z + 30) % 20) - 10, win = side && Math.abs(wz) <= 3 && y >= 14 && y <= 26 && Math.hypot(wz, Math.max(0, y - 23)) <= 3.6;
      if (win) { if (Math.abs(x) === 21) v.set(x, y, z, wz === 0 || y === 20 ? "#e8d8a8" : pick(["#6ab0d8", "#8ac8e0", "#e8b84a", "#d8604a"], z, y >> 1)); continue; }
      const seam = y % 5 === 0 || (x + z + (y / 5 | 0) * 4 + 400) % 9 === 0;
      v.set(x, y, z, front ? (Math.abs(x) > 19 ? "#e0b84c" : pick(W, x >> 1, y >> 1)) : seam ? "#d8b49a" : pick(L, x >> 1, y >> 1, z >> 1));
    }
    for (let y = 37; y <= 62; y++) { const w = 23 - Math.max(0, Math.round((y - 40) * 1.02)); for (let x = -w; x <= w; x++) for (const z of [29, 30]) v.set(x, y, z, Math.abs(x) >= w - 1 ? "#e0b84c" : Math.hypot(x, y - 46) <= 4.4 ? (Math.hypot(x, y - 46) > 3.2 ? "#e0b84c" : z === 30 ? undefined : pick(["#6ab0d8", "#e8b84a", "#d8604a"], x, y)) || "#6ab0d8" : pick(W, x >> 1, y >> 1)); }
    for (let k = 0; k <= 24; k++) for (const s of [-1, 1]) for (let z = -33; z <= 28; z++) for (let t = 0; t <= 1; t++) v.set(s * (25 - k), 35 + k + t, z, (z + 99) % 4 === 0 ? "#8a3a22" : pick(["#c25a34", "#b44e2c", "#cc6840"], k >> 1, z >> 2));
    for (let y = 62; y <= 80; y++) for (let x = -1; x <= 1; x++) for (const z of [29, 30]) v.set(x, y, z, "#e8c04a"); for (let x = -6; x <= 6; x++) for (let y = 72; y <= 74; y++) for (const z of [29, 30]) v.set(x, y, z, "#e8c04a");
    for (const s of [-1, 1]) for (let a = 0; a <= 8; a++) for (let y = 3; y <= 22; y++) v.set(s * (10 + (a >> 2)), y, 31 + a, y === 12 && a === 6 ? "#e8c04a" : y % 7 === 0 ? "#4a2c18" : pick(["#7a4a28", "#6e4022"], a >> 1, y >> 2));
    for (let x = -20; x <= 20; x++) for (let z = -28; z <= 28; z++) v.set(x, 3, z, (x >> 2) + (z >> 2) & 1 ? "#c8a888" : "#b89474");
    for (let x = -7; x <= 7; x++) for (let y = 4; y <= 12; y++) for (let z = -22; z <= -17; z++) v.set(x, y, z, y > 10 ? "#ffffff" : "#d8c8a8"); for (let y = 13; y <= 24; y++) v.set(0, y, -20, "#e8c04a"); for (let x = -3; x <= 3; x++) v.set(x, 20, -20, "#e8c04a");
    for (const s of [-1, 1]) for (const z of [-8, 2, 12]) { for (let x = 5; x <= 16; x++) { for (let a = 0; a <= 3; a++) v.set(s * x, 7, z + a, "#7a4e2c"); for (let y = 8; y <= 12; y++) v.set(s * x, y, z, "#6a4022"); } for (const x of [5, 16]) for (let y = 4; y <= 6; y++) v.set(s * x, y, z + 1, "#5e3a1e"); }
    return v;
  };
  // the scroll of his Gospel, open on the desk, with rolled ends, lines of writing, a red first letter, an inkpot and a reed pen
  const scrollVox = () => {
    const v = new Vox(), P = ["#f2e6c4", "#eadcb4", "#f6ecd0"];
    for (let x = -20; x <= 20; x++) for (let z = -11; z <= 11; z++) v.set(x, 0, z, Math.abs(z) < 9 && Math.abs(x) < 17 && z % 3 === 0 && hash(x >> 1, z) < 0.8 && !(x > 6 && z > 3) ? "#4a3a2c" : pick(P, x >> 1, z >> 1));
    for (const [x, z] of [[-16, -9], [-15, -9], [-16, -8], [-16, -7], [-15, -7]]) v.set(x, 0, z, "#b8302a");
    for (const s of [-1, 1]) for (let z = -13; z <= 13; z++) for (let a = -2; a <= 2; a++) for (let b = 0; b <= 4; b++) if (Math.hypot(a, b - 2) <= 2.4) v.set(s * 22 + a, b, z, Math.abs(z) > 11 ? (Math.hypot(a, b - 2) < 1.5 ? "#7a4e2c" : undefined) || "#dcc99a" : pick(P, a, b, z >> 1));
    for (let x = 28; x <= 34; x++) for (let z = -9; z <= -3; z++) for (let y = 0; y <= 6; y++) { const d = Math.hypot(x - 31, z + 6), r = y > 4 ? 2.1 : 3.3; if (d <= r) v.set(x, y, z, y === 6 && d < 1.3 ? "#14141c" : pick(["#8a4a2a", "#9a5632"], x, y, z)); }
    for (let k = 0; k <= 16; k++) v.set(31 + (k >> 2), 6 + k, -6 - (k >> 3), k > 11 ? "#e8dcc0" : "#b89a5a");
    return v;
  };
  PROPS["andrew-cross"] = prop(crossVox, 0.026, { name: "cross", box: [1.5, 2.0, 0.4], at: [0, 1.0, 0.08] }); PROPS["greek-temple"] = prop(templeVox, 0.042); PROPS["coconut-palm"] = prop(() => palmVox(1), 0.055);
  // the king's gift (the bag of the Saint Nicholas lesson, in small blocks), made to be held: it rests on the hands and goes over in an arc
  const bag = prop(goldVox, 0.0165); PROPS["gold-bag"] = (THREE, o) => { const p = bag(THREE, o), h = 0.27; Object.assign(p.group.userData, { box: new THREE.Vector3(0.2, h, 0.2), grip: [0, -h / 2, 0], arc: [0.22, 0.12] }); return p; }; PROPS["gold-bag"].vox = goldVox;
  PROPS["thomas-church"] = prop(churchVox, 0.056, { name: "church", box: [3.0, 4.6, 4.0], at: [0, 2.3, 0] }); PROPS["john-scroll"] = prop(scrollVox, 0.0135, { name: "scroll", box: [0.8, 0.3, 0.5], at: [0, 0.1, 0] });

  // the cathedral of Saint James in Santiago: two tall towers, the gable between them with his statue, a double stair (0.066 a block)
  const cathedralVox = () => {
    const v = new Vox(), G = ["#c4b494", "#b8a686", "#d0c2a2", "#ae9c7e", "#c9b98f"], T = ["#dccfb0", "#d2c4a4", "#e6dabc"], R = ["#a8583a", "#9c4e32", "#b4643f"], D = ["#7a4a28", "#6c4022"];
    const st = (x, y, z) => (y % 5 === 0 || (x + z + ((y / 5) | 0) * 4 + 800) % 9 === 0 ? "#a08e70" : pick(G, x >> 1, y >> 1, z >> 1)), trim = (x, y, z) => pick(T, x >> 1, y >> 1, z >> 1);
    const box = (x0, y0, z0, x1, y1, z1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) v.set(x, y, z, typeof c === "function" ? c(x, y, z) : c); };
    const cut = (x0, y0, z0, x1, y1, z1, f = () => true) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) if (f(x, y, z)) v.m.delete(`${x},${y},${z}`); };
    // the long church behind, hollow, with a tile roof and windows
    for (let x = -24; x <= 24; x++) for (let z = -62; z <= -9; z++) for (let y = 0; y <= 46; y++) if (Math.abs(x) >= 23 || z === -62) {
      const wz = ((z + 62) % 14) - 7, win = Math.abs(x) >= 23 && Math.abs(wz) <= 2 && y >= 20 && y <= 36 && Math.hypot(wz, Math.max(0, y - 34)) <= 2.6;
      if (win) { if (Math.abs(x) === 23) v.set(x, y, z, pick(["#6ab0d8", "#8ac8e0", "#e8b84a", "#c8504a"], z, y >> 1)); } else v.set(x, y, z, st(x, y, z));
    }
    for (let k = 0; k <= 26; k++) for (const s of [-1, 1]) for (let z = -63; z <= -9; z++) v.set(s * (26 - k), 46 + (k >> 1), z, (z + 99) % 4 === 0 ? "#8a4228" : pick(R, k >> 1, z >> 2));
    // the front between the towers: three stories, a big window, a gable with the saint in his niche
    box(-22, 0, -8, 22, 74, -2, st);
    for (const y of [28, 29, 54, 55, 74, 75]) box(-23, y, -9, 23, y, -1, trim);
    for (let y = 76; y <= 104; y++) { const w = y < 84 ? 18 - ((y - 76) >> 1) : y < 98 ? 11 : 11 - (y - 97); if (w > 0) box(-w, y, -7, w, y, -2, (x, Y, z) => (Math.abs(x) >= w - 1 ? trim(x, Y, z) : st(x, Y, z))); }
    box(-1, 105, -5, 1, 116, -4, "#d8b04a"); box(-4, 111, -5, 4, 113, -4, "#d8b04a");
    cut(-5, 83, -4, 5, 96, -2, (x, y) => Math.hypot(x, Math.max(0, y - 91)) <= 5.2); box(-5, 83, -5, 5, 96, -5, "#8a7a60");                  // the niche, and in it Saint James with his hat and staff
    box(-2, 83, -4, 2, 90, -3, "#8a5a3a"); box(-2, 91, -4, 2, 94, -2, "#d8a878"); box(-3, 95, -4, 3, 95, -2, "#6a4022"); box(-2, 96, -4, 2, 96, -3, "#6a4022"); box(4, 83, -3, 4, 95, -3, "#6e4526");
    cut(-9, 32, -8, 9, 51, -2, (x, y) => Math.hypot(x, Math.max(0, y - 42)) <= 9.3); for (let x = -9; x <= 9; x++) for (let y = 32; y <= 51; y++) if (Math.hypot(x, Math.max(0, y - 42)) <= 9.3) v.set(x, y, -4, x % 5 === 0 || y % 6 === 0 ? "#8a7a60" : pick(["#6ab0d8", "#8ac8e0", "#e8b84a", "#c8504a", "#5a9a6a"], x, y >> 1));
    for (const s of [-1, 1]) { for (const px of [12, 20]) box(s * px - 1, 30, -1, s * px + 1, 73, 0, trim); cut(s * 16 - 2, 33, -3, s * 16 + 2, 48, -2); box(s * 16 - 2, 33, -4, s * 16 + 2, 48, -4, (x, y) => (y % 6 === 0 ? "#8a7a60" : "#7ab8d8")); for (const px of [12, 20]) box(s * px - 1, 56, -1, s * px + 1, 73, 0, trim); box(s * 16 - 2, 59, -2, s * 16 + 2, 69, -2, "#8a7a60"); }
    // the great double doors at the top of the stair, open: a warm church inside
    const arch = (x, y, w, h) => Math.hypot(x, Math.max(0, y - h)) <= w + 0.3;
    for (let x = -13; x <= 13; x++) for (let y = 12; y <= 27; y++) if (Math.abs(x) <= 13) v.set(x, y, -1, trim(x, y, 0));
    cut(-10, 12, -8, 10, 27, -1, (x, y) => arch(x, y, 10, 17)); box(-12, 11, -40, 12, 11, -2, (x, y, z) => ((x >> 2) + (z >> 2) & 1 ? "#d8c8a8" : "#b8a488"));
    box(-13, 12, -41, 13, 36, -41, (x, y) => (Math.hypot(x, y - 25) < 5 ? "#e8c04a" : pick(["#c8963a", "#b8862e", "#d8a848"], x >> 1, y >> 1))); box(-6, 12, -36, 6, 18, -33, (x, y) => (y > 16 ? "#ffffff" : "#d8c8a8")); for (const x of [-5, 5]) { box(x, 19, -35, x, 21, -35, "#fbf6ea"); v.set(x, 22, -35, "#ffb84a"); }
    for (const s of [-1, 1]) for (let a = 0; a <= 9; a++) box(s * (11 + (a >> 3)), 12, a, s * (11 + (a >> 3)), 24, a, (x, y) => (y === 18 && a === 8 ? "#e8c04a" : y % 6 === 0 ? "#4a2c18" : pick(D, a >> 1, y >> 2)));
    // the terrace and its stair down both sides, a low wall with stone balls
    box(-22, 0, 0, 22, 11, 14, st); box(-22, 11, 0, 22, 11, 14, trim); for (const s of [-1, 1]) for (let k = 0; k < 12; k++) box(Math.min(s * (23 + k * 2), s * (24 + k * 2)), 0, 3, Math.max(s * (23 + k * 2), s * (24 + k * 2)), 11 - k, 14, (x, y, z) => (y === 11 - k ? trim(x, y, z) : st(x, y, z)));
    for (let x = -22; x <= 22; x++) { if (x % 3 === 0) box(x, 12, 14, x, 14, 14, trim); v.set(x, 15, 14, trim(x, 15, 14)); } for (const x of [-22, -11, 0, 11, 22]) { box(x - 1, 12, 13, x + 1, 16, 15, trim); box(x - 1, 17, 13, x + 1, 18, 15, "#d0c2a2"); }
    // the scallop shell over the terrace's own little door
    for (let x = -6; x <= 6; x++) for (let y = 0; y <= 9; y++) if (Math.abs(x) <= 3 && y <= 8) v.set(x, y, 14, "#6c4022");
    // the two towers, each story a little smaller, a bell in the open top, a rounded cap with a cross
    for (const s of [-1, 1]) {
      const X = s * 32, stage = (w, y0, y1) => { for (let x = -w; x <= w; x++) for (let z = -w; z <= w; z++) for (let y = y0; y <= y1; y++) if (Math.max(Math.abs(x), Math.abs(z)) >= w - 1) v.set(X + x, y, -11 + z, Math.abs(x) >= w - 1 && Math.abs(z) >= w - 1 ? trim(x, y, z) : st(x, y, z)); for (let x = -w - 1; x <= w + 1; x++) for (let z = -w - 1; z <= w + 1; z++) for (let y = y1; y <= y1 + 1; y++) v.set(X + x, y, -11 + z, trim(x, y, z)); };
      stage(10, 0, 78); for (const [y0, y1] of [[20, 32], [44, 58]]) { cut(X - 2, y0, -3, X + 2, y1, -1); box(X - 2, y0, -3, X + 2, y1, -3, (x, y) => (y % 5 === 0 ? "#8a7a60" : "#7ab8d8")); }
      stage(8, 80, 102); for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) for (let y = 84; y <= 98; y++) if ((Math.abs(x) <= 4 || Math.abs(z) <= 4) && (Math.max(Math.abs(x), Math.abs(z)) >= 7)) v.m.delete(`${X + x},${y},${-11 + z}`);
      for (let y = 88; y <= 95; y++) { const r = y < 90 ? 4 : y < 93 ? 3 : 2; for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.hypot(x, z) <= r + 0.3) v.set(X + x, y, -11 + z, y === 88 ? "#a87a2a" : "#c8963a"); } box(X, 96, -11, X, 101, -11, "#4a3a2a");
      stage(5, 104, 114); cut(X - 2, 106, -8, X + 2, 112, -5); box(X - 2, 106, -8, X + 2, 112, -8, "#8a7a60");
      for (let y = 116; y <= 124; y++) { const r = 5.4 * Math.sqrt(Math.max(0, 1 - ((y - 116) / 9) ** 2)); for (let x = -5; x <= 5; x++) for (let z = -5; z <= 5; z++) if (Math.hypot(x, z) <= r) v.set(X + x, y, -11 + z, trim(x, y, z)); }
      box(X, 125, -11, X, 133, -11, "#d8b04a"); box(X - 2, 130, -11, X + 2, 130, -11, "#d8b04a");
    }
    return v;
  };
  // the way marker on the pilgrims' road: a granite post, the yellow shell on its blue tile, a yellow arrow; it is 0.98 tall at 0.026
  const pilgrimStoneVox = () => {
    const v = new Vox(), G = ["#a8a49a", "#9c988e", "#b4b0a6", "#928e84"];
    for (let y = 0; y <= 37; y++) for (let x = -9; x <= 9; x++) for (let z = -6; z <= 6; z++) { const slope = y > 31 && z > 6 - (y - 31) * 1.6; if (y > 1 && (Math.abs(x) === 9 && Math.abs(z) === 6)) continue; if (!slope) v.set(x, y, z, hash(x, y, z) < 0.12 ? "#7e7a72" : pick(G, x >> 1, y >> 1, z >> 1)); }
    for (let x = -12; x <= 12; x++) for (let z = -9; z <= 9; z++) if (hash(x, 9, z) < 0.75 - (Math.max(Math.abs(x) - 9, Math.abs(z) - 6) * 0.2)) v.set(x, 0, z, pick(["#6a9a44", "#7aaa4e", "#5a8a3c"], x, z));
    for (let x = -8; x <= 8; x++) for (let y = 13; y <= 28; y++) v.set(x, y, 7, Math.abs(x) === 8 || y === 13 || y === 28 ? "#e8e4d8" : pick(["#2a5aa8", "#2f62b4", "#26529c"], x >> 1, y >> 1));
    // the scallop: a round fan of ribs with a wavy edge, its two little ears at the hinge
    for (let x = -7; x <= 7; x++) for (let y = 15; y <= 26; y++) { const dy = y - 16, a = Math.atan2(x, dy + 0.4), r = Math.hypot(x * 1.02, dy), rib = Math.abs(((a * 3.4 + 20.5) % 1) - 0.5); if ((dy >= 0 && Math.abs(a) < 1.32 && r <= 8.4 - rib * 1.5) || (dy >= -1 && dy <= 0 && Math.abs(x) <= 3)) v.set(x, y, 8, r > 2.4 && rib > 0.38 ? "#e0a030" : r > 6.6 ? "#ffe89a" : "#ffd040"); }
    for (let x = -5; x <= 5; x++) v.set(x, 7, 7, "#ffd040"); for (const [x, y] of [[3, 9], [4, 8], [4, 6], [3, 5]]) v.set(x, y, 7, "#ffd040");
    return v;
  };
  // an egg in a little gold cup
  const eggOnly = (red, y0 = 0) => { const v = new Vox(), C = red ? ["#c8202a", "#c21d27", "#cd242e"] : ["#f8f0e0", "#f0e6d2", "#fffaf0"]; for (let y = 0; y <= 20; y++) { const k = (y - 8.5) / (y < 8.5 ? 9 : 12), r = 8 * Math.sqrt(Math.max(0, 1 - k * k)); for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) if (Math.hypot(x, z) <= r) v.set(x, y0 + y, z, x < -2 && x > -6 && y > 10 && y < 16 && z > 2 ? (red ? "#ee5a5a" : "#ffffff") : pick(C, x >> 1, y >> 1, z >> 1)); } return v; };
  const redEggVox = () => { const v = eggOnly(true, 7), A = ["#e0b040", "#d0a034", "#ecc050"]; for (let y = 0; y <= 13; y++) { const r = y < 2 ? 7 : y < 5 ? 2.4 : 4 + (y - 5) * 0.75; for (let x = -10; x <= 10; x++) for (let z = -10; z <= 10; z++) { const d = Math.hypot(x, z); if (d <= r && (y < 6 || d > r - 1.7)) v.set(x, y, z, pick(A, x >> 1, y, z >> 1)); } } return v; };
  PROPS["santiago-cathedral"] = prop(cathedralVox, 0.066); PROPS["pilgrim-stone"] = prop(pilgrimStoneVox, 0.026, { name: "shell", box: [0.6, 1.0, 0.5], at: [0, 0.5, 0.05] });
  PROPS["red-egg"] = prop(redEggVox, 0.0125, { name: "egg", box: [0.34, 0.44, 0.34], at: [0, 0.2, 0] });

  // ───────── old Saint John's house in Ephesus ─────────
  SETS["john-ephesus"] = function (THREE, scene, opts) {
    const base = SETS["upper-room"](THREE, scene, { ...opts, night: false, table: false }), box = boxer(THREE, scene), fine = root.LessonCore.fine;
    // the sea and an island outside the windows
    box(44, 1.7, 0.1, "#4a92c8", 0, 0.85, -12, { cast: false, recv: false }); for (let i = 0; i < 16; i++) box(1.2 + hash(i, 1), 0.03, 0.02, "#a8d8f0", (hash(i, 2) - 0.5) * 22, 0.8 + hash(i, 3) * 0.8, -11.9, { cast: false, recv: false });
    for (let i = 0; i < 9; i++) box(1.1, 0.5 + 0.5 * Math.sin(i * 0.4) + hash(i, 5) * 0.25, 0.4, i % 2 ? "#8aa884" : "#7a9a78", 1.8 + i * 0.9, 1.85, -11.6 - i * 0.011, { cast: false, recv: false });
    const X = 0.25, Z = -0.35, DT = 0.66, SZ = -1.02;
    box(1.5, 0.06, 0.62, "#7a4e2c", X, DT - 0.03, Z); box(1.42, 0.09, 0.03, "#6a4022", X, DT - 0.105, Z + 0.26); for (const a of [-1, 1]) for (const b of [-1, 1]) box(0.08, DT - 0.06, 0.08, "#5e3a1e", X + a * 0.67, (DT - 0.06) / 2, Z + b * 0.25);
    root.LessonCore.furnish.stool(THREE, scene, X, SZ, { h: 0.5, w: 0.44 });
    // rolled books of Scripture in a chest and on the wall shelf, jars, a rug
    const roll = (x, y, z, i) => box(0.09, 0.09, 0.42, ["#efe2bc", "#e4d4a8", "#f4ead0"][i % 3], x, y, z, { ry: (hash(i, 8) - 0.5) * 0.3 });
    box(1.0, 0.44, 0.5, "#6e4526", -3.9, 0.22, -1.85); box(1.06, 0.05, 0.56, "#8a5a32", -3.9, 0.455, -1.85); for (let i = 0; i < 6; i++) roll(-4.22 + (i % 4) * 0.2, i > 3 ? 0.61 : 0.527, -1.85, i);
    for (const y of [1.25, 1.75]) { box(1.3, 0.05, 0.3, "#6e4526", 1.65, y, -2.3); for (let i = 0; i < 5; i++) box(0.1, 0.1, 0.26, ["#efe2bc", "#e4d4a8", "#f4ead0"][i % 3], 1.15 + i * 0.16, y + 0.075, -2.3, { cast: false }); fine.put(THREE, scene, "jug", 2.12, y + 0.025, -2.3, { size: 0.014 }); }
    box(3.8, 0.014, 1.5, "#3f6a7a", 0.2, 0.008, 1.15, { cast: false }); box(3.5, 0.016, 1.24, "#c8a058", 0.2, 0.009, 1.15, { cast: false }); box(3.3, 0.018, 1.06, "#4a7a8a", 0.2, 0.01, 1.15, { cast: false });
    const face = new THREE.PointLight("#fff0d8", 0.55, 6, 1.2); face.position.set(0.3, 1.7, 2.0); scene.add(face);
    return { ...base,
      marks: { ...base.marks, scroll: { pos: [X - 0.05, DT + 0.004, Z + 0.04], face: 0 }, writer: { pos: [X, 0.5, SZ], face: 0 }, speaker: { pos: [1.75, 0, -0.75], face: -0.35 },
        l1: { pos: [-2.45, 0, -0.75], face: 0.95 }, l2: { pos: [-3.15, 0, 0.1], face: 1.05 }, l3: { pos: [-1.75, 0, 0.35], face: 0.75 }, l4: { pos: [3.05, 0, -0.45], face: -0.85 }, l5: { pos: [2.35, 0, 0.6], face: -0.75 } },
      solids: [[X, Z, 1.5, 0.62, 0.7], [-3.9, -1.85, 1.0, 0.5, 0.5]], solidNames: ["the desk", "the chest of scrolls"],
      shots: { ...base.shots, wide: { pos: [0.1, 2.25, 6.2], look: [0.0, 0.85, -0.7] }, desk: { pos: [1.2, 1.75, 1.75], look: [0.62, 0.95, -0.75] }, friends: { pos: [0.5, 1.9, 4.6], look: [0.45, 0.7, -0.3] }, ask: { pos: [0.2, 2.3, 6.2], look: [0.15, 0.0, -0.7] } },
    };
  };

  // ───────── the Last Supper, everyone seated on top of the cushions (his note, Dec 22: they were in the floor) ─────────
  SETS["john-supper"] = function (THREE, scene, opts) {
    const base = SETS["last-supper"](THREE, scene, opts), marks = { ...base.marks };
    for (const k of ["jesus", ...Array.from({ length: 12 }, (_, i) => `a${i + 1}`)]) { const { pos: [x, , z], face } = marks[k]; marks[k] = { pos: [x, 0.1, z], face }; }
    return { ...base, marks };
  };

  // ───────── the race to the tomb ─────────
  SETS["john-race"] = function (THREE, scene, opts) {
    const base = SETS["easter-garden"](THREE, scene, opts);
    return { ...base,
      marks: { ...base.marks, "far-1": { pos: [-2.0, 0, 1.0], face: 0.9 }, "far-2": { pos: [-3.3, 0, 1.45], face: 0.95 }, "john-tomb": { pos: [1.3, 0, -0.85], face: 1.9 }, "john-joy": { pos: [1.2, 0, -0.6], face: 0.35 }, "peter-behind": { pos: [1.5, 0, 1.15], face: 2.2 }, "peter-tomb": { pos: [3.0, 0, -1.4], face: 2.9 } },
      shots: { ...base.shots, race: { pos: [-0.4, 1.9, 6.6], look: [-0.5, 0.8, -0.4] }, tomb: { pos: [2.55, 1.6, 4.3], look: [2.5, 0.85, -1.4] }, ask: { pos: [1.4, 1.9, 6.4], look: [1.4, 0.1, -1.0] } } };
  };

  /** Real ground for a shore wrapped round galilee-day (the way beatitude-hill has it): a hill of small blocks that levels out
   *  under a building (his note, Dec 23: the church and the temple hung over the edge of plain green steps) and falls to the
   *  water, a stone path, flowers in drifts, rocks, bushes. o: { pad: [x, z, half width, half depth, ry, top], tall: the hill behind,
   *  flat: [[x, z, radius]] where people stand, path: [[x, z]…], drifts: [[x, z, color]], rocks: [[x, z, size]], bushes: [[x, z, size]],
   *  grass, high, stone, sand (colors), beach: how far the sand comes in }. Gives { ground(x, z), high }. */
  // a place shown twice in one lesson is worked out once (its blocks are shared), so the page opens fast
  const once = new Map(), again = (key, make) => { if (!once.has(key)) once.set(key, make()); return once.get(key); };
  const putOnce = (THREE, scene, key, make, size, x, y, z, ry = 0) => { const m = again(key, () => shell(make()).mesh(THREE, size)).clone(); m.position.set(x, y, z); m.rotation.y = ry; scene.add(m); return m; };
  const shoreGround = (THREE, scene, before, o) => {
    const { fineLayer, aside } = root.LessonCore.voxels;
    for (const m of scene.children) {                                     // the plain ground, its steps, tufts, trees and rocks make room
      if (before.has(m) || !m.isMesh) continue; const g = m.geometry.parameters || {}, by = (x, z, q) => Math.hypot(m.position.x - x, m.position.z - z) < q;
      if (g.height === 0.22 || (g.width === 40 && g.depth <= 16) || (g.width <= 0.071 && g.height < 0.2) || (m.position.z > -5 && m.position.y > 0.05 && [[-6.4, -3.2], [5.6, -2.6], [7.2, 1.2]].some(([x, z]) => by(x, z, 1.7))) || (m.position.y > 0.6 && by(-3.6, -3, 0.6)) || (g.depth === 0.3 && m.position.x < 0)) m.visible = false;
    }
    const old = once.get(o.key); if (old) { scene.add(old.ground.clone(), old.bloom.clone()); return old; }
    const V = 0.1, G = fineLayer(V), F = fineLayer(0.05), soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    const [px, pz, hw, hd, ry, top] = o.pad, C = Math.cos(ry), S = Math.sin(ry), lerp = (a, b, k) => a + (b - a) * k;
    const off = (x, z) => { const dx = x - px, dz = z - pz, a = Math.abs(dx * C - dz * S) - hw, b = Math.abs(dx * S + dz * C) - hd; return Math.hypot(Math.max(0, a), Math.max(0, b)); };   // how far outside the level place
    const shore = (z) => soft((z + 6.35) / 1.25);
    const raw = (x, z) => { const d = off(x, z), hill = d <= 0 ? 0 : o.tall * soft((-x - 7.2) / 5) * soft(d / 2.5) + 0.07 * Math.sin(x * 2.1) * Math.cos(z * 1.7) * soft(d) * soft((-x - 0.6) / 2); return (d <= 0 ? top : top * soft(1 - d / 3.1) * shore(z) + hill * shore(z)); };
    const lev = (o.flat || []).map(([x, z, r]) => [x, z, r, Math.round(raw(x, z) / V) * V]);
    const memo = new Map(), high = (i, k) => {                            // the height of one column, in blocks
      const q = i * 1000 + k; if (memo.has(q)) return memo.get(q);
      const x = (i + 0.5) * V, z = (k + 0.5) * V; let h = raw(x, z);
      if (off(x, z) > 0) for (const [fx, fz, r, y] of lev) h = lerp(y, h, soft((Math.hypot(x - fx, z - fz) - r) / 0.45));
      const n = Math.max(0, Math.round(h / V)); memo.set(q, n); return n;
    };
    const tall = (x, z) => high(Math.floor(x / V), Math.floor(z / V)) * V;
    const onPath = (x, z) => { for (let i = 1; i < (o.path || []).length; i++) { const [a, b] = o.path[i - 1], [c, d] = o.path[i], L = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / L)); if (Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < 0.34 + 0.06 * Math.sin(x * 9 + z * 7)) return true; } return false; };
    for (let i = -150; i < 150; i++) for (let k = -63; k < 80; k++) {
      const x = (i + 0.5) * V, z = (k + 0.5) * V, h = high(i, k), beach = z < o.beach + Math.sin(x * 1.3) * 0.22 + Math.sin(x * 3.1) * 0.1 && h < 3, steep = h - Math.min(high(i, k - 1), high(i, k + 1), high(i - 1, k), high(i + 1, k));
      const c = beach ? pick(o.sand, i >> 1, k >> 1, 5) : onPath(x, z) && hash(i >> 1, k >> 1, 7) > 0.16 ? pick(o.stone, i >> 1, k >> 1, 3) : steep > 1 || (k < -48 && h > 0 && hash(i >> 1, k >> 1, 9) > 0.4) ? pick(o.rock, i >> 1, k >> 1, h) : pick(h > 5 ? o.high : o.grass, i >> 2, k >> 2, h);
      for (let y = Math.max(-1, h - 4 - steep); y < h; y++) G.set(i, y, k, y < h - 1 && steep > 1 ? pick(o.rock, i >> 1, y, k >> 1) : c); if (!h) G.set(i, -1, k, c);
    }
    const clear = (x, z) => off(x, z) <= 0.1 || onPath(x, z) || (o.flat || []).some(([a, b, r]) => Math.hypot(x - a, z - b) < r + 0.12) || z < o.beach + 0.3;
    const plant = (x, z, t, c) => { const y = tall(x, z); F.box(x, y, z, x + 0.05, y + t, z + 0.05, "#4f8a3a"); if (!c) return; F.box(x - 0.05, y + t, z, x + 0.1, y + t + 0.05, z + 0.05, c); F.box(x, y + t, z - 0.05, x + 0.05, y + t + 0.05, z + 0.1, c); F.box(x, y + t + 0.05, z, x + 0.05, y + t + 0.1, z + 0.05, "#fff0a8"); };
    (o.drifts || []).forEach(([fx, fz, c], n) => { for (let i = 0; i < 18; i++) { const a = hash(i, n, 1) * 6.28, q = Math.sqrt(hash(i, n, 2)) * 0.8, x = fx + Math.cos(a) * q, z = fz + Math.sin(a) * q * 0.7; if (!clear(x, z)) plant(x, z, 0.1 + hash(i, n, 3) * 0.1, c); } });
    for (let i = 0; i < 420; i++) { const x = -11 + hash(i, 21) * 21, z = -4.6 + hash(i, 22) * 9; if (!clear(x, z)) { plant(x, z, 0.08 + hash(i, 23) * 0.1); if (i % 2) plant(x + 0.05, z + 0.05, 0.05 + hash(i, 24) * 0.08); } }
    for (const [x, z, q] of o.rocks || []) F.ball(x, tall(x, z) + q * 0.3, z, q, q * 0.72, q * 0.85, (a, b, c) => pick(o.rock, a >> 1, b >> 1, c >> 1), 0.12);
    (o.bushes || []).forEach(([x, z, q, bloom], n) => { const y = tall(x, z); for (const [dx, dy, dz, r] of [[0, 0.55, 0, 1], [0.6, 0.35, 0.25, 0.65], [-0.6, 0.4, 0.1, 0.7], [0.1, 0.35, 0.6, 0.6]]) F.ball(x + dx * q, y + dy * q, z + dz * q, q * r * 0.8, q * r * 0.7, q * r * 0.75, (a, b, c) => (bloom && hash(a, b, c + n) > 0.9 ? bloom : pick(["#4f8a3e", "#5c9848", "#447a36", "#68a452"], a, b, c)), 0.25); });
    const ground = G.mesh(THREE, { cast: false }); ground.position.y = -0.004; const bloom = aside(F.mesh(THREE)); scene.add(ground, bloom);
    const out = { ground, bloom, tall }; once.set(o.key, out); return out;
  };
  /** The same marks, each at the height of the ground there. */
  const onGround = (marks, tall) => Object.fromEntries(Object.entries(marks).map(([k, m]) => [k, { ...m, pos: [m.pos[0], tall(m.pos[0], m.pos[2]), m.pos[2]] }]));

  /** A range of desert mountains in three rows, each paler and bluer: ridges and gullies in blocks, bands of stone, a lit
   *  side and a shaded side, bushes at the foot. */
  const desertRange = (THREE, z0) => {
    const rows = [
      { z: z0, d: 12, cell: 0.5, y: -0.3, tall: 2.6, seed: 1, C: ["#c99c66", "#bd8e5a", "#d4aa74", "#b2834f"], pale: 0.08 },
      { z: z0 - 6, d: 12, cell: 0.75, y: -0.4, tall: 6.2, seed: 4, C: ["#b88560", "#a97654", "#c4936a", "#9c6a4c"], pale: 0.26 },
      { z: z0 - 15, d: 10, cell: 1.2, y: -0.5, tall: 10.5, seed: 9, C: ["#9a7f8c", "#8f7484", "#a68b94", "#846a7c"], pale: 0.42 }];
    const list = [], col = new THREE.Color(), haze = new THREE.Color("#c4cfe0");
    for (const R of rows) {
      const nx = Math.ceil(30 / R.cell) * 2, H = [];
      const high = (i, j) => { const x = (i - nx / 2) * R.cell, u = j / (R.d - 1), a = x * (0.5 / R.cell) * 0.42 + R.seed * 1.7;
        const crest = 0.6 + 0.2 * Math.sin(a * 0.72) + 0.16 * Math.sin(a * 1.63 + 1.1) + 0.1 * Math.sin(a * 3.4 + 2.2) + 0.06 * (hash(i, R.seed) - 0.5);
        const gully = 1 - 0.34 * Math.abs(Math.sin(a * 2.3 + j * 0.24 + Math.sin(a))) * (1 - u * 0.5);
        return Math.max(1, Math.round(R.tall * crest * gully * Math.pow(Math.min(1, (j + 0.6) / (R.d * 0.72)), 0.85) / (R.cell * 0.5))); };
      for (let i = 0; i < nx; i++) { H.push([]); for (let j = 0; j < R.d; j++) H[i].push(high(i, j)); }
      for (let i = 0; i < nx; i++) for (let j = 0; j < R.d; j++) {
        const st = R.cell * 0.5, h = H[i][j], front = j ? H[i][j - 1] : 0, x = (i - nx / 2 + 0.5) * R.cell, z = R.z - j * R.cell, lit = (H[i + 1]?.[j] ?? h) - (H[i - 1]?.[j] ?? h);
        for (let y = Math.min(front, h - 1); y < h; y++) {                 // only the blocks that show from the front
          const band = (y + R.seed) % 5 === 3 ? 0.88 : (y + R.seed) % 7 === 2 ? 1.08 : 1;
          col.set(pick(R.C, i >> 1, y, j)).multiplyScalar(band * (lit > 0 ? 0.86 : lit < 0 ? 1.07 : 1)).lerp(haze, R.pale);
          list.push([x, R.y + (y + 0.5) * st, z, R.cell, st, R.cell, col.getHex()]);
        }
        if (R.pale < 0.1 && hash(i, j, 31) > 0.86) { const s = 0.18 + hash(i, j, 32) * 0.22; for (const [a, b, q] of [[0, 0.4, 1], [0.35, 0.3, 0.7], [-0.3, 0.75, 0.6]]) list.push([x + a * s, R.y + h * st + b * s, z + 0.1, s * q, s * q, s * q, col.set(pick(["#7f8a4a", "#8a9452", "#6f7c40"], i, j, b * 10 | 0)).getHex()]); }
      }
    }
    const m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ color: "#ffffff" }), list.length), d = new THREE.Object3D();
    list.forEach(([x, y, z, a, b, c, k], i) => { d.position.set(x, y, z); d.scale.set(a, b, c); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, col.setHex(k)); });
    m.frustumCulled = false; return m;
  };

  root.LessonCore.desertRange = desertRange;   // for the other kits (history-saints.js)

  // ───────── the bank of the Jordan ─────────
  SETS["andrew-jordan"] = function (THREE, scene, opts) {
    const base = SETS.jordan(THREE, scene, opts), m4 = new THREE.Matrix4();
    scene.fog = new THREE.Fog("#e6dcc4", 16, 46);
    scene.traverse((o) => {                                               // the sand by the water is trodden flat where they stand and walk
      if (!o.isInstancedMesh || Math.abs(o.position.y + 0.25) > 0.001) return;
      for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m4); const e = m4.elements; if (e[13] > 0.25 && Math.abs(e[12]) < 5 && e[14] > 0.3) { e[13] -= 0.25; o.setMatrixAt(i, m4); } }
      o.instanceMatrix.needsUpdate = true;
    });
    // the far side (his note, Dec 23: "needs details, especially the mountain range"): the flat row of hills and the plain palms
    // make room for a mountain range, reeds along the water, willows, bushes, rocks and coconut-kit palms
    for (const o of scene.children) { const g = o.geometry?.parameters; if (o.position.z === -18 || (g && ((g.width === 0.2 && g.height === 0.32) || (g.width === 1.1 && g.height === 0.08) || (g.width === 0.05 && g.depth === 0.05)))) o.visible = false; }
    const { fineLayer, aside, oliveVox } = root.LessonCore.voxels, bank = again("jordan", () => {
    const F = fineLayer(0.05), G = fineLayer(0.1), edge = (x, s) => (-2 - Math.sin(x * 4 * 0.12) * 2 + s * 6) * 0.25;   // the river's two edges
    for (let i = 0; i < 150; i++) {                                        // reeds, some with brown heads
      const far = i % 5 !== 0, x = -8.5 + hash(i, 41) * 17, z = edge(x, far ? -1 : 1) + (far ? -1 : 1) * (0.05 + hash(i, 42) * 0.3); if (!far && Math.abs(x) < 3.6) continue;
      const t = 0.35 + hash(i, 43) * 0.55, lean = hash(i, 44) > 0.5 ? 0.05 : -0.05; F.box(x, 0, z, x + 0.05, t * 0.6, z + 0.05, pick(["#6a8a3a", "#7a9a44", "#5c7c34"], i, 1, 1)); F.box(x + lean, t * 0.6, z, x + lean + 0.05, t, z + 0.05, "#86a44e"); if (i % 3 === 0) F.box(x + lean, t, z, x + lean + 0.05, t + 0.15, z + 0.05, "#7a5030");
    }
    for (let i = 0; i < 46; i++) {                                         // green bushes near the water, dry ones and stones farther back
      const z = -2.9 - hash(i, 51) * 6.4, x = -10 + hash(i, 52) * 20, q = 0.14 + hash(i, 53) * 0.2; if (hash(i, 54) > 0.42) F.ball(x, q * 0.5, z, q * 1.3, q, q * 1.1, (a, b, c) => pick(z > -5 ? ["#5f8f3e", "#6e9e48", "#528036"] : ["#9a9a56", "#8a8c4a", "#a8a662"], a, b, c), 0.3);
      else F.ball(x, q * 0.3, z, q * 1.2, q * 0.8, q, (a, b, c) => pick(["#c2a47c", "#b0926a", "#d0b48c"], a >> 1, b >> 1, c >> 1), 0.12);
    }
    for (let x = -100; x < 100; x++) for (let k = 0; k < 7; k++) { const X = x * 0.1, z = edge(X, -1) - 0.45 - k * 0.1; if (hash(x >> 1, k, 61) > 0.25 + k * 0.1) G.set(x, 0, Math.round(z * 10), pick(["#7fa048", "#8aac52", "#73943f"], x >> 1, k, 2)); }   // grass along the far edge
    return [desertRange(THREE, -10.4), aside(F.mesh(THREE)), aside(G.mesh(THREE, { cast: false }), 2)]; });
    for (const m of bank) { const c = m.clone(); c.frustumCulled = m.frustumCulled; scene.add(c); }
    [[-5.6, -4.6, 1, 0.05, 0.6], [-6.5, -5.3, 3, 0.042, 2.4], [5.9, -4.9, 2, 0.05, 2.9], [3.6, -6.4, 4, 0.04, 0.2]].forEach(([x, z, n, k, r]) => putOnce(THREE, scene, `palm${n}/${k}`, () => palmVox(n), k, x, 0, z, r));
    [[-3.3, -5.0, 3, 0.07], [1.9, -5.4, 7, 0.062], [7.6, -4.0, 11, 0.075], [-8.2, -3.6, 5, 0.07]].forEach(([x, z, n, k], i) => { const t = putOnce(THREE, scene, `olive${n}/${k}`, () => oliveVox(n), k, x, 0, z, i * 1.3); t.castShadow = true; });
    return { ...base,
      marks: { ...base.marks, baptist: { pos: [-0.35, 0, 1.75], face: 0.9 }, andrew: { pos: [-1.45, 0, 2.15], face: 1.0 }, friend: { pos: [-2.5, 0, 1.7], face: 0.95 }, "pass-1": { pos: [4.4, 0, 1.75], face: -1.4 }, "pass-2": { pos: [2.0, 0, 1.85], face: -0.95 },
        "meet-2": { pos: [-0.45, 0, 1.85], face: 0.95 }, "meet-1": { pos: [0.72, 0, 2.2], face: 0.85 }, tell: { pos: [0.95, 0, 1.95], face: -0.9 } },
      shots: { ...base.shots, bank: { pos: [0.05, 1.9, 7.2], look: [0.05, 0.85, 1.0] }, meet: { pos: [0.75, 1.55, 5.7], look: [0.75, 0.75, 1.6] }, ask: { pos: [0.3, 2.0, 7.4], look: [0.3, 0.0, 1.0] } } };
  };

  // ───────── the lake of Galilee, for the saints ─────────
  SETS["saints-shore"] = function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS["galilee-day"](THREE, scene, opts);
    const spots = Object.entries(base.marks).filter(([k]) => k !== "boat").map(([, m]) => [m.pos[0], m.pos[2], 0.4]);
    const { tall } = shoreGround(THREE, scene, before, { key: "shore", pad: [-6.6, -2.7, 0.9, 0.6, 0.3, 0.9], tall: 1.9, beach: -4.75, flat: spots,
      path: [[-9, 1.9], [-6.2, 1.3], [-3.4, 1.45], [-0.6, 1.75], [2.4, 1.6], [5.2, 2.1], [9, 1.7]],
      drifts: [[-2.6, 0.6, "#e8574a"], [-4.9, 0.4, "#f0d060"], [-1.9, -3.5, "#b07ad0"], [-3.1, -3.7, "#f0a0b8"], [5.6, -0.4, "#e8574a"], [5.3, 1.1, "#fbf6ee"], [0.6, 2.6, "#f0d060"], [3.4, 2.5, "#e8574a"], [-6.9, 0.2, "#fbf6ee"], [6.7, -1.6, "#f0a0b8"], [-1.4, 2.5, "#f08a3c"]],
      rocks: [[-4.6, -4.2, 0.34], [-4.0, -4.6, 0.22], [-7.8, -4.4, 0.4], [-2.3, 0.0, 0.2], [6.2, 0.4, 0.24], [-5.6, -0.6, 0.26], [4.9, 2.0, 0.2]],
      bushes: [[-2.5, -3.0, 0.24, "#f0a0b8"], [-5.0, -1.4, 0.3], [-7.6, -1.4, 0.4, "#fbf6ee"], [6.6, -0.6, 0.3], [-3.7, 0.2, 0.2, "#f0d060"]],
      grass: ["#7cb058", "#74a850", "#84b860", "#6c9e4a"], high: ["#8cbc62", "#84b45a", "#94c46a", "#7cac54"], stone: ["#d8ccb0", "#ccc0a2", "#e0d6bc"], sand: ["#dccb9c", "#d2c08e", "#e4d6ac"], rock: ["#b4ac9a", "#a8a08e", "#c0b8a6", "#9a9282"] });
    const { oliveVox } = root.LessonCore.voxels;
    [[-6.6, -2.7, 3], [5.6, -2.6, 7], [7.2, 1.2, 11], [-9.0, -0.4, 5], [-9.8, -3.2, 9]].forEach(([x, z, n], i) => putOnce(THREE, scene, `olive${n}`, () => oliveVox(n), 0.075, x, tall(x, z) - 0.05, z, i * 1.3));
    return { ...base, ground: tall, ...without(base, -3.2, -2.7), marks: { ...onGround(base.marks, tall), boat: base.marks.boat } };
  };

  // ───────── Patras in Greece ─────────
  SETS.patras = function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS["galilee-day"](THREE, scene, opts), T = [-6.3, -2.95];
    const marks = { cross: { pos: [-3.45, 0, -3.0], face: 0.3 }, preach: { pos: [-2.65, 0, -1.5], face: 0.9 }, "cross-side": { pos: [-2.12, 0, -2.35], face: 0.35 },
      g1: { pos: [-1.15, 0, -2.45], face: -0.75 }, g2: { pos: [0.1, 0, -2.1], face: -0.8 }, g3: { pos: [-1.15, 0, -1.2], face: -0.9 }, g4: { pos: [1.15, 0, -1.75], face: -0.8 }, g5: { pos: [0.45, 0, -0.95], face: -0.95 }, g6: { pos: [1.35, 0, -0.65], face: -0.95 } };
    const { tall } = shoreGround(THREE, scene, before, { key: "patras", pad: [...T, 1.95, 1.4, 0.32, 0.9], tall: 1.7, beach: -4.9, flat: Object.entries(marks).map(([k, m]) => [m.pos[0], m.pos[2], k === "cross" ? 0.6 : 0.42]),
      path: [[-5.7, -1.4], [-4.7, -0.5], [-3.2, -0.1], [-1.2, 0.35], [1.4, 0.7], [4.5, 1.6], [8, 2.2]],
      drifts: [[-4.3, 0.7, "#e8574a"], [-7.6, 0.2, "#f0d060"], [-2.2, 1.4, "#fbf6ee"], [-8.7, -1.6, "#b07ad0"], [-4.3, -1.9, "#e8574a"], [0.6, 1.9, "#f0a0b8"], [2.9, -0.2, "#e8574a"], [3.4, 2.2, "#f0d060"], [-6.2, 1.6, "#fbf6ee"], [5.4, 0.1, "#b07ad0"]],
      rocks: [[-4.15, -3.9, 0.3], [-3.7, -4.4, 0.22], [-8.6, -3.4, 0.42], [-8.9, -0.4, 0.3], [-5.0, 0.9, 0.24], [-7.4, -4.9, 0.4], [-5.6, -5.0, 0.34], [2.6, 1.3, 0.2], [4.9, -1.9, 0.26]],
      bushes: [[-8.5, -2.4, 0.42], [-4.2, -0.9 + 0.35, 0.2, "#f0a0b8"], [-7.4, -0.7, 0.34, "#fbf6ee"], [-4.75, -4.35, 0.26], [5.8, -0.8, 0.3, "#f0a0b8"]],
      grass: ["#8fb45e", "#86aa56", "#98bc68", "#7e9e4e"], high: ["#a2b86a", "#96ae60", "#acc074", "#8ca656"], stone: ["#e2d6ba", "#d6c8aa", "#ece2ca"], sand: ["#e0d0a2", "#d8c898", "#e8daae"], rock: ["#c0b8a4", "#b2a994", "#cdc5b2", "#a69d88"] });
    const { oliveVox, cypressVox } = root.LessonCore.voxels;
    putOnce(THREE, scene, "temple", templeVox, 0.042, T[0], tall(...T) - 0.03, T[1], 0.32);
    [[-9.4, -1.2, 3], [-10.2, -3.6, 7], [5.7, -2.7, 5], [7.3, 1.2, 11], [-8.6, 1.4, 9]].forEach(([x, z, n], i) => putOnce(THREE, scene, `olive${n}`, () => oliveVox(n), 0.075, x, tall(x, z) - 0.05, z, i * 1.3));
    if (cypressVox) [[-8.75, -4.1, 0.05], [-9.4, -2.5, 0.058], [-4.35, -1.35 - 3.35, 0.036]].forEach(([x, z, k], i) => putOnce(THREE, scene, `cypress${i}`, () => cypressVox(i + 2), k, x, tall(x, z) - 0.05, z, i));
    return { ...base, ground: tall,
      ...without(base, -3.2, -2.7),
      marks: onGround({ ...base.marks, ...marks }, tall),
      shots: { ...base.shots, wide: { pos: [-0.35, 2.3, 4.6], look: [-1.2, 1.15, -2.2] }, cross: { pos: [-1.6, 1.9, 1.7], look: [-3.0, 1.35, -2.8] }, ask: { pos: [-1.0, 2.7, 5.9], look: [-1.9, 0.55, -2.6] } } };
  };

  // ───────── the road to Judea ─────────
  SETS["thomas-road"] = function (THREE, scene, opts) {
    const base = SETS["jericho-road"](THREE, scene, opts);
    near(scene, 1.7, 0.55, 0.3);                                         // nobody's bag lies here
    return { ...base,
      marks: { r1: { pos: [1.35, 0, -0.95], face: -0.65 }, r2: { pos: [0.25, 0, -0.5], face: 0.5 }, r3: { pos: [-0.85, 0, -1.15], face: 0.75 }, r4: { pos: [-1.35, 0, -0.1], face: 0.8 }, r5: { pos: [-2.1, 0, -1.1], face: 0.8 }, r6: { pos: [-2.65, 0, -0.15], face: 0.8 } },
      shots: { ...base.shots, wide: { pos: [-0.2, 1.9, 4.9], look: [-0.3, 0.85, -0.9] }, brave: { pos: [0.4, 1.5, 3.1], look: [0.25, 0.75, -0.7] }, ask: { pos: [-0.2, 2.05, 5.4], look: [-0.3, 0.05, -0.9] } } };
  };

  // ───────── the locked room ─────────
  SETS["thomas-room"] = function (THREE, scene, opts) {
    const base = SETS["apostles-room"](THREE, scene, opts);
    return { ...base,
      marks: { ...base.marks, door: { pos: [-3.7, 0, 1.6], face: 1.5 }, thomas: { pos: [-1.2, 0, 0.8], face: 0.4 }, "thomas-near": { pos: [-1.05, 0, 0.15], face: 1.05 }, "thomas-kneel": { pos: [-0.98, 0, 0.15], face: 1.1 } },
      shots: { ...base.shots, meet: { pos: [0.55, 1.55, 3.4], look: [-0.25, 0.8, -0.4] }, ask: { pos: [0.3, 2.4, 6.6], look: [0, 0.0, -0.8] } } };
  };

  // ───────── the coast of India ─────────
  SETS["india-shore"] = function (THREE, scene, opts) {
    const before = new Set(scene.children), base = SETS["galilee-day"](THREE, scene, opts), K = [-5.35, -2.75];
    const marks = { thomas: { pos: [0.05, 0, -1.75], face: 0.45 }, take: { pos: [0.05, 0, -1.75], face: 1.4 }, give: { pos: [-0.62, 0, -1.1], face: -0.62 }, king: { pos: [0.98, 0, -1.95], face: -1.1 },
      "poor-1": { pos: [-1.3, 0, -2.0], face: 0.75 }, "poor-2": { pos: [-1.35, 0, -0.75], face: 1.1 }, "poor-3": { pos: [-2.35, 0, -0.85], face: 0.8 }, i1: { pos: [2.1, 0, -1.85], face: -0.7 }, i2: { pos: [3.05, 0, -0.85], face: -0.8 }, i3: { pos: [0.75, 0, -3.0], face: -0.2 } };
    const { tall } = shoreGround(THREE, scene, before, { key: opts?.level ? `india-${opts.level}` : "india", pad: [...K, 1.75, 2.2, 0.42, 0.7], tall: 1.9, beach: -3.75, flat: [...Object.values(marks).map((m) => [m.pos[0], m.pos[2], 0.42]), ...(opts?.level || [])],   // `level: [[x, z, r], …]`: more level places to stand
      path: [[-4.45, -0.7], [-3.7, 0.0], [-2.3, 0.35], [-0.4, 0.2], [1.6, 0.35], [4.6, 0.9], [8, 1.0]],
      drifts: [[-3.1, 1.2, "#f08a3c"], [-7.9, 0.4, "#e8574a"], [-5.6, 0.7, "#f0d060"], [-2.9, -2.4, "#f0a0b8"], [-1.2, 1.5, "#f08a3c"], [2.7, 1.4, "#e8574a"], [4.6, -0.4, "#f0d060"], [0.9, 1.8, "#f0a0b8"], [-7.4, 1.8, "#fbf6ee"], [5.9, 1.9, "#f08a3c"]],
      rocks: [[-8.4, -4.2, 0.4], [-3.0, -3.5, 0.24], [-3.4, -4.7, 0.3], [-4.6, -5.35, 0.3], [-7.2, -5.1, 0.42], [-6.7, 0.5, 0.24], [3.7, 0.4, 0.2], [-2.7, 1.9, 0.22]],
      bushes: [[-7.7, -0.6, 0.42, "#e8478a"], [-3.15, -1.75, 0.24, "#e8478a"], [-2.9, -3.05, 0.26], [-8.3, -2.2, 0.5], [-6.9, 0.1, 0.24, "#f0d060"], [4.4, -2.2, 0.28, "#e8478a"], [6.6, 0.8, 0.36], [-4.1, 1.7, 0.26, "#f0d060"]],
      grass: ["#6a9f50", "#629648", "#74a858", "#5a8c42"], high: ["#74a858", "#6a9e4e", "#7eb060", "#629446"], stone: ["#c89a6e", "#ba8a5e", "#d4a87c"], sand: ["#ecd9a8", "#e6d09c", "#f2e2b6"], rock: ["#a07058", "#94644e", "#ac7c62", "#885a46"] });
    [[-1.75, -4.4, 1, 0.06, 0.4], [6.2, -3.4, 2, 0.06, 2.7], [7.6, -0.6, 3, 0.064, 2.2], [-8.6, 0.6, 4, 0.06, 0.3], [5.0, -5.0, 5, 0.052, 3.4], [-9.2, -3.0, 6, 0.058, 1.2], [-10.4, -1.0, 7, 0.062, 2.0]].forEach(([x, z, s, k, r]) => putOnce(THREE, scene, `palm${s}/${k}`, () => palmVox(s), k, x, tall(x, z) - 0.04, z, r));
    return { ...base, ground: tall,
      ...without(base, -3.2, -2.7),
      marks: onGround({ ...base.marks, church: { pos: [...[K[0], 0, K[1]]], face: 0.42 }, land: { pos: [1.7, 0, -3.9], face: 0.1 }, ...marks }, tall),
      shots: { ...base.shots, wide: { pos: [0.6, 2.3, 5.4], look: [-0.5, 1.65, -2.8] }, story: { pos: [0.3, 1.8, 3.4], look: [0.0, 0.75, -1.5] }, gold: { pos: [-0.7, 1.45, 2.2], look: [-0.5, 0.65, -1.4] }, church: { pos: [-1.2, 2.2, 4.6], look: [-3.5, 2.1, -2.9] }, ask: { pos: [0.7, 2.1, 4.8], look: [0.7, 0.15, -1.7] } } };
  };
  // ───────── the mountain of the Transfiguration ─────────
  SETS.tabor = function (THREE, scene, opts) {
    const base = SETS["mount-of-olives"](THREE, scene, opts), { fineLayer, aside } = root.LessonCore.voxels;
    // only its sky, light and gathering clouds stay; the grass, trees and city make room for a real high mountain (his note, Dec 23)
    for (const o of scene.children) if ((o.isMesh || o.type === "Group") && o.position.y <= 0.001) o.visible = false;
    scene.fog = new THREE.Fog("#d2e6f4", 14, 46);
    const ST = ["#b0a48e", "#a49882", "#bcb09a", "#988c78"], GR = ["#7fa04e", "#759646", "#8aaa58"], soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
    const parts = again("tabor", () => {
      const G = fineLayer(0.1), F = fineLayer(0.05), L = fineLayer(0.4), C = fineLayer(0.2);
      // the summit: level where they stand, then steep rock on every side
      const top = (x, z) => { const dz = z + 0.6, d = Math.hypot(x / 3.95, dz / (dz < 0 ? 2.75 : 5.2)) + 0.05 * Math.sin(Math.atan2(dz, x) * 5), n = 0.3 * Math.sin(x * 1.7 + 1) * Math.cos(z * 1.4) + 0.16 * Math.sin(x * 3.7 + z * 2.6); return d < 1 ? 0 : -Math.pow(d - 1, 0.9) * 6.5 + n * soft((d - 1) * 4) * 1.6; };
      for (let i = -86; i < 86; i++) for (let j = -70; j < 60; j++) {
        const x = (i + 0.5) * 0.1, z = (j + 0.5) * 0.1, h = Math.round(top(x, z) * 10); if (h < -52) continue;
        const green = hash(i >> 2, j >> 2, 3) * 0.5 + hash(i >> 3, j >> 3, 8) * 0.5 > 0.6 + Math.min(0.4, -h * 0.03);
        for (let y = Math.max(-54, h - 9); y < h; y++) G.set(i, y, j, y === h - 1 && green ? pick(GR, i >> 1, 1, j >> 1) : pick(ST, i >> 1, y >> 1, j >> 1));
      }
      const Y = (x, z) => Math.round(top(x, z) * 10) / 10;
      // the flat rock Jesus stands on, narrow enough that nobody stands in it
      for (let x = -15; x < 15; x++) for (let z = -13; z < 13; z++) { const d = Math.hypot((x + 0.5) / 15, (z + 0.5) / 13) + hash(x >> 2, z >> 2, 5) * 0.12; for (let y = 0; y < 5; y++) if (d < 1.02 - y * 0.035) F.set(x, y, z - 46, pick(["#c6baa2", "#bcb098", "#d0c4ac"], x >> 1, y, z >> 1)); }
      for (const [x, z, r] of [[-4.5, -1.7, 0.62], [-3.9, -2.75, 0.42], [4.4, -1.9, 0.6], [3.6, -3.0, 0.36], [4.1, 1.0, 0.34], [-4.3, 1.1, 0.4], [-2.5, -3.2, 0.24], [2.4, -3.35, 0.26]]) F.ball(x, Y(x, z) + r * 0.3, z, r, r * 0.8, r * 0.86, (a, b, q) => pick(ST, a >> 1, b >> 1, q >> 1), 0.14);
      for (let i = 0; i < 260; i++) {                                      // thin mountain grass and small flowers, clear of everyone's feet
        const x = -4.6 + hash(i, 21) * 9.2, z = -3.6 + hash(i, 22) * 7; if ([[0, -2.3, 1.05], [-1.75, -2.35, 0.5], [1.75, -2.35, 0.5], [-2.2, 0.15, 0.5], [2.6, 0.1, 0.5], [-3.2, -0.5, 0.5]].some(([a, b, r]) => Math.hypot(x - a, z - b) < r)) continue;
        const y = Y(x, z), t = 0.05 + Math.floor(hash(i, 23) * 3) * 0.05; F.box(x, y, z, x + 0.05, y + t, z + 0.05, pick(["#6a8c3e", "#7a9c4a", "#5e8038"], i, 1)); if (hash(i, 24) > 0.6) F.box(x, y + t, z, x + 0.05, y + t + 0.05, z + 0.05, ["#ffffff", "#f6d860", "#c09ae0", "#e8788a"][i % 4]);
      }
      // far, far below: fields, a lake, a village like crumbs, lower hills
      const LY = -5.2; for (let x = -75; x < 75; x++) for (let z = -86; z < 14; z++) { const lake = Math.hypot((x - 26) / 20, (z + 66) / 9) < 1 + Math.sin(x * 0.3) * 0.06, f = hash(Math.floor((x + z * 0.3) / 7), Math.floor(z / 5), 4); L.set(x, Math.round(LY / 0.4), z, lake ? pick(["#7ab8d8", "#86c0de", "#70b0d2"], x >> 2, z) : (x + z) % 23 === 0 ? "#d8c89a" : pick(f < 0.3 ? ["#d8c474", "#d0bc6c"] : f < 0.65 ? ["#8cb45c", "#84ac56"] : ["#a4c070", "#9cb86a"], x >> 1, z >> 1)); }
      for (const [x, z, w, h, c] of [[-22, -30, 9, 3.6, 0], [-9, -33.5, 8, 2.6, 1], [5, -33.5, 7, 2.2, 0], [24, -31, 9, 3.8, 1], [-15, -24, 5, 2.2, 1], [15.5, -22.5, 4.4, 1.8, 0]]) L.ball(x, LY, z, w, h, w * 0.45, (a, b, q) => pick(c ? ["#8aa878", "#7f9e70", "#96b282"] : ["#94a68c", "#889a82", "#a0b096"], a >> 1, b, q >> 1), 0.1);
      for (let i = 0; i < 16; i++) { const x = -7 + (i % 6) * 0.9 + hash(i, 31) * 0.4, z = -24.5 - Math.floor(i / 6) * 1.1; C.box(x, LY + 0.2, z, x + 0.6, LY + 0.8, z + 0.6, "#efe4cc"); C.box(x, LY + 0.8, z, x + 0.6, LY + 1.0, z + 0.6, "#c0785a"); }
      return [G.mesh(THREE, { cast: false }), aside(F.mesh(THREE)), L.mesh(THREE, { cast: false, recv: false }), C.mesh(THREE, { cast: false, recv: false })];
    });
    for (const m of parts) { const c = m.clone(); c.frustumCulled = false; scene.add(c); }
    // clouds lower than their feet
    const low = again("tabor-clouds", () => [0, 1, 2].map((n) => { const W = fineLayer(0.2); for (let k = 0; k < 7; k++) W.ball((k - 3) * 0.75, hash(k, n, 1) * 0.3, (hash(k, n, 2) - 0.5) * 0.8, 0.7 + hash(k, n, 3) * 0.35, 0.45 + hash(k, n, 4) * 0.4, 0.65, (a, b) => (b < 0 ? "#cfdeec" : b < 1 ? "#ecf3f9" : "#ffffff"), 0.04); return W.mesh(THREE, { cast: false, recv: false, mat: { emissive: new THREE.Color("#4e565e") } }); }));
    const sea = [[-8.6, -2.0, -8], [-4.4, -3.2, -12.5], [8.8, -1.9, -8.5], [4.6, -3.1, -13], [-13, -2.6, -17], [13.5, -2.4, -17], [0.2, -3.6, -19]].map(([x, y, z], i) => { const m = low[i % 3].clone(); m.position.set(x, y, z); m.scale.setScalar(0.85 + hash(i, 9) * 0.5); m.frustumCulled = false; scene.add(m); return [m, x]; });
    // Moses and Elijah come in light: a glow behind each that opens first and then stays, soft
    const px = new Uint8Array(64 * 64 * 4); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const k = soft(1 - Math.hypot(x - 31.5, y - 31.5) / 32); px.set([255, 240, 190 + 40 * k, 255 * Math.pow(k, 1.3)], (y * 64 + x) * 4); }
    const tex = new THREE.DataTexture(px, 64, 64, THREE.RGBAFormat); tex.magFilter = tex.minFilter = THREE.LinearFilter; tex.needsUpdate = true;
    const glows = [-1.75, 1.75].map((x) => { const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false })); p.position.set(x, 0.75, -2.75); p.userData.ignoreBounds = true; p.visible = false; scene.add(p); return p; });
    let come = 0;
    return { ...base, solids: [[0, -2.3, 1.5, 1.3, 0.24], [-4.5, -1.7, 1.2, 1.1, 0.7], [4.4, -1.9, 1.2, 1.1, 0.7]], solidNames: ["the flat rock", "a boulder", "a boulder"],
      parts: { ...base.parts, "tabor.come": { fade: 1.8, set(k) { come = k; } } },
      tick(t, idle) { base.tick?.(t, idle); sea.forEach(([m, x], i) => { m.position.x = x + Math.sin(idle * 0.05 + i * 1.7) * 0.8; }); const o = come <= 0 ? 0 : 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, come)); for (const p of glows) { p.visible = come > 0; p.material.opacity = o * Math.min(1, come * 6); p.scale.setScalar(1.6 + 1.1 * Math.sin(Math.PI * Math.min(1, come))); } },
      marks: { ...base.marks, jesus: { pos: [0, 0.25, -2.3], face: 0 }, moses: { pos: [-1.75, 0, -2.35], face: 0.5 }, elijah: { pos: [1.75, 0, -2.35], face: -0.5 }, peter: { pos: [-2.2, 0, 0.15], face: 0.95 }, james: { pos: [2.6, 0, 0.1], face: -0.8 }, john: { pos: [-3.2, 0, -0.5], face: 1.0 } },
      shots: { ...base.shots, wide: { pos: [0.2, 2.9, 6.0], look: [0, 0.55, -1.6] }, light: { pos: [0.1, 2.7, 7.6], look: [0, 1.3, -1.6] }, ask: { pos: [0.2, 3.1, 6.8], look: [0, 0.0, -1.4] } } };
  };

  // ───────── Santiago, the end of the pilgrims' road ─────────
  SETS.santiago = function (THREE, scene, opts) {
    const base = SETS["church-green"](THREE, scene, opts);
    // the green's loose slabs and patches lay on top of the ground, so feet sank in them (his note, Dec 23): one level ground of
    // small blocks instead, the path's stones in it; the step for a back row goes too
    const { fineLayer, aside } = root.LessonCore.voxels;
    for (const o of scene.children) { const g = o.isMesh && !o.isInstancedMesh && o.geometry.parameters; if (g && ((g.height < 0.031 && o.position.y < 0.06) || (o.position.z > -3 && o.position.z < -1.8 && o.position.y < 0.31))) o.visible = false; else if (g && g.width === 60) o.position.y = -0.12; }
    for (const m of again("santiago", () => {
      const G = fineLayer(0.1), F = fineLayer(0.05), GR = ["#6aa04c", "#629646", "#74aa56", "#6ca350"], S = ["#c8ba9c", "#bcae90", "#d4c7aa", "#b2a486"];
      const half = (z) => 0.95 + Math.sin(z * 1.1) * 0.08 + Math.max(0, -z - 4) * 0.22, on = (x, z) => Math.abs(x) < half(z);
      for (let i = -130; i < 130; i++) for (let k = -90; k < 75; k++) { const x = (i + 0.5) * 0.1, z = (k + 0.5) * 0.1; let c = pick(GR, i >> 1, k >> 1);
        if (on(x, z)) { const r = Math.floor((k + 90) / 4), u = i + 200 + (r % 2) * 3; c = (k + 90) % 4 === 0 || u % 6 === 0 ? "#9c8f74" : pick(S, Math.floor(u / 6), r); }
        G.set(i, -1, k, c); }
      for (let i = 0; i < 420; i++) { const x = -9 + hash(i, 21) * 18, z = -6.5 + hash(i, 22) * 11, people = [[1.75, 0.6], [2.95, -0.35], [-3.3, 0.1], [4.1, 0.6], [-1.95, 1.0]].some(([a, b]) => Math.hypot(x - a, z - b) < 0.6); if (on(x, z) || people) continue;
        const t = 0.05 + Math.floor(hash(i, 23) * 3) * 0.05; F.box(x, 0, z, x + 0.05, t, z + 0.05, pick(["#4f8a3a", "#5a9644", "#467e34"], i, 1)); if (hash(i, 24) > 0.55) F.box(x, t, z, x + 0.05, t + 0.05, z + 0.05, ["#ffffff", "#f6d860", "#e8574a", "#c09ae0"][i % 4]); }
      return [G.mesh(THREE, { cast: false }), aside(F.mesh(THREE))]; })) scene.add(m.clone());
    put(THREE, scene, cathedralVox(), 0.066, 0, 0, -9.4);
    return { ...base, solids: [[0, -10.6, 7.6, 7, 9]],
      marks: { ...base.marks, stone: { pos: [-1.95, 0, 1.0], face: 0.35 }, james: { pos: [0.95, 0, 0.7], face: -0.35 }, w1: { pos: [-0.45, 0, -0.75], face: 0.35 }, w2: { pos: [2.35, 0, -0.2], face: -0.45 }, w3: { pos: [-3.3, 0, 0.1], face: 0.55 }, w4: { pos: [3.45, 0, 0.75], face: -0.7 } },
      shots: { ...base.shots, wide: { pos: [0.3, 1.9, 9.6], look: [0, 2.2, -5.0] }, story: { pos: [0.2, 1.6, 5.3], look: [0.1, 1.15, -1.4] }, stone: { pos: [-1.2, 1.05, 3.4], look: [-1.6, 0.62, 0.9] }, ask: { pos: [0.2, 2.3, 7.0], look: [0, 0.5, -1.0] } } };
  };

  // ───────── Bethany ─────────
  SETS["bethany-home"] = function (THREE, scene, opts) {
    const base = SETS["nazareth-home"](THREE, scene, opts);
    return { ...base,
      marks: { ...base.marks, jesus: { pos: [-0.75, 0, -0.55], face: 0.35 }, sister: { pos: [-1.35, 0, 0.3], face: 0.95 }, martha: { pos: [1.15, 0, 0.0], face: -0.35 }, "martha-ask": { pos: [0.5, 0, -0.25], face: -0.6 } },
      shots: { ...base.shots, wide: { pos: [0.05, 1.5, 3.9], look: [0, 0.8, -0.9] }, ask: { pos: [0.05, 1.7, 4.0], look: [0, 0.45, -0.6] } } };
  };
  SETS["bethany-road"] = function (THREE, scene, opts) {
    const base = SETS["fathers-house"](THREE, scene, opts);
    return { ...base,
      marks: { ...base.marks, door: base.marks.father, martha: { pos: [-0.5, 0, -0.7], face: 0.75 }, jesus: { pos: [0.65, 0, -0.75], face: -0.65 }, p1: { pos: [1.75, 0, -1.25], face: -0.75 }, p2: { pos: [1.05, 0, -2.1], face: -0.6 } },
      shots: { ...base.shots, meet: { pos: [0.2, 1.4, 3.1], look: [0.2, 0.8, -0.8] }, ask: { pos: [0.1, 1.9, 4.6], look: [-0.1, 0.45, -1.0] } } };
  };
  SETS["bethany-tomb"] = function (THREE, scene, opts) {
    const base = SETS["easter-garden"](THREE, scene, { ...opts, crosses: false });
    scene.background = new THREE.Color("#a8d4f0"); scene.fog = new THREE.Fog("#d8e6ec", 18, 44);
    return { ...base,
      marks: { ...base.marks, jesus: { pos: [1.35, 0, 0.35], face: 0.6 }, martha: { pos: [0.3, 0, 0.45], face: 0.75 }, sister: { pos: [-0.7, 0, 0.1], face: 0.85 }, "lazarus-in": { pos: [3.0, 0, -3.0], face: 0 }, lazarus: { pos: [2.95, 0, -0.75], face: -0.35 }, f1: { pos: [4.6, 0, 0.1], face: -0.9 }, f2: { pos: [-1.6, 0, 0.75], face: 0.95 } },
      shots: { ...base.shots, wide: { pos: [1.5, 1.85, 5.9], look: [1.55, 0.95, -1.2] }, close: { pos: [2.1, 1.5, 4.0], look: [2.0, 0.8, -0.8] }, ask: { pos: [1.5, 2.1, 6.2], look: [1.55, 0.4, -0.8] } } };
  };
  SETS["bethany-supper"] = function (THREE, scene, opts) {
    const base = SETS["matthews-house"](THREE, scene, opts);
    for (const o of scene.children) if (o.position.x > 4.2 && o.position.z > 1.9 && o.position.z < 3.6 && o.position.y > 0.2 && o.position.y < 1.6) o.visible = false;   // no tax collector's coins here
    return { ...base,
      marks: { ...base.marks, martha: { pos: [-2.55, 0, 0.95], face: 0.75 }, basket: { pos: [-1.35, 0, 1.45], face: 0.2 } }, solids: base.solids?.slice(0, 3),
      shots: { ...base.shots, wide: { pos: [-0.2, 1.95, 6.4], look: [-0.4, 0.9, -0.7] }, ask: { pos: [-0.2, 2.1, 6.6], look: [-0.4, 0.3, -0.7] } } };
  };

  /* bread-basket: the shared basket of loaves (`basket-bread`), here with a tap. */
  PROPS["bread-basket"] = prop(() => root.LessonCore.fine.model("basket-bread"), 0.036, { name: "bread", box: [0.7, 0.6, 0.7], at: [0, 0.28, 0] });

  // ───────── the emperor's hall ─────────
  SETS["herod-hall"] = (THREE, scene, opts) => { const base = SETS["throne-hall"](THREE, scene, opts); return { ...base, marks: { ...base.marks, king: { pos: [0, 0.54, -3.25], face: 0 } } }; };
  SETS["egg-hall"] = function (THREE, scene, opts) {
    const base = SETS["throne-hall"](THREE, scene, { style: "roman", ...opts }), egg = new THREE.Group(), pale = shell(eggOnly(false)).mesh(THREE, 0.0125), red = shell(eggOnly(true)).mesh(THREE, 0.0125), box = boxer(THREE, scene);
    for (const m of [pale, red]) { m.position.y = -0.13; egg.add(m); } red.visible = false; scene.add(egg); egg.userData.box = new THREE.Vector3(0.2, 0.26, 0.2);
    for (const [w, h, y, c] of [[0.5, 0.08, 0.04, "#d8d0c4"], [0.34, 0.6, 0.38, "#ece6da"], [0.5, 0.08, 0.72, "#d8d0c4"]]) box(w, h, w, c, 0.1, y, 0.35);                    // a marble post for the egg in its cup
    return { ...base, held: { ...base.held, egg },
      parts: opts?.still ? {} : { ...base.parts, "egg.red": { fade: 0.4, set(k) { red.visible = k > 0.5; pale.visible = !red.visible; } } },
      marks: { ...base.marks, emperor: { pos: [1.15, 0, -0.7], face: -0.6 }, mary: { pos: [-1.0, 0, -0.35], face: 0.7 }, egg: { pos: [0.1, 0.76, 0.35], face: 0 } },
      shots: { ...base.shots, wide: { pos: [0.2, 1.9, 5.4], look: [0.05, 1.3, -1.6] }, talk: { pos: [0.1, 1.45, 3.5], look: [0.05, 0.85, -0.5] }, egg: { pos: [0.1, 1.25, 2.3], look: [0.05, 0.85, 0.2] }, ask: { pos: [0.1, 1.9, 4.6], look: [0.05, 0.4, -0.5] } } };
  };
})(typeof window !== "undefined" ? window : globalThis);
