// What every course party shares (Dec 2026): the instruments, how people dance, and the things a party is dressed with. Loaded before party-<course>.js.
//   LessonCore.party.dress(THREE, scene, opts, base, { marks, still, solids, names }) gives a set its tools:
//     lib(slug, size, x, y, z, turn, mat)   a model from the library (its slug must be listed for the set in scripts/three.mjs)
//     cloth(x, z, w, d, h)   a table with an embroidered cloth (gives its height)      light(x, y, z, size)   a little flame      glowAt(x, y, z, size)   a soft glow
//     direct(...)            hand it on as the set's `direct`: everybody dances by their `party:` list          frame(idle)   call it in the set's tick: petals, flames, glows
//     petals: false   (an option) no petals: the set has its own weather
//     since(b)   for a surprise at the end of the round: the beats since beat `b` (it may go on into the next round), or -1 when it isn't on (never in the welcome)
//     many(mesh, n)   one model n times in one drawing (balloons, lanterns); place(i, x, y, z, turn, size, tip) puts number i
//     beat()   where the song is, in beats      ringer()   who holds the bell rope (`plays: rope`), if anybody
//   How people move: `party:` on a cast entry, see party-pray.js. The ring goes round the mark `host`.
//   A song in three (a waltz): `meter: 3` on the mark `host`. Then hops land, hands clap and steps begin on the first beat of each bar. Also (party-believe.js):
//     [b, cross, mark, west]   the Roman sign of the cross (without `west`: the Eastern one)
//     [b, line, way, back]     once round the closed way `marks[way].way` (a list of [x, z], evenly spaced), `back` meters behind its start: a line of children
//     [b, waltz, mark, turns]  two friends, hand in hand, turn round that mark (each starts on his own side of it)
//     [b, salsa, mark, lead]   two friends dance a salsa round that mark, face to face (each starts on his own side of it; the other one has `follow`): steps, a turn under his arm, steps to
//                              the side, a change of places. Its music is `praise-salsa` (music.js), four quick beats to a bar of three; a whole number of sixes is best, `[144, …]` to `[192, …]`.
//   On a cast entry: `taps: true` plays with both hands up and down (a piano, a glockenspiel); `hold: hold-close` is how the thing in `plays` is held, `holdAt: [x, y, z]` where it is from his hands (a figure with no drawn `hold-one` needs `hold: hold-out`, or his arms hang down).
//   How many stars: a cast entry with `stars: 2` comes when the child has 2 stars on every lesson, `stars: 3` with 3 on every one (three/player.js, `?party=1|2|3`);
//   the set gets `opts.stars`, and brings its animals from 2 and its big surprise at 3.
(function (root) {
  const { SETS, PROPS, Vox, critters, walkWay, walkAlong } = root.LessonCore;
  const { fineLayer, aside, unpack, mix, pick, LEAF, BLOOM } = root.LessonCore.fineTools || {};   // (a test opens each kit by itself)
  const hash = (i, j, k = 0) => (((Math.imul(i + 11, 73856093) ^ Math.imul(j + 7, 19349663) ^ Math.imul(k + 3, 83492791)) >>> 0) % 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k;
  const turnTo = (a, b, k) => a + (mod(b - a + Math.PI, Math.PI * 2) - Math.PI) * k;
  const GOLD = ["#e2b444", "#d6a636", "#eec25a"], WOOD = ["#8a5230", "#7e4a2a", "#965c38"];


  // ───────── the instruments, facing +z ─────────
  // a bandura, the many-stringed lute of Ukraine: a round pear-shaped body of light wood with a dark edge, a rosette, long strings to the
  // neck and short ones to the curved top of the body
  const banduraVox = () => {
    const v = new Vox(), R = 9;
    for (let x = -R - 1; x <= R + 1; x++) for (let y = -R - 1; y <= R + 6; y++) {
      const w = y > 2 ? R - (y - 2) * 0.42 + (x > 0 ? 1.1 : 0) : Math.sqrt(Math.max(0, (R + 0.4) ** 2 - (y - 2) ** 2)), d = Math.abs(x) - w; if (y < -R + 2 && Math.hypot(x, y - 2) > R + 0.4) continue; if (d > 0 || y > R + 4) continue;
      const rim = d > -1.2 || y > R + 3 || (y < 0 && Math.hypot(x, y - 2) > R - 0.7);
      for (let z = -3; z <= 1; z++) if (z > -3 || Math.hypot(x, y - 2) < R - 2) v.set(x, y, z, z === 1 && !rim ? pick(["#e2b878", "#dcb070", "#e8c084"], x >> 1, y >> 3) : z === 1 && (x + y) % 3 === 0 ? "#f0dcae" : pick(["#6e3a1e", "#7a4424", "#643318"], x, y, z));
    }
    for (let a = 0; a < 12; a++) { const p = [Math.round(Math.cos(a * 0.524) * 2.4), Math.round(Math.sin(a * 0.524) * 2.4) + 4]; v.set(p[0], p[1], 1, a % 2 ? "#8a2a20" : "#4a2412"); } for (let x = -1; x <= 1; x++) for (let y = 3; y <= 5; y++) v.set(x, y, 1, "#2c1810");
    v.box(-3, 12, -1, -1, 27, 0, (x, y) => pick(["#5c3018", "#683a20"], x, y >> 2)); for (let y = 28; y <= 31; y++) for (let x = -5 + (y > 29 ? 1 : 0); x <= -1; x++) for (let z = -2; z <= 0; z++) v.set(x, y, z, "#5c3018"); for (const [x, y] of [[-6, 28], [-6, 30], [0, 29], [0, 31]]) v.set(x, y, -1, "#f0e4c4");
    v.box(-5, -4, 2, 6, -4, 2, "#4a2412"); for (let y = -3; y <= 27; y++) { v.set(-3, y, y < 14 ? 2 : 1, "#f4ead0"); v.set(-1, y, y < 14 ? 2 : 1, "#f4ead0"); } for (const [x, h] of [[1, 12], [3, 11], [5, 10]]) for (let y = -3; y <= h; y++) v.set(x, y, 2, "#f4ead0");
    return v;
  };
  // a hand drum that stands on the ground: a round barrel of dark wood, ropes in a zigzag, a red band with gold, a pale skin
  const drumVox = () => {
    const v = new Vox(), H = 13, R = 12;
    for (let y = 0; y <= H; y++) { const r = R - 1.7 + 1.7 * Math.sin(Math.PI * Math.min(1, (y + 2) / (H + 2))); for (let x = -13; x <= 13; x++) for (let z = -13; z <= 13; z++) { const d = Math.hypot(x, z); if (d > r + 0.3 || (d < r - 1.6 && y !== H)) continue; const a = Math.floor((Math.atan2(z, x) + Math.PI) * 7.64), zig = Math.abs(mod(a, 8) - 4);
      v.set(x, y, z, y === H ? (d > r - 1 ? "#c9b184" : d < 4 ? pick(["#e6d6b2", "#e0cfa8"], x, z) : pick(["#f4ead2", "#efe3c6"], x, z)) : y >= H - 2 || y < 2 ? (mod(a, 4) < 1 ? "#e8bc4a" : pick(["#b8322c", "#a82a26"], a, y)) : zig === Math.round((y - 2) / 2) ? "#f2e6c8" : pick(WOOD, a >> 1, y >> 2)); } }
    return v;
  };
  // a tambourine: a red wooden hoop with gold stars, pairs of little cymbals, a pale skin
  const tambourineVox = () => {
    const v = new Vox(), R = 9; for (let x = -R; x <= R; x++) for (let y = -R; y <= R; y++) { const d = Math.hypot(x, y); if (d > R + 0.3) continue; if (d < R - 1.5) { v.set(x, y, 0, d < 2.6 ? "#d8c08e" : pick(["#f4ead2", "#efe4c8"], x, y)); continue; } const a = mod(Math.round((Math.atan2(y, x) / Math.PI) * 16), 32), slot = a % 6 < 2; for (let z = -2; z <= 1; z++) if (!(slot && (z === 0 || z === -1))) v.set(x, y, z, z === 1 && a % 6 === 4 ? "#f0d060" : pick(["#b8322c", "#a82a26", "#c43c34"], x, y)); if (slot) for (const z of [0, -1]) v.set(x, y, z, z ? "#caa040" : "#f2d070"); }
    for (const a of [0, 1.18, 2.36, 3.53, 4.71]) { const x = Math.round(Math.cos(a) * (R + 1)), y = Math.round(Math.sin(a) * (R + 1)); v.set(x, y, 0, "#f2d070"); v.set(x, y, -1, "#caa040"); }
    return v;
  };
  const asProp = (vox, size) => { const P = (THREE, { spec } = {}) => { const group = new THREE.Group(); group.add(vox().mesh(THREE, spec?.size ?? size)); return { group }; }; P.vox = vox; return P; };
  PROPS.bandura = asProp(banduraVox, 0.018); PROPS["hand-drum"] = asProp(drumVox, 0.0215); PROPS.tambourine = asProp(tambourineVox, 0.0165);

  // ───────── who does what, on which beat ─────────
  /** One person's plan as pieces of the song: { b0, b1, what, arg, p0, p1, way, len, f }. */
  function plan(c, marks, solids, beats) {
    const list = c.party || [[0, "sway"]], out = []; let pos = marks[c.mark].pos, face = marks[c.mark].face ?? 0;
    list.forEach(([b0, what, arg, more, via], i) => {
      const b1 = list[i + 1]?.[0] ?? beats, s = { b0, b1, what, arg, more, p0: pos, p1: pos, f: face };
      if (what === "go") {
        const to = marks[arg]; if (!to) throw new Error(`The party: no mark "${arg}".`);
        s.way = [...(via || []), arg].reduce(([from, way], m) => { if (!marks[m]) throw new Error(`The party: no mark "${m}".`); return [marks[m].pos, [...way, ...walkWay(from, marks[m].pos, solids)]]; }, [pos, []])[1]; s.len = s.way.reduce((n, p, k) => n + Math.hypot(p[0] - (k ? s.way[k - 1][0] : pos[0]), p[1] - (k ? s.way[k - 1][1] : pos[2])), 0);
        s.p1 = pos = to.pos; s.f = face = to.face ?? 0; s.speed = more ?? 0.75;
      } else if ((what === "watch" || what === "pray" || what === "cross") && marks[arg]) s.f = Math.atan2(marks[arg].pos[0] - pos[0], marks[arg].pos[2] - pos[2]);
      out.push(s);
    });
    out.end = pos; out.center = marks.host.pos; out.meter = marks.host.meter || 4; out.marks = marks; return out;
  }
  const HOP = { child: 0.15, grown: 0.075 };
  /** The place `d` meters along a closed way (a list of [x, z], evenly spaced), and which way it goes there. */
  function along(way, d) {
    const n = way.length, len = (way.len ??= way.reduce((a, p, i) => a + Math.hypot(way[(i + 1) % n][0] - p[0], way[(i + 1) % n][1] - p[1]), 0)), at = (q) => { const u = mod(q / len, 1) * n, i = Math.floor(u) % n, k = u - Math.floor(u), p = way[i], r = way[(i + 1) % n]; return [lerp(p[0], r[0], k), lerp(p[1], r[1], k)]; };
    const p = at(d), a = at(d - 0.12), b = at(d + 0.12); return { pos: p, len, heading: Math.atan2(b[0] - a[0], b[1] - a[1]) };
  }
  /** Where this person is `b` beats into the song, and what they do: written into the engine's `s`. */
  function dance(s, P, b, t, bpm, c, a, calm) {
    let i = P.length - 1; while (i > 0 && b < P[i].b0) i--;
    const g = P[i], was = P[(i + P.length - 1) % P.length], x = b - g.b0, left = g.b1 - b, amp = smooth(x / 2) * smooth(left / 1.5), id = a.group.id, small = /^child/.test(c.body), can = (p) => !a.made || a.made.includes(p);
    let face = turnTo(was.f, g.f, smooth(x / 1.4)); const pos = g.p0.slice(), sec = 60 / bpm;
    s.walk = null; s.pose = "stand"; s.prev = "stand"; s.poseAt = t - x * sec; s.roll = 0; s.clock = b * 0.3; s.head = [0, 0]; s.tilt = 0; s.eyes = "normal";
    const side = (d) => { pos[0] += Math.cos(face) * d; pos[2] -= Math.sin(face) * d; };
    const M3 = P.meter === 3, BAR = M3 ? 3 : 2, shut = (k) => (M3 ? k > 2.8 || k < 0.42 : k > 1 && k < 1.55), sway = (k = 1, per = M3 ? 6 : 4) => { const w = Math.sin((b / per) * Math.PI * 2 + (id % 2) * Math.PI) * k * amp; s.roll = -w * 0.055; side(w * 0.03); s.head = [0, w * 0.1]; };
    const swing = (n, on) => mod(n, 2) < 1 === on;
    switch (g.what) {
      case "hop": { if (calm) { sway(); break; } if (M3) { const per = g.arg === "b" ? 6 : 3, y = mod(b, per) - per + 1; sway(0.6); if (y > 0 && amp > 0.02) pos[1] += (small ? HOP.child : HOP.grown) * 4 * y * (1 - y) * amp; break; } const y = mod(b + (g.arg === "b" ? 1 : 0), 2); if (y > 1 && amp > 0.02) { const k = y - 1; pos[1] += (small ? HOP.child : HOP.grown) * 4 * k * (1 - k) * amp; } s.roll = Math.sin(b * Math.PI / 2 + (g.arg === "b" ? 1 : 0)) * 0.03 * amp; break; }
      case "clap": { const k = mod(b, BAR); s.pose = x < 0.5 || left < 0.5 || !can("hold-out") || !can("pray-standing") ? "stand" : shut(k) ? "pray-standing" : "hold-out"; sway(0.8); break; }
      case "step": { if (M3) { const q = mod(b, 12), n = Math.floor(q), to = [1, 2, 2, 3, 4, 4, 3, 2, 2, 1, 0, 0], f = to[(n + 11) % 12]; side(lerp(f, to[n], smooth((q - n) / 0.85)) * 0.13 * amp * (g.arg === "b" ? -1 : 1)); if (f !== to[n] && amp > 0.3 && q - n < 0.85) s.walk = { phase: (q - n) * Math.PI / 0.85 }; break; } const q = mod(b, 8), to = [1, 1, 2, 2, 1, 1, 0, 0], from = [0, 1, 1, 2, 2, 1, 1, 0], n = Math.floor(q), mv = from[n] !== to[n]; side(lerp(from[n], to[n], smooth((q - n) / 0.8)) * 0.24 * amp * (g.arg === "b" ? -1 : 1)); if (mv && amp > 0.3 && q - n < 0.8) s.walk = { phase: (q - n) * Math.PI / 0.8 }; break; }
      case "twirl": { const T = M3 ? 6 : 4, q = mod(x, T * 2); if (q < T && left > T - q) { face += Math.PI * 2 * smooth(q / T) * (id % 2 ? 1 : -1); s.walk = { phase: b * Math.PI }; } else sway(0.7); break; }
      case "wave": if (x > 0.3 && left > 0.3) s.pose = "wave"; sway(0.7); break;
      case "look": sway(0.8, 8); s.head = [-0.3 * amp, 0.25 * Math.sin(b * Math.PI / 16 + id) * amp]; break;
      case "sit": s.pose = g.arg || "sit"; s.head = [-0.08 * amp, Math.sin(b * Math.PI / 8 + id) * 0.12]; break;
      case "pray": s.pose = "pray-standing"; s.head = [0.16 * amp, 0]; s.clock = b * 0.15; break;
      case "cross": s.pose = g.more === "west" ? "cross" : "cross-east"; break;
      case "watch": { const k = mod(b, BAR), on = mod(b, M3 ? 24 : 32) > (M3 ? 12 : 16) && can("hold-out") && can("pray-standing"); if (on && x > 1 && left > 1) s.pose = shut(k) ? "pray-standing" : "hold-out"; sway(0.8); break; }
      case "line": case "waltz": {
        const span = g.b1 - g.b0, go = clamp((x - 1.4) / (span - 3.2)), e = 0.05, k = go < e ? go * go / (2 * e * (1 - e)) : go > 1 - e ? 1 - (1 - go) ** 2 / (2 * e * (1 - e)) : (go - e / 2) / (1 - e); let way;
        if (g.what === "line") { const W = P.marks[g.arg].way, w = along(W, -(g.more || 0)), q = along(W, k * w.len - (g.more || 0)); pos[0] = q.pos[0]; pos[2] = q.pos[1]; way = q.heading; s.pose = "hold-out"; s.carrying = true; }
        else { const C = P.marks[g.arg].pos, r = Math.hypot(g.p0[0] - C[0], g.p0[2] - C[2]), A = Math.atan2(g.p0[0] - C[0], g.p0[2] - C[2]) + k * Math.PI * 2 * (g.more || 2); pos[0] = C[0] + Math.sin(A) * r; pos[2] = C[2] + Math.cos(A) * r; way = A + Math.PI; s.pose = x > 1 && left > 1 ? (can("hold-out") ? "hold-out" : can("hold-low") ? "hold-low" : "stand") : "stand"; if (go > 0 && go < 1) s.roll = Math.sin((b / 6) * Math.PI * 2) * 0.045; }
        face = turnTo(turnTo(was.f, way, smooth(x / 1.4)), g.f, smooth(1 - left / 1.4)); if (go > 0 && go < 1) s.walk = { phase: b * Math.PI }; break; }
      case "salsa": {
        // a salsa for two (his ask, Dec 28, 2026), in eights: one, two, three, wait, five, six, seven, wait. Four of its beats are a bar of three, so an eight is six beats of the song.
        const him = g.more === "lead", me = him ? -1 : 1, C = P.marks[g.arg].pos, r = Math.hypot(g.p0[0] - C[0], g.p0[2] - C[2]), A0 = Math.atan2((g.p0[0] - C[0]) * me, (g.p0[2] - C[2]) * me), N = Math.max(1, Math.round((g.b1 - g.b0) / 6)), n = Math.min(N - 1, Math.floor(x / 6)), k = mod(x, 6) * 4 / 3;
        const FIG = ["basic", "turn", "across", "side", "both", "across", "basic", "end"], fig = n === N - 1 ? "end" : FIG[n % (FIG.length - 1)], done = FIG.slice(0, n).filter((q, i) => q === "across" && i < n).length;
        const on = smooth(x / 1.2) * smooth(left / 1.2), bit = (a, b) => smooth((k - a) / (b - a)), A = A0 + Math.PI * (done + (fig === "across" ? bit(0.6, 6.6) : 0)), ux = Math.sin(A), uz = Math.cos(A);
        // the rock: a step forward, back in place, and then the other way; who leads goes forward when the other goes back
        const rock = fig === "basic" ? (bit(0, 0.8) - bit(1, 2.6)) - (bit(4, 4.8) - bit(5, 6.6)) : 0, aside2 = fig === "side" ? (bit(0, 0.8) - bit(1, 2.6)) - (bit(4, 4.8) - bit(5, 6.6)) : 0;
        pos[0] = C[0] + ux * (me * r + rock * 0.15) * 1 + aside2 * 0.17; pos[2] = C[2] + uz * (me * r + rock * 0.15);
        const to = Math.atan2(-ux * me, -uz * me), front = P.marks[g.arg].face || 0, open = fig === "side" ? bit(0, 1) * (1 - bit(6.6, 8)) : fig === "end" ? bit(3.6, 5) : 0;   // they turn to us, side by side (and a little always, but not with their back to us: there it would flip)
        const spin = (fig === "turn" && !him) || (fig === "both" && !him) ? -bit(0.2, 6.4) : fig === "both" && him ? bit(3.4, 7.4) : fig === "end" && !him ? -bit(0, 3.4) : 0;
        face = turnTo(turnTo(was.f, turnTo(to, front, 0.2 * smooth((1 + Math.cos(to - front)) / 0.6)), smooth(x / 1.2)), front, open) + spin * Math.PI * 2; face = turnTo(face, g.f, smooth(1 - left / 1.2));
        const part = fig === "turn" || fig === "both" || (fig === "end" && k < 3.6), up = part && k > 0.3 && k < 6.8; if (fig === "end" && open > 0.5 && left > 1) s.pose = can("hands-up") ? "hands-up" : "wave"; else if (up) s.pose = him && !spin ? "wave" : can("hold-low") ? "hold-low" : "stand"; else if (open > 0.4) s.pose = "stand"; else if (x > 0.8 && left > 1) s.pose = can("hold-out") ? "hold-out" : "stand";
        const q3 = k % 4, foot = Math.floor(k / 4) * 3 + Math.min(3, Math.floor(q3) + smooth((q3 % 1) / 0.85) * (q3 < 3 ? 1 : 0)); if (q3 < 2.85 && on > 0.2 && s.pose !== "wave" && s.pose !== "hands-up") s.walk = { phase: foot * Math.PI + (him ? 0 : Math.PI) + 0.001 };
        const hip = Math.sin((k / 2) * Math.PI) * on; s.roll = hip * 0.075; pos[1] += Math.abs(Math.sin((k / 2) * Math.PI)) * 0.018 * on; s.head = [0, -hip * 0.12]; break; }
      case "ring": { const C = [P.center[0], P.center[2] + 0.05];
        const a0 = Math.atan2(-(g.p0[2] - C[1]), g.p0[0] - C[0]), span = g.b1 - g.b0, turn = (g.arg ?? 1) * Math.PI * 2, r = Math.hypot(g.p0[0] - C[0], g.p0[2] - C[1]);
        const go = clamp((x - 1.2) / (span - 2.4)), e = 0.06, k = go < e ? go * go / (2 * e * (1 - e)) : go > 1 - e ? 1 - (1 - go) ** 2 / (2 * e * (1 - e)) : (go - e / 2) / (1 - e), A = a0 + turn * k;
        pos[0] = C[0] + Math.cos(A) * r; pos[2] = C[1] - Math.sin(A) * r;
        const way = Math.atan2(-Math.sin(A) * Math.sign(turn), -Math.cos(A) * Math.sign(turn)); face = turnTo(turnTo(was.f, way, smooth(x / 1.4)), g.f, smooth(1 - left / 1.4)); if (go > 0 && go < 1) s.walk = { phase: b * Math.PI }; break; }
      case "go": {
        const T = (g.len / g.speed) / sec, k = clamp((x - 1.1) / T); if (x < 1.1 || k >= 1) { if (g.len > 0.01) { const A = walkAlong(g.p0, g.way, 0.001).heading, last = g.way.length > 1 ? g.way[g.way.length - 2] : [g.p0[0], g.p0[2]], Z = Math.atan2(g.p1[0] - last[0], g.p1[2] - last[1]); face = k >= 1 ? turnTo(Z, g.f, smooth((x - 1.1 - T) / 1.4)) : turnTo(was.f, A, smooth(x / 1.1)); } if (k >= 1) { pos[0] = g.p1[0]; pos[2] = g.p1[2]; if (x - T > 2.6) sway(0.7 * smooth((x - T - 2.6) / 2)); } break; }
        const w = walkAlong(g.p0, g.way, k), n = walkAlong(g.p0, g.way, Math.min(1, k + 0.22 / g.len)), p = walkAlong(g.p0, g.way, Math.max(0, k - 0.22 / g.len)); pos[0] = w.pos[0]; pos[2] = w.pos[2]; face = Math.atan2(n.pos[0] - p.pos[0], n.pos[2] - p.pos[2]);
        { let d = -k * g.len, from = [g.p0[0], g.p0[2]]; for (let i = 0; i < g.way.length - 1; i++) { const at = g.way[i], next = g.way[i + 1], l0 = Math.hypot(at[0] - from[0], at[1] - from[1]), l1 = Math.hypot(next[0] - at[0], next[1] - at[1]), W = Math.min(0.45, l0 / 2, l1 / 2); d += l0;   // a sharp corner: turn round it bit by bit, not in one snap
          const H0 = Math.atan2(at[0] - from[0], at[1] - from[1]), H1 = Math.atan2(next[0] - at[0], next[1] - at[1]); if (Math.cos(H1 - H0) < 0.4 && Math.abs(d) < W) face = turnTo(H0, H1, smooth((W - d) / (2 * W))); from = at; } }
        s.walk = { phase: b * Math.PI }; break; }
      case "play": {
        const h = mod(b, 1); sway(0.6); s.head = [0.06, Math.sin(b * Math.PI / 8) * 0.12]; s.clock = b * 0.6;
        s.pose = c.plays === "drum" || c.taps ? (h < 0.45 ? "hold-low" : "hold-out") : c.hold || (c.plays === "bandura" ? "hold-close" : "hold-one"); break; }
      default: break;
    }
    s.carrying = !!s.walk && (!!c.plays || g.what === "line" || g.what === "waltz" || g.what === "salsa"); if (c.plays && (s.pose === "stand" || s.walk)) s.pose = s.walk || c.plays === "basket" || c.plays === "drum" || c.taps ? "hold-out" : c.hold ? c.hold : c.plays === "bandura" ? "hold-close" : "hold-one";
    s.pos = pos; s.face = face;
  }

  function dress(THREE, scene, opts, base, { marks, still = false, solids = [], names = [], held = {}, petals: falling = true }) {
    let beat = 0, song = null, ringer = null, before = true; const been = new Set(); const k = new THREE.Color(); 
    const made = new Map(), lib = (slug, size, x, y, z, ry = 0, mat = null) => {
      const vox = opts.models?.[slug]; if (!vox?.data) return null; const key = slug + (mat ? "*" : "");
      if (!made.has(key)) { const L = fineLayer(1), b = unpack(vox.data), [sx, sy] = vox.size; for (let i = 0; i + 3 < b.length; i += 4) L.set(b[i] - (sx >> 1), b[i + 2], sy - 1 - b[i + 1] - (sy >> 1), vox.pal[b[i + 3]]); made.set(key, L.mesh(THREE, mat ? { mat } : {})); }
      const m = made.get(key).clone(), g = new THREE.Group(); m.scale.setScalar(size); g.add(m); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g); return g;
    };
    const lamps = [], glowMat = new THREE.ShaderMaterial({ uniforms: { color: { value: new THREE.Color("#ffb860") }, amt: { value: 0.34 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); mv.xyz += normalize(-mv.xyz) * 0.25; gl_Position = projectionMatrix * mv; }", fragmentShader: "uniform vec3 color; uniform float amt; varying vec2 vUv; void main(){ float d = length(vUv - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * amt; gl_FragColor = vec4(color * a, a); }" });
    const glowAt = (x, y, z, size) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), glowMat); m.position.set(x, y, z); m.userData.billboard = true; m.userData.ignoreBounds = true; scene.add(m); lamps.push(m); return m; };
    const cloth = (cx, cz, w, d, h) => { const L = fineLayer(0.02), W2 = Math.round(w / 0.04), D2 = Math.round(d / 0.04), H = Math.round(h / 0.02), drop = 12;
      const st = (u, y) => { const k = y - (H - drop); if (k < 0) return null; const a = mod(u, 10), q = Math.abs(a - 4.5) + Math.abs(k - 4.5); return k === 0 ? "#f8f3e8" : k === 1 || k === 8 ? "#b8262e" : q < 1.6 ? "#2a2a30" : q < 3.4 ? "#c8303a" : "#faf6ec"; };
      for (let x = -W2; x < W2; x++) for (let z = -D2; z < D2; z++) L.set(x, H - 1, z, Math.min(x + W2, W2 - 1 - x, z + D2, D2 - 1 - z) === 3 ? "#c8303a" : pick(["#faf6ec", "#f6f1e4"], x >> 2, z >> 2));
      for (let y = H - drop; y < H - 1; y++) { for (let x = -W2; x < W2; x++) for (const z of [-D2, D2 - 1]) L.set(x, y, z, st(x, y)); for (let z = -D2; z < D2; z++) for (const x of [-W2, W2 - 1]) L.set(x, y, z, st(z, y)); }
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (let x = 0; x < 4; x++) for (let z = 0; z < 4; z++) for (let y = 0; y < H - 1; y++) L.set(a * (W2 - 5) + x - 2, y, b * (D2 - 5) + z - 2, pick(WOOD, x, y >> 2, z));
      const m = L.mesh(THREE); m.position.set(cx, 0, cz); scene.add(m); solids.push([cx, cz, w, d, h]); return h; };
    const flames = [], fire = new THREE.MeshBasicMaterial({ color: "#ffd98a" }), light = (x, y, z, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.022 * k, 0.05 * k, 0.022 * k), fire); m.position.set(x, y + 0.026 * k, z); m.userData.ignoreBounds = true; scene.add(m); flames.push(m); };
    const HELD = { bandura: ["bandura", [-0.1, 0.02, 0.05], -1.05], tambourine: ["tambourine", [-0.1, 0.19, 0.135], 0], ...held };   // `held`: more things to hold, { flute: ["flute", [x, y, z], tilt] }
    // a big harp stands on the ground: he sways, it doesn't, or its foot goes into the grass (his note, Dec 26). `held`: [thing, [x, y, z], tilt, ground height]
    const resting = [], stand = () => resting.forEach(([o, y, p]) => { const up = o.parent; if (!up?.updateWorldMatrix || !up.matrixWorld?.elements) return; up.updateWorldMatrix(true, false); const w = up.localToWorld(PO.copy(p)), e = up.matrixWorld.elements, turn = Math.atan2(e[8], e[10]); w.y = y; const s = Math.hypot(e[4], e[5], e[6]) || 1;
      SC.setScalar(s); M4.compose(w, QU.setFromEuler(EU.set(0, turn, 0)), SC).premultiply(up.matrixWorld.clone().invert()); M4.decompose(o.position, o.quaternion, o.scale); });
    const give = (a, c) => { const g = new THREE.Group(); g.userData.ignoreBounds = true;
      if (c.plays === "basket") { const b = lib("lesson-bread-basket", 0.0255, 0, -0.01, 0.13); if (b) { scene.remove(b); g.add(b); } } else { const [k, p, tilt] = HELD[c.plays], o = (typeof k === "function" ? k() : PROPS[k](THREE).group); o.position.set(...(c.holdAt || p)); g.userData.shakes = o; o.rotation.set(k === "bandura" ? 0.3 : 0, 0, tilt); g.add(o); }
      a.hand.add(g); if (HELD[c.plays]?.[3] !== undefined) resting.push([g.userData.shakes, HELD[c.plays][3], g.userData.shakes.position.clone()]); return g; };
    const NP = 56, petals = still || !falling ? null : new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.012, 0.055), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: new THREE.Color("#40282c") }), NP), M4 = new THREE.Matrix4(), PO = new THREE.Vector3(), QU = new THREE.Quaternion(), EU = new THREE.Euler(), SC = new THREE.Vector3();
    if (petals) { for (let i = 0; i < NP; i++) petals.setColorAt(i, k.set(["#f7a8c0", "#ffffff", "#ffd86a", "#f07a96", "#c8a0f0"][i % 5])); petals.frustumCulled = false; petals.userData.ignoreBounds = true; petals.name = "petals"; scene.add(petals); }
    const fall = (b) => { for (let i = 0; i < NP; i++) { const start = i < 38 ? hash(i, 21) * 7 : 24 + ((i - 38) / (NP - 38)) * 140 + hash(i, 22) * 6, T = 13 + hash(i, 23) * 8, x = mod(b - start, song?.beats || 192), u = x / T, on = u < 1.35 ? 1 : 0, a = i * 2.4, q2 = Math.min(1, u);
      PO.set((hash(i, 24) - 0.5) * 10 + Math.sin(x * 0.5 + a) * 0.35 * (1 - q2 * 0.5), Math.max(0.014, 4.3 - q2 * 4.3), 0.7 + hash(i, 25) * 5 + Math.cos(x * 0.4 + a) * 0.25); const live = u < 1 ? 1 : 0; EU.set(Math.sin(x * 0.7 + a) * 1.1 * live, a + q2 * 3, Math.cos(x * 0.6 + a) * 0.9 * live); SC.setScalar(on * smooth(x / 1.5) * (1 - smooth((u - 1.15) / 0.2)) || 0.0001); petals.setMatrixAt(i, M4.compose(PO, QU.setFromEuler(EU), SC)); } petals.instanceMatrix.needsUpdate = true; };
    const direct = (name, s, tl, t, a) => {
        const L = tl.loop, c = a.spec; song = L; before = t < L.t0; if (before) been.clear(); beat = mod(((t - L.t0) * L.bpm) / 60, L.beats); a.plan ??= plan(c, a.marks, solids, L.beats);
        dance(s, a.plan, beat, t, L.bpm, c, a, still);
        if (c.plays === "rope") ringer = a; else if (c.plays && (c.plays === "basket" || HELD[c.plays])) { a.inst ??= give(a, c); if (c.plays === "tambourine") a.inst.userData.shakes.rotation.set(0, Math.sin(beat * Math.PI * 2) * 0.3, Math.sin(beat * Math.PI * 2) * 0.12); }   // round its own middle: turned round his hand it went into the body (his note, Dec 24)
    };
    const frame = (idle) => {
      stand();
      if (petals) fall(beat);
      flames.forEach((m, i) => { m.scale.y = 1 + Math.sin(idle * 7 + i * 1.9) * 0.16; m.rotation.z = Math.sin(idle * 4.3 + i * 2.3) * 0.07; }); lamps.forEach((m, i) => m.scale.setScalar(1 + Math.sin(idle * 1.3 + i * 1.7) * 0.05));
    };
    const since = (b0) => { if (!song || before || still) return -1; if (beat >= b0) been.add(b0); return beat >= b0 ? beat - b0 : been.has(b0) ? beat + song.beats - b0 : -1; };
    const many = (mesh, n) => { const m = new THREE.InstancedMesh(mesh.geometry, mesh.material, n); m.frustumCulled = false; m.userData.ignoreBounds = true; m.visible = false; scene.add(m);
      m.place = (i, x, y, z, ry = 0, s = 1, tip = 0) => m.setMatrixAt(i, M4.compose(PO.set(x, y, z), QU.setFromEuler(EU.set(tip, ry, tip * 0.7)), SC.setScalar(Math.max(0.0001, s)))); return m; };
    return { lib, glowAt, cloth, light, direct, frame, since, many, beat: () => beat, song: () => song, ringer: () => ringer };
  }
  // ───────── for the parties of the saints (party-knights.js, party-world.js) ─────────
  /** A picture 30 by 30, drawn with boxes, rounds and lines; y goes up. `at(x, y)` gives its color, or undefined. */
  const drawing = (draw) => { const m = new Map(), put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && x < 30 && y >= 0 && y < 30) c ? m.set(x * 30 + y, c) : m.delete(x * 30 + y); };
    draw({ put, B: (x0, y0, x1, y1, c) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) put(x, y, typeof c === "function" ? c(x, y) : c); }, O: (cx, cy, rx, ry, c) => { for (let x = Math.floor(cx - rx); x <= cx + rx; x++) for (let y = Math.floor(cy - ry); y <= cy + ry; y++) if (Math.hypot((x - cx) / rx, (y - cy) / ry) <= 1) put(x, y, typeof c === "function" ? c(x, y) : c); },
      L: (x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a - (w - 1) / 2, y + b - (w - 1) / 2, c); } } });
    return (x, y) => m.get(x * 30 + y); };
  /** A big animal that walks, from a model all in one piece: `cells` [x, y, z, color] (y up, nose at +z). Its four feet are found on the ground; `trunk`: the first thing on the ground is no foot. */
  const walker = (THREE, cells, U, { hip = 6, trunk = false } = {}) => {
    const lo = Math.min(...cells.map((c) => c[1])), xs = cells.map((c) => c[0]), X0 = (Math.min(...xs) + Math.max(...xs)) / 2, zs = cells.map((c) => c[2]), Z0 = (Math.min(...zs) + Math.max(...zs)) / 2, ground = [...new Set(cells.filter((c) => c[1] < lo + 2).map((c) => c[2]))].sort((a, b) => b - a), runs = [];
    for (const z of ground) { const r = runs.at(-1); if (r && r[0] - z <= 1) r[0] = z; else runs.push([z, z]); } if (trunk) runs.shift();
    const front = runs[0] || [0, 0], back = runs.at(-1) || [0, 0], L = Array.from({ length: 5 }, () => fineLayer(U)), mid = [front, back].map(([a, b]) => (a + b) / 2);
    for (const [x, y, z, c] of cells) { const Y = y - lo, q = Y < hip ? [front, back].findIndex(([a, b]) => z >= a - 1 && z <= b + 1) : -1, i = q < 0 ? 0 : 1 + q * 2 + (x > X0 ? 1 : 0); L[i].set(Math.round(x - X0), q < 0 ? Y : Y - hip, Math.round(z - (q < 0 ? Z0 : mid[q])), c); if (q >= 0 && Y === hip - 1) L[0].set(Math.round(x - X0), Y, Math.round(z - Z0), c); }
    const g = new THREE.Group(), body = new THREE.Group(), [m, ...legs] = L.map((l) => l.mesh(THREE)); body.add(m); legs.forEach((p, i) => { p.position.set(0, hip * U, (mid[i >> 1] - Z0) * U); body.add(p); }); g.add(body);
    return { g, walk(ph) { const w = Math.sin(ph) * 0.4; legs.forEach((p, i) => { p.rotation.x = i === 0 || i === 3 ? w : -w; }); body.position.y = Math.abs(Math.cos(ph)) * 0.025; body.rotation.z = Math.sin(ph) * 0.012; } };
  };
  const cellsOf = (vox) => [...vox.m.values()], modelCells = (m) => { const b = unpack(m.data), [sx, sy] = m.size, out = []; for (let i = 0; i + 3 < b.length; i += 4) out.push([b[i] - (sx >> 1), b[i + 2], sy - 1 - b[i + 1] - (sy >> 1), m.pal[b[i + 3]]]); return out; };
  /** All the animals walk by, one behind the other, from left to right: [{ g, gap: meters behind the first, z, walk, hop, two, tail }]. Call it every frame with `beats` since it began (-1: not on). */
  const parade = (scene, list, { speed = 0.56, from = -9, to = 9.4 } = {}) => { for (const p of list) { p.g.userData.ignoreBounds = true; p.g.visible = false; scene.add(p.g); }
    return (x, idle) => { for (const p of list) { const X = from + (x * speed - p.gap); p.g.visible = x >= 0 && X > from && X < to; if (!p.g.visible) continue; const hop = p.hop ? mod(x * speed / 0.42, 1) : 0; p.g.position.set(X, p.hop ? Math.sin(hop * Math.PI) * 0.13 : 0, p.z); p.g.rotation.set(0, Math.PI / 2, p.two ? Math.sin(x * Math.PI) * 0.06 : 0); if (!p.hop) p.walk?.(x * Math.PI); if (p.tail) p.tail.rotation.x = -0.15 + Math.sin(idle * 4 + p.gap) * 0.2; } }; };
  const small = (THREE, is, size, gap, z) => { const a = root.LessonCore.animal?.(THREE, is, { size }); return a && { g: a.group, gap, z, walk: a.walk, tail: a.parts?.tail, hop: /rabbit/.test(is), two: /duck|goose|chicken/.test(is) }; };
  root.LessonCore.party = { plan, dance, dress, along, drawing, walker, cellsOf, modelCells, parade, small };
})(typeof window !== "undefined" ? window : globalThis);
