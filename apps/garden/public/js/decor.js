// Garden Givers scenery and scene life, one set per garden style (apps/garden; drawn by plot.js).
// Each style has things to look at where they show (on top of the wall, behind it, by the Food Bank cart, in the yard
// in front of the cart), living things that move on their own (bees leave the hives, birds hop, a windmill turns), and
// a little cheer each time a basket reaches the Food Bank. Shooing a critter startles them (they fly up, or hop), and
// on Night Vigil every style has lights of its own. Nothing here can be tapped, and it stays off the crops so
// it is never taken for a critter. Built from plain blocks like the beds and trees.

const lerp = (a, b, k) => a + (b - a) * k;
const ease = (k) => k * k * (3 - 2 * k);

export const DECOR_IDS = ["sunflower", "cottage", "bees", "swift", "francis", "autumn", "cloister", "starlight", "feast",
  "christmas", "rainbow", "hens", "pond", "easter", "mary", "castle", "windmill", "cat", "mushroom"];

export function buildDecor({ THREE, scene, bankGroup, block, mat, basicMat, glowMat, style, night, two, bank }) {
  const anims = [], cheers = [];
  let excite = 0, scare = 0, count = 0;
  const B = (w, h, d, x, y, z, hex, parent = scene) => block(w, h, d, x, y, z, mat(hex), parent);
  const Lit = (w, h, d, x, y, z, hex, parent = scene) => block(w, h, d, x, y, z, basicMat(hex), parent);
  const G = (x = 0, y = 0, z = 0, parent = scene) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const halo = (parent, size = 3) => { const s = new THREE.Sprite(glowMat()); s.scale.set(size, size, 1); parent.add(s); return s; };
  const rnd = (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; })();

  // Where things go. WALL_Y: the top of the wall; TOP: spots along it (between the lanterns); BACK: behind the wall;
  // YARD: the open ground in front of the cart (solo: the lane; two players: between the gardens); FRONT: low things only.
  const WALL_Y = 7, WALL_Z = -18.5, BACK_Z = -23;
  const TOP = two ? [-24, -16, -4, 4, 16, 24] : [-22, -12, 0, 12, 24];
  const SPAN = two ? [-36, 36] : [-30, 32];
  const YARD = two ? { x: 0, z: 6.6 } : { x: 17.5, z: 6.2 };
  const FRONT = two ? [] : [-15, -7.5, 0];
  const CART_TOP = { x: bank.x, y: 11.5, z: bank.z };
  const yard = (dx = 0, dz = 0) => G(YARD.x + dx, 0, YARD.z + dz);

  // ---- small things used by several styles ----
  /** Things that fall and start again at the top (snow, leaves, petals). */
  function falling({ n, colors, size = 0.4, speed = 2.2, sway = 1.2, top = 17 }) {
    const bits = Array.from({ length: n }, (_, i) => {
      const m = B(size, size * 0.5, size, 0, 0, 0, colors[i % colors.length]);
      return { m, x: -26 + rnd() * 54, z: -19 + rnd() * 28, ph: rnd() * 10, sp: speed * (0.7 + rnd() * 0.6) };
    });
    anims.push((t) => {
      for (const b of bits) {
        const k = ((t * b.sp + b.ph * 3) % top) / top;
        b.m.position.set(b.x + Math.sin(t * 0.9 + b.ph) * sway + excite * Math.sin(t * 5 + b.ph) * 2.5, top * (1 - k), b.z + Math.cos(t * 0.7 + b.ph) * sway * 0.5);
        b.m.rotation.y = t * 1.5 + b.ph;
      }
    });
  }
  /** A puff of little bits thrown up from the cart when a basket lands. */
  function burstOnCheer({ n, colors, size = 0.45, from = CART_TOP, power = 9 }) {
    const bits = Array.from({ length: n }, (_, i) => {
      const m = B(size, size, size, 0, 0, 0, colors[i % colors.length]);
      m.visible = false;
      return { m, vx: 0, vy: 0, vz: 0, on: false };
    });
    cheers.push(() => {
      for (const b of bits) {
        const a = rnd() * Math.PI * 2, r = 0.3 + rnd() * 0.7;
        b.m.position.set(from.x, from.y, from.z);
        b.vx = Math.cos(a) * power * r * 0.6; b.vz = Math.sin(a) * power * r * 0.6; b.vy = power * (0.7 + rnd() * 0.7);
        b.on = true; b.m.visible = true;
      }
    });
    anims.push((t, dt) => {
      for (const b of bits) {
        if (!b.on) continue;
        b.vy -= 14 * dt;
        b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt;
        b.m.rotation.x += dt * 6; b.m.rotation.z += dt * 4;
        if (b.m.position.y < 0.2) { b.on = false; b.m.visible = false; }
      }
    });
  }
  /**
   * Something that flies: it rests at `home`, and goes out along `roam(t, excite)` when `out(t)` says so or a basket
   * has just landed, turning to face where it is going. `wings` flap while it is in the air.
   */
  function flyer(g, { home, roam, out = () => 1, rate = 1.6, wings = [], flap = 22, bob = 0 }) {
    let w = 0, px = home[0], pz = home[2];
    anims.push((t, dt) => {
      const want = excite > 0.03 || scare > 0.03 ? 1 : out(t);
      w += (want - w) * Math.min(1, dt * rate);
      const r = roam(t, excite), k = ease(Math.max(0, Math.min(1, w)));
      let x = lerp(home[0], r[0], k), y = lerp(home[1], r[1], k) + Math.sin(k * Math.PI) * 1.5 + (k < 0.05 ? Math.abs(Math.sin(t * 3 + home[0])) * bob : 0), z = lerp(home[2], r[2], k);
      if (scare > 0) { const a = home[0] * 1.7 + home[2]; x += Math.cos(a) * scare * 3.2; y += scare * 3.4; z += Math.sin(a) * scare * 1.6; } // startled: up and away
      if (Math.hypot(x - px, z - pz) > 0.004) g.rotation.y = Math.atan2(x - px, z - pz);
      g.position.set(x, y, z); px = x; pz = z;
      const a = k > 0.05 ? Math.sin(t * flap + home[0]) * 0.9 : 0.15;
      wings.forEach((wing, i) => { wing.rotation.z = (i ? -1 : 1) * a; });
    });
    return g;
  }
  const circle = (c, r, speed, ph = 0, lift = 0.6) => (t) => [c[0] + Math.cos(t * speed + ph) * r, c[1] + Math.sin(t * speed * 1.7 + ph) * lift, c[2] + Math.sin(t * speed + ph) * r * 0.7];
  /** After a basket: everyone circles above the cart. */
  const party = (ph, r = 5.5) => (t) => [CART_TOP.x + Math.cos(t * 2.4 + ph) * r, CART_TOP.y + Math.sin(t * 3 + ph) * 1.2, CART_TOP.z + Math.sin(t * 2.4 + ph) * r * 0.75];
  const roamOr = (calm, ph, r) => { const p = party(ph, r); return (t, ex) => (ex > 0.03 ? p(t) : calm(t)); };

  function wing(parent, w, d, x, y, hex) { // a wing hinged at the body
    const pivot = G(x, y, 0, parent);
    B(w, 0.1, d, Math.sign(x) * w / 2, 0, 0, hex, pivot);
    return pivot;
  }
  function bee() {
    const g = G();
    B(0.6, 0.5, 0.9, 0, 0, 0, "#f5c22c", g); B(0.64, 0.54, 0.26, 0, -0.02, -0.05, "#2b1d0e", g); B(0.4, 0.4, 0.3, 0, 0.05, 0.55, "#2b1d0e", g);
    return { g, wings: [wing(g, 0.6, 0.45, 0.2, 0.5, "#ffffff"), wing(g, 0.6, 0.45, -0.2, 0.5, "#ffffff")] };
  }
  function butterfly(hex) {
    const g = G();
    B(0.2, 0.2, 0.8, 0, 0, 0, "#3b2410", g);
    return { g, wings: [wing(g, 0.8, 0.9, 0.1, 0.15, hex), wing(g, 0.8, 0.9, -0.1, 0.15, hex)] };
  }
  function bird(hex, belly = "#f4efe2", beak = "#f29d38") {
    const g = G();
    B(1.0, 0.9, 1.4, 0, 0, 0, hex, g); B(0.8, 0.4, 1.0, 0, -0.02, 0.1, belly, g);
    B(0.8, 0.8, 0.8, 0, 0.7, 0.55, hex, g); B(0.3, 0.25, 0.35, 0, 0.9, 1.1, beak, g); B(0.5, 0.25, 0.7, 0, 0.5, -0.95, hex, g);
    return { g, wings: [wing(g, 0.9, 0.9, 0.5, 0.7, hex), wing(g, 0.9, 0.9, -0.5, 0.7, hex)] };
  }
  /** Flowers in a box: `blooms` colors, `stem` height. */
  function flowerBox(x, y, z, blooms, { w = 3.6, stem = 0.9, boxHex = "#7a4f26", parent = scene, size = 0.6 } = {}) {
    B(w, 0.7, 1.3, x, y, z, boxHex, parent);
    B(w - 0.4, 0.5, 0.9, x, y + 0.6, z, "#3c7d47", parent);
    const n = Math.max(2, Math.round(w / 1.0));
    for (let i = 0; i < n; i++) {
      const fx = x - w / 2 + (i + 0.5) * (w / n);
      B(0.22, stem, 0.22, fx, y + 1.0, z, "#2f7d38", parent);
      B(size, size, size, fx, y + 1.0 + stem, z, blooms[i % blooms.length], parent);
    }
  }
  const bobAll = (list, amp = 0.18, speed = 9) => anims.push((t) => { list.forEach((g, i) => { g.scale.y = 1 + Math.sin(t * speed - i * 0.7) * amp * excite; }); });
  /** A walker on the ground along `path(t) -> [x, z]`, hopping while everyone cheers. */
  function walker(g, path, { hop = 1.1 } = {}) {
    let px = 0, pz = 0;
    anims.push((t) => {
      const [x, z] = path(t);
      if (Math.hypot(x - px, z - pz) > 0.003) g.rotation.y = Math.atan2(x - px, z - pz);
      g.position.set(x, g.userData.baseY ?? 0, z); px = x; pz = z;
      g.position.y += Math.abs(Math.sin(t * 9 + x)) * hop * Math.max(excite, scare * 0.7);
    });
    return g;
  }
  // ---- lights for Night Vigil (every style has some; only built at night) ----
  /** A candle: a white stick and a flame that flickers (and leaps for a basket). */
  function candle(x, y, z, parent = scene, hex = "#ffd45c") {
    B(0.4, 1.0, 0.4, x, y, z, "#fff7e2", parent);
    const f = Lit(0.35, 0.5, 0.35, x, y + 1.0, z, hex, parent); halo(f, 7);
    anims.push((t) => { const k = 1 + Math.sin(t * 9 + x * 3) * 0.15 + excite * 0.8; f.scale.set(0.35 * k, 0.5 * k, 0.35 * k); });
  }
  /** A lantern: a dark frame with a lit middle. `s` is its size. */
  function lantern(x, y, z, parent = scene, hex = "#ffe08a", s = 1) {
    B(0.9 * s, 0.25 * s, 0.9 * s, x, y, z, "#2e2a24", parent); B(0.9 * s, 0.25 * s, 0.9 * s, x, y + 1.25 * s, z, "#2e2a24", parent); B(0.3 * s, 0.3 * s, 0.3 * s, x, y + 1.5 * s, z, "#2e2a24", parent);
    const l = Lit(0.7 * s, 1.0 * s, 0.7 * s, x, y + 0.25 * s, z, hex, parent); halo(l, 5 / l.scale.x * s);
    return l;
  }
  /** Little lights drifting around `c` (fireflies; a basket makes them dance over the cart). */
  function fireflies(n, c, spread, hex = "#ffe675") {
    for (let i = 0; i < n; i++) {
      const f = Lit(0.3, 0.3, 0.3, 0, 0, 0, hex); halo(f, 7);
      const p = [c[0] + (rnd() - 0.5) * spread[0], c[1] + rnd() * spread[1], c[2] + (rnd() - 0.5) * spread[2]], ph = rnd() * 9, g = G(); g.add(f);
      flyer(g, { home: p, roam: roamOr(circle(p, 1.2 + rnd() * 1.6, 0.6 + rnd() * 0.5, ph, 1.0), ph, 3 + rnd() * 4) });
      anims.push((t) => { f.visible = Math.sin(t * 2.2 + ph * 3) > -0.5; });
    }
  }
  const loop = (cx, cz, rx, rz, speed, ph = 0) => (t) => [cx + Math.cos(t * speed + ph) * rx, cz + Math.sin(t * speed + ph) * rz];

  const SCENES = {
    sunflower() {
      const flowers = [];
      for (let x = SPAN[0] + 3, i = 0; x <= SPAN[1] - 2; x += 4.6, i++) {
        const h = 8.6 + ((i * 7) % 5) * 0.55, g = G(x, 0, WALL_Z - 2.4);
        B(0.6, h, 0.6, 0, 0, 0, "#3d702a", g); B(1.6, 0.3, 0.8, 0.9, h * 0.62, 0, "#4f8f35", g); B(1.6, 0.3, 0.8, -0.9, h * 0.74, 0, "#4f8f35", g);
        B(3.0, 3.0, 0.6, 0, h - 0.6, 0.3, "#f5c22c", g); B(1.5, 1.5, 0.75, 0, h + 0.15, 0.45, "#522f15", g);
        flowers.push(g);
      }
      anims.push((t) => { flowers.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.1 + i) * 0.035 + Math.sin(t * 9 + i) * 0.06 * excite; }); });
      for (const sx of [-3.6, 3.6]) {
        B(0.45, 3.6, 0.45, sx, 0.4, 2.7, "#3d702a", bankGroup); B(1.6, 1.6, 0.55, sx, 3.4, 2.7, "#f5c22c", bankGroup); B(0.8, 0.8, 0.65, sx, 3.8, 2.75, "#522f15", bankGroup);
      }
      for (const x of FRONT) flowerBox(x, 0, 7.6, ["#f5c22c", "#f0a81e"], { w: 3 });
      [0, 1].forEach((i) => { const b = butterfly(i ? "#fff2a8" : "#f5a623"); flyer(b.g, { home: [TOP[1 + i * 2], WALL_Y + 4, WALL_Z], roam: roamOr(circle([TOP[1 + i * 2], WALL_Y + 4.5, WALL_Z + 1], 3.2, 0.9, i * 2), i * 3), wings: b.wings, flap: 12 }); });
      if (night) { for (const x of FRONT) lantern(x + 2.2, 0, 7.6); fireflies(10, [(SPAN[0] + SPAN[1]) / 2, 8, WALL_Z - 1], [SPAN[1] - SPAN[0] - 8, 5, 3]); }
    },
    cottage() {
      for (const x of TOP) { // a rose arch on the wall
        B(0.4, 3.4, 0.4, x - 1.7, WALL_Y, WALL_Z, "#f4efe2"); B(0.4, 3.4, 0.4, x + 1.7, WALL_Y, WALL_Z, "#f4efe2"); B(4.2, 0.4, 0.5, x, WALL_Y + 3.4, WALL_Z, "#f4efe2");
        B(4.4, 0.9, 0.8, x, WALL_Y + 3.5, WALL_Z, "#38783e"); B(0.7, 2.6, 0.7, x - 1.7, WALL_Y + 0.6, WALL_Z, "#38783e"); B(0.7, 2.0, 0.7, x + 1.7, WALL_Y + 1.2, WALL_Z, "#38783e");
        for (const [ox, oy, c] of [[-1.7, 2.4, "#d83b5c"], [-0.9, 3.9, "#f28da2"], [0.4, 4.1, "#d83b5c"], [1.5, 3.7, "#f28da2"], [1.7, 1.8, "#d83b5c"], [-1.8, 1.0, "#f28da2"]]) B(0.75, 0.75, 0.75, x + ox, WALL_Y + oy, WALL_Z + 0.35, c);
      }
      for (const sx of [-3.6, 3.6]) {
        B(1.6, 1.0, 1.2, sx, 0.4, 2.7, "#ebe4d6", bankGroup); B(1.5, 1.2, 1.1, sx, 1.4, 2.7, "#3c7d47", bankGroup);
        B(0.6, 0.6, 0.6, sx - 0.3, 2.5, 2.9, "#d83b5c", bankGroup); B(0.55, 0.55, 0.55, sx + 0.4, 2.3, 2.5, "#f28da2", bankGroup);
      }
      const y = yard();
      for (const [dx, dz] of [[-4, 0], [0, 0.6], [4, -0.2]]) {
        B(2.4, 1.6, 2.0, dx, 0, dz, "#3c7d47", y);
        for (const [ox, oy, oz, c] of [[-0.7, 1.5, 0.5, "#d83b5c"], [0.6, 1.6, -0.3, "#f28da2"], [0.1, 1.3, 0.9, "#d83b5c"], [0.9, 1.2, 0.8, "#ffffff"]]) B(0.6, 0.6, 0.6, dx + ox, oy, dz + oz, c, y);
      }
      for (const x of FRONT) flowerBox(x, 0, 7.6, ["#d83b5c", "#f28da2", "#ffffff"], { w: 3, boxHex: "#ebe4d6" });
      ["#f28da2", "#ffffff", "#f5c22c"].forEach((hex, i) => { const b = butterfly(hex); flyer(b.g, { home: [YARD.x - 4 + i * 4, 2.6, YARD.z], roam: roamOr(circle([YARD.x - 4 + i * 4, 3.4, YARD.z], 2.2, 1.1, i * 2.1), i * 2), wings: b.wings, flap: 12 }); });
      burstOnCheer({ n: 18, colors: ["#f28da2", "#d83b5c", "#ffffff"], size: 0.35, power: 7 });
      if (night) { for (const x of TOP) { B(0.12, 1.0, 0.12, x, WALL_Y + 2.4, WALL_Z + 0.4, "#2e2a24"); lantern(x, WALL_Y + 0.9, WALL_Z + 0.4, scene, "#ffd0a8", 0.8); } candle(YARD.x - 2, 0, YARD.z + 1.6); candle(YARD.x + 2, 0, YARD.z + 1.4); }
    },
    bees() {
      const doors = [];
      const skep = (x, y, z, parent = scene) => {
        B(2.8, 0.5, 2.2, x, y, z, "#7a4f26", parent); B(2.4, 1.3, 2.0, x, y + 0.5, z, "#e8b848", parent); B(2.0, 1.1, 1.7, x, y + 1.8, z, "#f0c45a", parent);
        B(1.3, 0.8, 1.2, x, y + 2.9, z, "#f2cb68", parent); B(2.44, 0.14, 2.04, x, y + 1.1, z, "#c9972f", parent); B(2.04, 0.14, 1.74, x, y + 2.3, z, "#c9972f", parent);
        B(0.7, 0.7, 0.2, x, y + 0.6, z + 1.0, "#3b2410", parent);
      };
      for (const x of TOP) { skep(x, WALL_Y, WALL_Z); doors.push([x, WALL_Y + 1, WALL_Z + 1.3]); }
      const y = yard();
      skep(-3.6, 0, 0, y); skep(3.6, 0, -0.4, y); doors.push([YARD.x - 3.6, 1, YARD.z + 1.3], [YARD.x + 3.6, 1, YARD.z + 0.9]);
      flowerBox(0, 0, 0.4, ["#f28c28", "#f5c22c"], { w: 3.2, parent: y });
      for (const sx of [-3.6, 3.6]) { B(1.3, 0.9, 1.1, sx, 0.4, 2.7, "#458a3d", bankGroup); B(0.9, 0.6, 0.8, sx, 1.3, 2.7, "#f28c28", bankGroup); }
      for (const x of FRONT) flowerBox(x, 0, 7.6, ["#f28c28", "#f5c22c"], { w: 3 });
      // the bees: they come out of their hive, visit the flowers by it and go home; after a basket they all swarm the cart
      doors.forEach((d, h) => [0, 1, 2].forEach((i) => {
        const b = bee(), ph = h * 1.7 + i * 2.1, c = [d[0] + (i - 1) * 1.6, d[1] + 2.2 + i * 0.5, d[2] + 1.6];
        b.g.scale.setScalar(0.9);
        flyer(b.g, { home: d, roam: roamOr(circle(c, 1.9 + i * 0.5, 2.2, ph, 0.8), ph, 4 + i), out: (t) => (Math.sin(t * 0.55 + ph) > -0.35 ? 1 : 0), rate: 2.2, wings: b.wings, flap: 40 });
      }));
      if (night) { for (const x of TOP) lantern(x + 2.2, WALL_Y, WALL_Z, scene, "#ffcf5a", 0.8); lantern(YARD.x, 0, YARD.z + 1.8, scene, "#ffcf5a"); fireflies(6, [YARD.x, 2, YARD.z], [10, 3, 3], "#ffd76a"); }
    },
    swift() {
      if (!two) for (let x = -14; x <= 14; x += 3.5) B(2.0, 0.15, 2.4, x, 0.05, -0.5, "#6c7480");
      for (const x of TOP) flowerBox(x, WALL_Y, WALL_Z, ["#59a2e8", "#8ec5f8", "#3d7fd0"], { w: 4.2, stem: 1.2, boxHex: "#7e8896" });
      for (const x of FRONT) flowerBox(x, 0, 7.6, ["#59a2e8", "#8ec5f8"], { w: 3, boxHex: "#7e8896" });
      for (const sx of [-3.6, 3.6]) flowerBox(sx, 0.4, 2.7, ["#59a2e8", "#8ec5f8"], { w: 1.6, boxHex: "#7e8896", parent: bankGroup });
      const y = yard(); // a little fountain
      B(4.6, 0.9, 4.0, 0, 0, 0, "#8d96a3", y); B(3.8, 0.3, 3.2, 0, 0.75, 0, "#59a2e8", y); B(1.0, 2.2, 1.0, 0, 0.8, 0, "#a6b0bd", y); B(2.2, 0.5, 2.2, 0, 3.0, 0, "#8d96a3", y); B(1.6, 0.3, 1.6, 0, 3.4, 0, "#8ec5f8", y);
      const drops = Array.from({ length: 8 }, (_, i) => ({ m: B(0.35, 0.35, 0.35, 0, 0, 0, "#c8e6ff", y), a: (i / 8) * Math.PI * 2, ph: i / 8 }));
      anims.push((t) => { for (const d of drops) { const k = (t * 0.9 + d.ph) % 1, r = k * 1.7, top = 1.6 + excite * 3; d.m.position.set(Math.cos(d.a) * r, 3.6 + Math.sin(k * Math.PI) * top - k * 2.4, Math.sin(d.a) * r); } });
      [[-4.2, 1.4], [4.4, 1.0], [3.6, -1.6], [-3.8, -1.4]].forEach(([dx, dz], i) => { const s = Lit(0.3, 0.3, 0.3, dx, 0.1, dz, "#ffffff", y); anims.push((t) => { s.scale.setScalar(0.3 * (0.4 + Math.abs(Math.sin(t * 2 + i * 1.3)))); }); });
      [0, 1].forEach((i) => { const b = butterfly(i ? "#7fe0ff" : "#59c8e8"); b.g.scale.set(0.8, 0.8, 1.6); flyer(b.g, { home: [YARD.x, 5, YARD.z], roam: roamOr(circle([YARD.x, 5.2, YARD.z], 3.4, 1.6, i * 3.1, 0.4), i * 3), wings: b.wings, flap: 46 }); });
      if (night) { const pool = Lit(3.4, 0.12, 2.8, 0, 1.06, 0, "#7fd0ff", y); halo(pool, 3); const cup = Lit(1.4, 0.1, 1.4, 0, 3.7, 0, "#bfe8ff", y); halo(cup, 5); for (const x of TOP) lantern(x + 2.6, WALL_Y, WALL_Z, scene, "#bfe8ff", 0.8); }
    },
    francis() {
      const perches = [];
      TOP.forEach((x, i) => {
        if (i === Math.floor(TOP.length / 2)) { // the stone cross
          B(1.0, 4.6, 0.8, x, WALL_Y, WALL_Z, "#d9cbb0"); B(3.2, 1.0, 0.8, x, WALL_Y + 2.7, WALL_Z, "#d9cbb0");
          perches.push([x + 1.1, WALL_Y + 4.1, WALL_Z]);
          return;
        }
        B(0.5, 1.6, 0.5, x, WALL_Y, WALL_Z, "#5c3a1e"); B(2.2, 2.2, 2.0, x, WALL_Y + 1.6, WALL_Z, "#a87a4e"); B(2.8, 0.6, 2.6, x, WALL_Y + 3.8, WALL_Z, "#5c3a1e"); B(1.8, 0.5, 2.6, x, WALL_Y + 4.4, WALL_Z, "#5c3a1e");
        B(0.8, 0.8, 0.2, x, WALL_Y + 2.4, WALL_Z + 1.0, "#2b1d0e"); B(1.2, 0.25, 0.9, x, WALL_Y + 1.9, WALL_Z + 1.4, "#5c3a1e");
        perches.push([x, WALL_Y + 2.4, WALL_Z + 1.5]);
      });
      const y = yard(); // a bird table with seed
      B(0.6, 2.4, 0.6, 0, 0, 0, "#5c3a1e", y); B(3.4, 0.4, 2.6, 0, 2.4, 0, "#a87a4e", y); B(1.4, 0.3, 1.0, 0.4, 2.8, 0, "#e8cf8a", y);
      perches.push([YARD.x - 1, 3.3, YARD.z]);
      for (const sx of [-3.6, 3.6]) flowerBox(sx, 0.4, 2.7, ["#f4efe2", "#c9971f"], { w: 1.6, parent: bankGroup });
      const colors = [["#d8322e"], ["#3f7fd0"], ["#f5c22c"], ["#f4efe2", "#ffffff"], ["#8a5a36"], ["#e87aa0"]];
      perches.forEach((p, i) => {
        const [hex, belly] = colors[i % colors.length], b = bird(hex, belly), ph = i * 1.9;
        b.g.scale.setScalar(0.85);
        flyer(b.g, { home: p, roam: roamOr(circle([p[0], p[1] + 3.5, p[2] + 3], 3.4, 1.5, ph, 0.8), ph, 4.5 + (i % 3)), out: (t) => (Math.sin(t * 0.33 + ph) > 0.55 ? 1 : 0), rate: 1.4, wings: b.wings, flap: 18, bob: 0.35 });
      });
      if (night) { candle(TOP[Math.floor(TOP.length / 2)] - 1.4, WALL_Y, WALL_Z + 0.6); candle(TOP[Math.floor(TOP.length / 2)] + 1.4, WALL_Y, WALL_Z + 0.6); lantern(YARD.x + 1.2, 2.8, YARD.z, scene, "#ffe08a", 0.7); fireflies(6, [0, 5, -8], [36, 5, 14]); }
    },
    autumn() {
      const pumpkin = (x, y, z, s = 1, parent = scene) => { B(1.9 * s, 1.5 * s, 1.9 * s, x, y, z, "#e86c1c", parent); B(2.0 * s, 1.1 * s, 0.5 * s, x, y + 0.2 * s, z, "#d45a12", parent); B(0.45 * s, 0.55 * s, 0.45 * s, x, y + 1.5 * s, z, "#3a6328", parent); };
      TOP.forEach((x, i) => { pumpkin(x - 1.2, WALL_Y, WALL_Z, 0.9 + (i % 2) * 0.25); pumpkin(x + 1.2, WALL_Y, WALL_Z, 0.7); B(1.0, 0.8, 1.0, x + 2.6, WALL_Y, WALL_Z, "#f2c879"); });
      for (const sx of [-3.7, 3.7]) pumpkin(sx, 0.4, 2.6, 0.85, bankGroup);
      const y = yard();
      B(3.6, 2.0, 2.4, -3.6, 0, -0.4, "#e3b341", y); B(3.7, 0.25, 2.5, -3.6, 0.6, -0.4, "#b8872a", y); B(3.7, 0.25, 2.5, -3.6, 1.3, -0.4, "#b8872a", y); // hay bale
      pumpkin(-3.4, 2.0, -0.4, 0.8, y); pumpkin(0.2, 0, 0.6, 1.25, y); pumpkin(2.4, 0, -0.9, 0.8, y);
      B(2.2, 1.5, 1.8, 4.6, 0, 0.2, "#9e6530", y); B(2.3, 0.2, 1.9, 4.6, 0.7, 0.2, "#7a4a22", y); B(0.7, 0.7, 0.7, 4.2, 1.5, 0.2, "#c8262f", y); B(0.7, 0.7, 0.7, 5.0, 1.5, 0.3, "#df2935", y);
      for (const x of FRONT) pumpkin(x, 0, 7.6, 0.6);
      falling({ n: 26, colors: ["#f29d38", "#c8481e", "#e3b341", "#a8421c"], size: 0.5, speed: 1.6, sway: 2.2 });
      burstOnCheer({ n: 14, colors: ["#f29d38", "#c8481e", "#e3b341"], size: 0.45, power: 7 });
      if (night) { for (const x of TOP) lantern(x, WALL_Y + 1.6, WALL_Z, scene, "#ffb347", 0.8); lantern(YARD.x - 5.2, 2.0, YARD.z - 0.4, scene, "#ffb347"); candle(YARD.x + 1.9, 0, YARD.z + 1.4); }
    },
    cloister() {
      const stone = night ? "#8e8a82" : "#f4f0e6", dk = night ? "#6f6a62" : "#d6cdba";
      const xs = []; for (let x = SPAN[0] + 4; x <= SPAN[1] - 2; x += 6.4) xs.push(x);
      for (const x of xs) { B(1.3, 0.5, 1.5, x, WALL_Y, WALL_Z, dk); B(0.9, 3.6, 0.9, x, WALL_Y + 0.5, WALL_Z, stone); B(1.5, 0.5, 1.5, x, WALL_Y + 4.1, WALL_Z, dk); }
      for (let i = 0; i < xs.length - 1; i++) { // round arches between the columns
        const mid = (xs[i] + xs[i + 1]) / 2;
        B(6.4, 0.9, 1.2, mid, WALL_Y + 5.6, WALL_Z, stone); B(1.5, 1.0, 1.2, xs[i] + 0.9, WALL_Y + 4.6, WALL_Z, stone); B(1.5, 1.0, 1.2, xs[i + 1] - 0.9, WALL_Y + 4.6, WALL_Z, stone);
      }
      B(xs[xs.length - 1] - xs[0] + 2, 0.5, 1.6, (xs[0] + xs[xs.length - 1]) / 2, WALL_Y + 6.5, WALL_Z, dk);
      const y = yard();
      for (const dz of [-1.2, 1.0]) flowerBox(0, 0, dz, ["#8b5ec9", "#a57be0"], { w: 9, stem: 1.1, boxHex: dk, parent: y, size: 0.55 });
      for (const sx of [-3.6, 3.6]) flowerBox(sx, 0.4, 2.7, ["#8b5ec9"], { w: 1.6, stem: 1.1, boxHex: dk, parent: bankGroup });
      for (const x of FRONT) flowerBox(x, 0, 7.6, ["#8b5ec9", "#a57be0"], { w: 3, stem: 1.0, boxHex: dk });
      [1, xs.length - 2].forEach((k, i) => { const b = bird("#ffffff", "#f4efe2", "#f2a65a"), p = [(xs[k] + xs[k + (i ? -1 : 1)]) / 2, WALL_Y + 7.2, WALL_Z]; flyer(b.g, { home: p, roam: roamOr(circle([p[0], p[1] + 2.5, p[2] + 4], 4, 1.3, i * 3), i * 3), out: (t) => (Math.sin(t * 0.28 + i * 2.5) > 0.7 ? 1 : 0), wings: b.wings, flap: 16, bob: 0.3 }); });
      [0, 1].forEach((i) => { const b = butterfly(i ? "#c9a8f5" : "#8b5ec9"); flyer(b.g, { home: [YARD.x - 3 + i * 6, 3, YARD.z], roam: roamOr(circle([YARD.x - 3 + i * 6, 3.4, YARD.z], 2.4, 1.0, i * 2.4), i * 3), wings: b.wings, flap: 12 }); });
      if (night) { for (let i = 0; i < xs.length - 1; i++) candle((xs[i] + xs[i + 1]) / 2, WALL_Y, WALL_Z + 0.4); candle(YARD.x - 5.2, 0, YARD.z); candle(YARD.x + 5.2, 0, YARD.z); }
    },
    starlight() {
      const lamp = (x, z, parent = scene) => { B(0.4, 4.4, 0.4, x, 0, z, "#2e2a24", parent); B(1.4, 0.3, 0.4, x + 0.5, 4.2, z, "#2e2a24", parent); const l = Lit(0.9, 1.2, 0.9, x + 1.0, 2.9, z, "#ffe08a", parent); halo(l, 5); };
      const y = yard(); lamp(-4.6, 0, y); lamp(3.4, -0.6, y);
      B(3.4, 0.7, 1.4, 0, 0, 0.6, "#4f3d2e", y); B(3.6, 0.3, 1.6, 0, 1.3, 0.6, "#6b5340", y); B(0.4, 1.3, 1.2, -1.4, 0, 0.6, "#4f3d2e", y); B(0.4, 1.3, 1.2, 1.4, 0, 0.6, "#4f3d2e", y); // a bench for the vigil
      for (const x of TOP) { const s = Lit(0.7, 0.7, 0.3, x, WALL_Y + 2.6 + (Math.abs(x) % 3) * 0.6, WALL_Z, "#fff3b0"); halo(s, 2.6); anims.push((t) => { s.scale.setScalar(0.7 * (0.6 + 0.5 * Math.abs(Math.sin(t * 1.4 + x)))); }); B(0.15, 2.6 + (Math.abs(x) % 3) * 0.6, 0.15, x, WALL_Y, WALL_Z, "#2e2a24"); }
      for (let i = 0; i < 18; i++) { // fireflies all over the garden
        const f = Lit(0.34, 0.34, 0.34, 0, 0, 0, "#ffe675"); halo(f, 2.2);
        const c = [-22 + rnd() * 44, 4 + rnd() * 6, -16 + rnd() * 22], ph = rnd() * 9, g = G(); g.add(f);
        flyer(g, { home: c, roam: roamOr(circle(c, 2 + rnd() * 2, 0.6 + rnd() * 0.5, ph, 1.2), ph, 3 + rnd() * 5) });
        anims.push((t) => { f.visible = Math.sin(t * 2.2 + ph * 3) > -0.5; });
      }
    },
    feast() {
      const cols = ["#c8262f", "#f0c246", "#2e5fa8", "#2f8a4c", "#e07a2e", "#6b3fa0"], flags = [];
      const xs = []; for (let x = SPAN[0] + 2; x <= SPAN[1]; x += 7.5) xs.push(x);
      for (const x of xs) { B(0.5, 5.2, 0.5, x, WALL_Y, WALL_Z, "#5c3a1e"); B(0.9, 0.9, 0.9, x, WALL_Y + 5.2, WALL_Z, "#f0c246"); }
      for (let i = 0; i < xs.length - 1; i++) for (let k = 1; k <= 5; k++) { // bunting hanging between the poles
        const u = k / 6, x = lerp(xs[i], xs[i + 1], u), sag = Math.sin(u * Math.PI) * 1.5, g = G(x, WALL_Y + 4.9 - sag, WALL_Z);
        B(0.9, 0.7, 0.18, 0, -0.7, 0, cols[(i * 5 + k) % cols.length], g); B(0.5, 0.5, 0.18, 0, -1.2, 0, cols[(i * 5 + k) % cols.length], g);
        flags.push(g);
      }
      anims.push((t) => { flags.forEach((g, i) => { g.rotation.x = Math.sin(t * (2 + excite * 9) + i * 0.6) * (0.22 + excite * 0.4); }); });
      for (const sx of [-3.6, 3.6]) { B(1.6, 1.4, 1.6, sx, 0.4, 2.6, "#f0c246", bankGroup); B(1.3, 1.1, 1.3, sx, 1.8, 2.6, "#c8262f", bankGroup); B(0.7, 0.7, 0.7, sx, 2.9, 2.6, "#f28da2", bankGroup); }
      const y = yard(); // the feast table
      B(8, 0.4, 2.6, 0, 1.6, 0, "#fff7dc", y); B(8.2, 1.0, 0.2, 0, 0.7, 1.3, "#c8262f", y);
      for (const dx of [-3.6, 3.6]) B(0.5, 1.6, 2.0, dx, 0, 0, "#875325", y);
      [["#e6322e", -3], ["#f0c246", -1.6], ["#ff7218", -0.2], ["#cadb3b", 1.2], ["#8b5a2b", 2.8]].forEach(([c, dx], i) => B(0.9, 0.7 + (i % 2) * 0.3, 0.9, dx, 2.0, 0, c, y));
      burstOnCheer({ n: 40, colors: cols, size: 0.4, power: 11 });
      if (night) { flags.forEach((g, i) => { if (i % 2) return; const b = Lit(0.4, 0.4, 0.4, 0, 0.05, 0.2, ["#ffe675", "#ff8a8a", "#8ad0ff"][(i / 2) % 3], g); halo(b, 6); }); for (const dx of [-2.3, 0.5, 3.4]) candle(dx, 2.0, 0.8, y); }
    },
    christmas() {
      B(SPAN[1] - SPAN[0] + 6, 0.5, 2.9, (SPAN[0] + SPAN[1]) / 2, WALL_Y, WALL_Z, "#ffffff"); // snow on the wall
      const bulbs = [];
      const fir = (x, z, s = 1) => {
        const g = G(x, 0, z); g.scale.setScalar(s);
        B(1.2, 2.4, 1.2, 0, 0, 0, "#5c391b", g);
        [[6.4, 2.6, 2.2], [5.0, 2.4, 4.6], [3.6, 2.2, 6.8], [2.2, 2.0, 8.8]].forEach(([w, h, yy]) => { B(w, h, w, 0, yy, 0, night ? "#1f4a2c" : "#2a6e3c", g); B(w * 0.8, 0.4, w * 0.8, 0, yy + h, 0, "#ffffff", g); });
        const star = Lit(1.0, 1.0, 0.5, 0, 11.2, 0, "#ffe675", g); halo(star, 4);
        [[-2.4, 3.2, "#ff4b4b"], [1.8, 3.8, "#4bb4ff"], [-1.4, 5.6, "#ffe14d"], [2.0, 5.9, "#ff4b4b"], [-0.9, 7.8, "#4bff8a"], [1.2, 8.0, "#ffe14d"], [0.2, 9.9, "#4bb4ff"]].forEach(([bx, by, c]) => bulbs.push(Lit(0.6, 0.6, 0.4, bx, by, w0(by), c, g)));
      };
      function w0(by) { return by < 4.6 ? 3.3 : by < 6.8 ? 2.6 : by < 8.8 ? 1.9 : 1.2; }
      (two ? [-28, 0, 28] : [-20, 14, 27]).forEach((x, i) => fir(x, BACK_Z - 1, 1.2 + (i % 2) * 0.15));
      anims.push((t) => { bulbs.forEach((b, i) => { b.visible = Math.sin(t * (2.5 + excite * 14) + i * 2.1) > -0.2; }); });
      const y = yard(); // a snowman and presents
      B(2.4, 1.9, 2.4, -3.4, 0, 0, "#ffffff", y); B(1.9, 1.6, 1.9, -3.4, 1.9, 0, "#ffffff", y); B(1.4, 1.3, 1.4, -3.4, 3.5, 0, "#ffffff", y);
      B(0.3, 0.3, 0.8, -3.4, 4.0, 0.9, "#ff7218", y); B(0.25, 0.25, 0.1, -3.75, 4.4, 0.72, "#1c1c22", y); B(0.25, 0.25, 0.1, -3.05, 4.4, 0.72, "#1c1c22", y);
      B(2.0, 0.4, 2.0, -3.4, 3.3, 0, "#c8262f", y); B(1.7, 0.3, 1.7, -3.4, 4.8, 0, "#1c1c22", y); B(1.1, 1.0, 1.1, -3.4, 5.1, 0, "#1c1c22", y);
      const arms = [B(1.8, 0.2, 0.2, -5.2, 2.9, 0, "#5c391b", y), B(1.8, 0.2, 0.2, -1.6, 2.9, 0, "#5c391b", y)];
      anims.push((t) => { arms.forEach((a, i) => { a.rotation.z = (i ? -1 : 1) * (0.3 + Math.sin(t * 10) * 0.5 * excite); }); });
      [[0.4, 0.2, 1.6, "#c8262f", "#ffe14d"], [2.6, -0.5, 1.2, "#2f8a4c", "#c8262f"], [4.4, 0.4, 1.0, "#2e5fa8", "#ffffff"]].forEach(([dx, dz, s, c, r]) => { B(s, s, s, dx, 0, dz, c, y); B(s + 0.05, s + 0.05, 0.25, dx, 0, dz, r, y); B(0.25, s + 0.05, s + 0.05, dx, 0, dz, r, y); });
      B(1.6, 1.6, 0.4, 0, 4.4, 2.3, "#2a6e3c", bankGroup); B(0.7, 0.7, 0.45, 0, 4.85, 2.3, "#8b5a2b", bankGroup); B(0.7, 0.5, 0.5, 0, 4.3, 2.4, "#c8262f", bankGroup); // a wreath on the cart
      falling({ n: 44, colors: ["#ffffff"], size: 0.36, speed: 2.0, sway: 1.0 });
      burstOnCheer({ n: 20, colors: ["#ffffff", "#dff1ff"], size: 0.4, power: 8 });
    },
    rainbow() {
      const cols = ["#e23b3b", "#f08a24", "#f5d22c", "#3aa655", "#2f7de1", "#6b3fa0"], segs = [];
      const cx = two ? 0 : 2, R = two ? 30 : 22, z = BACK_Z - 4;
      cols.forEach((c, b) => { // half see-through and lit from inside (his note, Dec 18): unlit blocks, with a soft glow along the bow
        const r = R - b * 1.15, n = 40, m0 = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: night ? 0.42 : 0.5, depthWrite: false });
        for (let i = 0; i <= n; i++) {
          const a = Math.PI * (i / n), m = block((Math.PI * r) / n, 1.15, 0.6, cx - Math.cos(a) * r, Math.sin(a) * r * 0.66 - 0.6, z, m0);
          m.rotation.z = Math.atan2(Math.cos(a) * 0.66, Math.sin(a));
          segs.push({ m, y: m.position.y, i });
        }
      });
      const glows = Array.from({ length: 9 }, (_, i) => { const a = Math.PI * ((i + 0.5) / 9), h = halo(scene, 13); h.position.set(cx - Math.cos(a) * (R - 3), Math.sin(a) * (R - 3) * 0.66, z + 0.6); h.material.opacity = 0.32; return h; });
      anims.push((t) => { glows.forEach((h, i) => { h.material.opacity = (night ? 0.5 : 0.3) + Math.sin(t * 1.3 + i) * 0.06 + excite * 0.4; }); });
      anims.push((t) => { for (const s of segs) s.m.position.y = s.y + Math.sin(t * 7 - s.i * 0.45) * 0.7 * excite; });
      const clouds = [cx - R + 2, cx + R - 2].map((x, i) => { const g = G(x, 6.5, z + 2); B(7, 2.6, 2.4, 0, 0, 0, "#ffffff", g); B(4.4, 2.2, 2.4, -1, 2.2, 0, "#ffffff", g); B(3.4, 1.8, 2.4, 2.6, 1.6, 0, "#f2f6fb", g); B(3.2, 1.6, 2.4, -4.2, 0.4, 0, "#f2f6fb", g); anims.push((t) => { g.position.y = 6.5 + Math.sin(t * 0.8 + i * 2) * 0.5; }); return g; });
      void clouds;
      const y = yard(); // puddles to splash in, and rain boots
      B(4.6, 0.12, 2.8, -2.6, 0.05, 0.2, "#6db3f2", y); B(3.2, 0.14, 2.0, -2.9, 0.06, 0.3, "#a6d4ff", y); B(3.0, 0.12, 2.0, 3.2, 0.05, -0.6, "#6db3f2", y); B(1.8, 0.14, 1.2, 3.3, 0.06, -0.5, "#a6d4ff", y);
      for (const dx of [0.6, 1.5]) { B(0.7, 1.3, 0.7, dx, 0, 0.9, "#f5c22c", y); B(0.7, 0.5, 1.1, dx, 0, 1.1, "#f5c22c", y); }
      const drops = Array.from({ length: 6 }, (_, i) => ({ m: B(0.3, 0.3, 0.3, 0, 0, 0, "#c8e6ff", y), a: i * 1.05 }));
      anims.push((t) => { for (const d of drops) { const k = (t * 1.6 + d.a) % 1; d.m.visible = excite > 0.05; d.m.position.set(-2.6 + Math.cos(d.a) * k * 2.2, Math.sin(k * Math.PI) * 2.4, 0.2 + Math.sin(d.a) * k * 1.4); } });
      for (const sx of [-3.6, 3.6]) flowerBox(sx, 0.4, 2.7, cols, { w: 1.8, parent: bankGroup });
      for (const x of FRONT) flowerBox(x, 0, 7.6, cols, { w: 3.4 });
      TOP.forEach((x, i) => flowerBox(x, WALL_Y, WALL_Z, [...cols.slice(i), ...cols.slice(0, i)], { w: 4.2 }));
      if (night) { for (const x of TOP) lantern(x + 2.8, WALL_Y, WALL_Z, scene, "#fff3b0", 0.8); fireflies(6, [YARD.x, 1.5, YARD.z], [10, 3, 3], "#c8e6ff"); }
    },
    hens() {
      const y = yard();
      B(3.6, 2.6, 3.0, -4.0, 0.8, -0.8, "#c8483a", y); B(4.2, 0.6, 3.6, -4.0, 3.4, -0.8, "#7a4a26", y); B(3.0, 0.6, 3.6, -4.0, 4.0, -0.8, "#7a4a26", y); // the hen house, on legs
      for (const [lx, lz] of [[-5.5, -2], [-2.5, -2], [-5.5, 0.4], [-2.5, 0.4]]) B(0.4, 0.8, 0.4, lx, 0, lz, "#5c3a1e", y);
      B(1.1, 1.3, 0.2, -4.0, 1.0, 0.75, "#2b1d0e", y); const ramp = B(1.0, 0.2, 2.2, -4.0, 0.4, 1.6, "#a87a4e", y); ramp.rotation.x = 0.45;
      B(0.2, 1.2, 0.2, -4.0, 4.6, -0.8, "#5c3a1e", y); B(0.9, 0.6, 0.15, -3.6, 5.2, -0.8, "#c8262f", y);
      B(2.6, 0.7, 2.2, 4.4, 0, -0.9, "#e3b341", y); B(1.8, 0.3, 1.4, 4.4, 0.6, -0.9, "#c99a2e", y); // the nest
      const eggs = Array.from({ length: 6 }, (_, i) => { const e = B(0.5, 0.6, 0.5, 3.8 + (i % 3) * 0.6, 0.8 + Math.floor(i / 3) * 0.45, -1.2 + Math.floor(i / 3) * 0.5, i % 2 ? "#f4efe2" : "#e8cfa8", y); e.visible = i < 1; return e; });
      cheers.push((n) => { eggs.forEach((e, i) => { e.visible = i <= n % 7; }); });
      const hen = (hex, s = 1) => {
        const g = G(); g.scale.setScalar(s);
        B(1.3, 1.2, 1.8, 0, 0.5, 0, hex, g); B(0.9, 0.9, 0.9, 0, 1.5, 0.8, hex, g); B(0.3, 0.3, 0.4, 0, 1.7, 1.4, "#f29d38", g); B(0.35, 0.4, 0.6, 0, 2.4, 0.8, "#d8322e", g);
        B(0.5, 0.9, 0.6, 0, 1.4, -1.0, hex, g); B(0.2, 0.5, 0.2, -0.35, 0, 0, "#f29d38", g); B(0.2, 0.5, 0.2, 0.35, 0, 0, "#f29d38", g);
        anims.push((t) => { g.rotation.x = Math.max(0, Math.sin(t * 2.3 + s * 5)) ** 6 * 0.5; });
        return g;
      };
      const paths = [loop(YARD.x + 0.4, YARD.z + 0.6, 2.6, 1.3, 0.5), loop(YARD.x + 1.2, YARD.z - 0.3, 2.0, 1.0, -0.42, 2)];
      walker(hen("#f4efe2"), paths[0]); walker(hen("#a8693a", 0.95), paths[1]);
      [0.9, 1.7, 2.5].forEach((lag) => walker(hen("#ffe14d", 0.42), (t) => paths[0](t - lag)));
      for (const sx of [-3.6, 3.6]) { B(1.6, 0.8, 1.3, sx, 0.4, 2.7, "#e3b341", bankGroup); B(0.5, 0.6, 0.5, sx - 0.3, 1.2, 2.7, "#f4efe2", bankGroup); B(0.5, 0.6, 0.5, sx + 0.3, 1.2, 2.8, "#e8cfa8", bankGroup); }
      TOP.forEach((x, i) => { if (i % 2) return; const g = G(x, WALL_Y, WALL_Z); g.add(hen(i ? "#3a3a40" : "#d8a45a", 0.9)); anims.push((t) => { g.position.y = WALL_Y + Math.abs(Math.sin(t * 9 + i)) * 1.2 * excite; }); });
      if (night) { lantern(-4.0, 1.4, 1.0, y, "#ffe08a", 0.8); const win = Lit(0.9, 0.9, 0.1, -5.0, 2.2, 0.76, "#ffd87a", y); halo(win, 5); lantern(4.4, 0, 0.9, y, "#ffe08a", 0.7); }
    },
    pond() {
      const y = yard();
      B(11, 0.14, 5.0, 0, 0.02, 0, "#7a8a6a", y); B(10, 0.16, 4.2, 0, 0.06, 0, "#3f8fd0", y); B(7.4, 0.17, 2.8, 0.4, 0.08, 0.1, "#5aa8e6", y);
      for (const [dx, dz] of [[-3.4, 1.2], [2.8, -1.0], [3.6, 1.1]]) B(1.2, 0.12, 1.2, dx, 0.2, dz, "#3d8c40", y);
      B(0.5, 0.4, 0.5, 2.8, 0.3, -1.0, "#f4a6c0", y);
      for (const dx of [-4.8, -4.2, 4.5, 5.0]) { B(0.25, 2.6 + (dx % 1) * 1.2, 0.25, dx, 0, -2.0, "#3d8c40", y); B(0.4, 0.9, 0.4, dx, 2.4 + (dx % 1) * 1.2, -2.0, "#7a4a26", y); }
      B(1.5, 0.8, 1.2, -5.2, 0, 1.6, "#9aa3ad", y); B(1.0, 0.6, 0.9, 5.0, 0, 1.9, "#8d96a3", y);
      const duck = (hex, head = hex, s = 1) => { const g = G(); g.scale.setScalar(s); B(1.3, 0.9, 1.9, 0, 0, 0, hex, g); B(0.8, 0.9, 0.8, 0, 0.8, 0.8, head, g); B(0.5, 0.25, 0.5, 0, 1.0, 1.4, "#f29d38", g); B(0.6, 0.5, 0.5, 0, 0.6, -1.1, hex, g); g.userData.baseY = 0.2; return g; };
      const swim = loop(YARD.x + 0.2, YARD.z, 3.2, 1.2, 0.5);
      walker(duck("#ffffff"), swim, { hop: 0.8 }); walker(duck("#8a6a4a", "#2f7d4a"), (t) => swim(t + 3.1), { hop: 0.8 });
      [0.8, 1.5, 2.2].forEach((lag) => walker(duck("#ffe14d", "#ffe14d", 0.45), (t) => swim(t - lag), { hop: 0.8 }));
      const frog = G(-3.4, 0.3, 1.2, y); B(0.9, 0.6, 0.9, 0, 0, 0, "#4caf50", frog); B(0.3, 0.3, 0.3, -0.3, 0.6, 0.3, "#ffffff", frog); B(0.3, 0.3, 0.3, 0.3, 0.6, 0.3, "#ffffff", frog);
      anims.push((t) => { const k = (t * 0.35) % 1; frog.position.y = 0.3 + (k > 0.85 ? Math.sin(((k - 0.85) / 0.15) * Math.PI) * 1.6 : 0) + Math.abs(Math.sin(t * 8)) * 2.2 * excite; });
      burstOnCheer({ n: 14, colors: ["#c8e6ff", "#7fc4ff"], size: 0.35, from: { x: YARD.x, y: 0.5, z: YARD.z }, power: 7 });
      for (const sx of [-3.6, 3.6]) { B(0.25, 3.0, 0.25, sx, 0.4, 2.7, "#3d8c40", bankGroup); B(0.4, 1.0, 0.4, sx, 3.0, 2.7, "#7a4a26", bankGroup); B(0.25, 2.2, 0.25, sx + 0.5, 0.4, 2.9, "#3d8c40", bankGroup); }
      TOP.forEach((x, i) => { if (i % 2 === 0) { const g = G(x, WALL_Y, WALL_Z); g.add(duck(i ? "#ffffff" : "#ffe14d", i ? "#ffffff" : "#ffe14d", i ? 0.9 : 0.6)); g.children[0].position.y = 0; anims.push((t) => { g.position.y = WALL_Y + Math.abs(Math.sin(t * 9 + i)) * 1.0 * excite; g.rotation.y = Math.sin(t * 0.5 + i) * 0.6; }); } else flowerBox(x, WALL_Y, WALL_Z, ["#f4a6c0", "#ffffff"], { w: 3.6 }); });
      if (night) { const lily = Lit(0.5, 0.4, 0.5, 2.8, 0.72, -1.0, "#ffc2dc", y); halo(lily, 7); lantern(-5.2, 0.8, 1.6, y, "#ffe08a", 0.7); fireflies(10, [YARD.x, 1.5, YARD.z], [11, 4, 4], "#d8ff8a"); }
    },
    easter() {
      const pastel = ["#f4a6c0", "#ffe14d", "#9be0b0", "#b9a4f0", "#8ed0f5", "#ffb07a"];
      TOP.forEach((x, i) => {
        if (i === Math.floor(TOP.length / 2)) { // the cross with its white cloth
          B(0.8, 5.4, 0.8, x, WALL_Y, WALL_Z, "#e3b341"); B(3.6, 0.8, 0.8, x, WALL_Y + 3.4, WALL_Z, "#e3b341");
          B(3.2, 0.5, 0.95, x, WALL_Y + 4.1, WALL_Z, "#ffffff"); B(0.7, 1.9, 0.95, x - 1.5, WALL_Y + 2.3, WALL_Z, "#ffffff"); B(0.7, 1.4, 0.95, x + 1.5, WALL_Y + 2.8, WALL_Z, "#ffffff");
          return;
        }
        flowerBox(x, WALL_Y, WALL_Z, [...pastel.slice(i), ...pastel.slice(0, i)], { w: 4.4, stem: 1.3, boxHex: "#f4efe2", size: 0.7 });
      });
      const eggs = [];
      const egg = (x, z, i, parent = scene) => { const g = G(x, 0, z, parent); B(0.8, 1.0, 0.8, 0, 0, 0, pastel[i % 6], g); B(0.84, 0.25, 0.84, 0, 0.4, 0, pastel[(i + 2) % 6], g); eggs.push(g); };
      FRONT.forEach((x, i) => { egg(x - 1.2, 7.4, i); egg(x + 1.4, 7.9, i + 3); });
      const y = yard(); [[-5, 1.2], [-2.6, -1.4], [4.8, 1.0], [2.2, 1.6], [5.2, -1.2]].forEach(([dx, dz], i) => egg(dx, dz, i + 1, y));
      anims.push((t) => { eggs.forEach((g, i) => { g.rotation.z = Math.sin(t * 12 + i) * 0.3 * excite; }); });
      const lamb = G(); // the lamb
      B(1.6, 1.3, 2.2, 0, 0.7, 0, "#ffffff", lamb); B(1.0, 1.0, 1.0, 0, 1.4, 1.3, "#ffffff", lamb); B(0.7, 0.6, 0.5, 0, 1.3, 1.9, "#3a3a40", lamb); B(0.3, 0.3, 0.3, -0.6, 1.9, 1.2, "#f4a6c0", lamb); B(0.3, 0.3, 0.3, 0.6, 1.9, 1.2, "#f4a6c0", lamb);
      for (const [lx, lz] of [[-0.5, 0.7], [0.5, 0.7], [-0.5, -0.7], [0.5, -0.7]]) B(0.35, 0.7, 0.35, lx, 0, lz, "#3a3a40", lamb);
      walker(lamb, loop(YARD.x, YARD.z, 3.4, 1.0, 0.42), { hop: 1.8 });
      for (const sx of [-3.6, 3.6]) { B(1.3, 1.0, 1.1, sx, 0.4, 2.7, "#f4efe2", bankGroup); B(0.25, 1.6, 0.25, sx, 1.4, 2.7, "#3c7d47", bankGroup); B(0.9, 0.7, 0.9, sx, 3.0, 2.7, "#ffffff", bankGroup); B(0.3, 0.4, 0.3, sx, 3.5, 2.7, "#f5c22c", bankGroup); }
      [0, 1].forEach((i) => { const b = butterfly(pastel[i * 3]); flyer(b.g, { home: [TOP[i * 3 + 1] ?? 0, WALL_Y + 3.4, WALL_Z + 1], roam: roamOr(circle([TOP[i * 3 + 1] ?? 0, WALL_Y + 3.8, WALL_Z + 1.5], 2.6, 1.0, i * 2), i * 3), wings: b.wings, flap: 12 }); });
      if (night) { const mid = TOP[Math.floor(TOP.length / 2)]; B(0.6, 2.6, 0.6, mid + 2.6, WALL_Y, WALL_Z + 0.3, "#fff7e2"); B(0.62, 0.3, 0.62, mid + 2.6, WALL_Y + 1.4, WALL_Z + 0.3, "#c8262f"); const pf = Lit(0.4, 0.6, 0.4, mid + 2.6, WALL_Y + 2.6, WALL_Z + 0.3, "#ffd45c"); halo(pf, 9); candle(YARD.x - 1, 0, YARD.z + 1.8); candle(YARD.x + 3.4, 0, YARD.z - 1.6); }
    },
    mary() {
      const mid = TOP[Math.floor(TOP.length / 2)] + (TOP.length % 2 ? 0 : 4);
      const st = night ? "#7c7770" : "#ebe4d6";
      B(4.6, 6.2, 1.2, mid, WALL_Y, WALL_Z - 0.4, st); B(1.0, 6.2, 1.8, mid - 2.3, WALL_Y, WALL_Z, st); B(1.0, 6.2, 1.8, mid + 2.3, WALL_Y, WALL_Z, st); B(5.6, 0.9, 2.0, mid, WALL_Y + 6.2, WALL_Z, st); B(3.6, 0.8, 1.8, mid, WALL_Y + 7.1, WALL_Z, st);
      B(3.4, 5.4, 0.3, mid, WALL_Y + 0.5, WALL_Z + 0.2, "#3f6fc0"); // the blue of the niche
      B(1.6, 3.0, 1.2, mid, WALL_Y + 0.4, WALL_Z + 0.6, "#ffffff"); B(2.0, 3.2, 0.7, mid, WALL_Y + 0.6, WALL_Z + 0.25, "#4f86d8"); B(1.5, 1.4, 1.3, mid, WALL_Y + 3.4, WALL_Z + 0.5, "#4f86d8");
      B(1.0, 1.0, 0.5, mid, WALL_Y + 3.5, WALL_Z + 1.1, "#f1d2b0"); B(0.8, 0.5, 0.4, mid, WALL_Y + 2.4, WALL_Z + 1.25, "#f1d2b0"); B(2.6, 0.4, 1.6, mid, WALL_Y, WALL_Z + 0.6, st);
      const flames = [-1.6, 1.6].map((dx) => { B(0.4, 1.0, 0.4, mid + dx, WALL_Y + 0.4, WALL_Z + 1.2, "#ffffff"); const f = Lit(0.35, 0.5, 0.35, mid + dx, WALL_Y + 1.4, WALL_Z + 1.2, "#ffd45c"); halo(f, 2.6); return f; });
      anims.push((t) => { flames.forEach((f, i) => { const s = 1 + Math.sin(t * 9 + i * 2) * 0.15 + excite * 0.9; f.scale.set(0.35 * s, 0.5 * s, 0.35 * s); }); });
      const blooms = ["#ffffff", "#4f86d8", "#f5c22c", "#f28da2"];
      TOP.forEach((x) => { if (Math.abs(x - mid) > 5) flowerBox(x, WALL_Y, WALL_Z, blooms, { w: 4.2, boxHex: "#3f6fc0" }); });
      const y = yard();
      for (const dz of [-1.2, 1.0]) flowerBox(0, 0, dz, dz < 0 ? ["#f5c22c", "#f08a24"] : ["#ffffff", "#4f86d8", "#f28da2"], { w: 9, boxHex: "#3f6fc0", parent: y });
      for (const sx of [-3.6, 3.6]) flowerBox(sx, 0.4, 2.7, ["#ffffff", "#f28da2"], { w: 1.8, boxHex: "#3f6fc0", parent: bankGroup });
      for (const x of FRONT) flowerBox(x, 0, 7.6, blooms, { w: 3.2, boxHex: "#3f6fc0" });
      const d = bird("#ffffff", "#f4efe2", "#f2a65a"), p = [mid + 2.3, WALL_Y + 7.9, WALL_Z];
      flyer(d.g, { home: p, roam: roamOr(circle([mid, WALL_Y + 10, WALL_Z + 4], 4.5, 1.2), 0), out: (t) => (Math.sin(t * 0.25) > 0.75 ? 1 : 0), wings: d.wings, flap: 16, bob: 0.3 });
      falling({ n: 12, colors: ["#f28da2", "#ffffff"], size: 0.34, speed: 1.2, sway: 1.6 });
      burstOnCheer({ n: 16, colors: ["#f28da2", "#ffffff", "#4f86d8"], size: 0.35, power: 7 });
    },
    castle() {
      const st = night ? "#68665e" : "#b9b3a6", dk = night ? "#525049" : "#96907f", flags = [];
      for (let x = SPAN[0] + 1.5; x <= SPAN[1]; x += 3) B(1.5, 1.5, 2.5, x, WALL_Y, WALL_Z, st);
      const flag = (x, y0, z, hex, parent = scene) => { B(0.3, 4.2, 0.3, x, y0, z, "#5c3a1e", parent); const g = G(x, y0 + 3.3, z, parent); B(2.6, 1.6, 0.2, 1.4, -0.8, 0, hex, g); B(0.9, 0.5, 0.25, 1.2, -0.25, 0, "#f0c246", g); flags.push(g); };
      (two ? [-34, 34] : [-22, 25]).forEach((x, i) => {
        B(6.5, 10, 6.5, x, 0, BACK_Z - 1.5, st); B(7.3, 1.0, 7.3, x, 10, BACK_Z - 1.5, dk);
        for (const [ox, oz] of [[-2.9, -2.9], [0, -2.9], [2.9, -2.9], [-2.9, 2.9], [0, 2.9], [2.9, 2.9], [-2.9, 0], [2.9, 0]]) B(1.5, 1.4, 1.5, x + ox, 11, BACK_Z - 1.5 + oz, st);
        B(1.0, 1.8, 0.3, x, 7.6, BACK_Z + 1.8, "#2b2620"); B(4.6, 1.6, 4.6, x, 11, BACK_Z - 1.5, i ? "#2e5fa8" : "#c8262f"); B(2.8, 1.4, 2.8, x, 12.6, BACK_Z - 1.5, i ? "#2e5fa8" : "#c8262f");
        flag(x, 14, BACK_Z - 1.5, i ? "#c8262f" : "#2e5fa8");
      });
      anims.push((t) => { flags.forEach((g, i) => { g.rotation.y = Math.sin(t * (2.4 + excite * 8) + i * 1.3) * (0.35 + excite * 0.3); }); });
      TOP.forEach((x, i) => { if (i % 2 === 0) flag(x, WALL_Y, WALL_Z, ["#c8262f", "#2e5fa8", "#f0c246"][(i / 2) % 3]); });
      B(2.6, 3.0, 0.4, 0, 3.6, 2.35, "#c8262f", bankGroup); B(0.7, 3.0, 0.45, 0, 3.6, 2.35, "#f0c246", bankGroup); B(2.6, 0.7, 0.45, 0, 4.9, 2.35, "#f0c246", bankGroup); // a shield on the cart
      const y = yard(); // the sword in the stone, and a practice knight
      B(3.0, 1.4, 2.4, -3.2, 0, 0, "#8d8a82", y); B(2.0, 0.8, 1.8, -3.0, 1.4, 0, "#9c998f", y);
      B(0.35, 2.4, 0.2, -3.0, 2.2, 0, "#dfe6ee", y); B(1.5, 0.3, 0.35, -3.0, 4.2, 0, "#f0c246", y); B(0.35, 0.9, 0.35, -3.0, 4.5, 0, "#7a4a26", y); const gem = Lit(0.45, 0.45, 0.45, -3.0, 5.4, 0, "#ffe675", y); halo(gem, 2.4);
      const dummy = G(3.4, 0, -0.2, y);
      B(0.4, 3.4, 0.4, 0, 0, 0, "#5c3a1e", dummy); B(1.8, 2.0, 1.0, 0, 1.6, 0, "#e3b341", dummy); B(3.4, 0.35, 0.35, 0, 2.9, 0, "#5c3a1e", dummy); B(1.2, 1.2, 1.2, 0, 3.6, 0, "#9aa3ad", dummy); B(0.3, 0.9, 0.3, 0, 4.8, 0, "#c8262f", dummy);
      B(1.6, 1.8, 0.3, -1.6, 1.7, 0.4, "#2e5fa8", dummy); B(0.5, 1.8, 0.35, -1.6, 1.7, 0.4, "#f0c246", dummy);
      anims.push((t) => { dummy.rotation.y = Math.sin(t * 0.8) * 0.15 + excite * t * 9; });
      burstOnCheer({ n: 20, colors: ["#c8262f", "#2e5fa8", "#f0c246"], size: 0.4, power: 9 });
      if (night) { for (const x of two ? [-34, 34] : [-22, 25]) for (const dx of [-2.2, 2.2]) { B(0.3, 1.2, 0.3, x + dx, 6.2, BACK_Z + 1.9, "#5c3a1e"); const f = Lit(0.5, 0.7, 0.5, x + dx, 7.4, BACK_Z + 1.9, "#ff9a3c"); halo(f, 7); anims.push((t) => { f.scale.y = 0.7 * (1 + Math.sin(t * 11 + x + dx) * 0.2 + excite); }); } TOP.forEach((x, i) => { if (i % 2) lantern(x, WALL_Y + 1.5, WALL_Z, scene, "#ff9a3c", 0.8); }); }
    },
    windmill() {
      const mx = two ? 0 : 13, mz = BACK_Z - 3, g = G(mx, 0, mz); g.scale.setScalar(0.82);
      B(7.0, 6.0, 7.0, 0, 0, 0, "#f1e6cf", g); B(6.0, 4.0, 6.0, 0, 6, 0, "#f6eedb", g); B(5.0, 3.0, 5.0, 0, 10, 0, "#f1e6cf", g);
      B(5.8, 1.2, 5.8, 0, 13, 0, "#9c4a2a", g); B(4.0, 1.2, 4.0, 0, 14.2, 0, "#8a3f22", g); B(1.4, 2.2, 0.3, 0, 7.4, 3.05, "#5c3a1e", g); B(1.6, 1.6, 0.3, 0, 2.0, 3.55, "#5c3a1e", g);
      const sails = G(0, 12.2, 3.6, g); B(1.2, 1.2, 1.0, 0, -0.6, 0, "#5c3a1e", sails);
      for (let i = 0; i < 4; i++) { const arm = G(0, 0, 0.3, sails); arm.rotation.z = (i * Math.PI) / 2; B(0.5, 8.2, 0.3, 0, 0.4, 0, "#5c3a1e", arm); B(2.2, 6.0, 0.2, 1.1, 2.4, 0, "#fff7e2", arm); for (const yy of [3.8, 5.4, 7.0]) B(2.3, 0.2, 0.25, 1.1, yy, 0, "#c9b78f", arm); }
      let spin = 0; anims.push((t, dt) => { spin += dt * (0.7 + excite * 6); sails.rotation.z = -spin; });
      const y = yard(); // the scarecrow, with a little bird that isn't afraid of him
      const sc = G(-3.2, 0, 0, y);
      B(0.4, 4.2, 0.4, 0, 0, 0, "#5c3a1e", sc); B(4.6, 0.4, 0.4, 0, 3.0, 0, "#5c3a1e", sc); B(2.0, 2.2, 1.2, 0, 1.6, 0, "#c8262f", sc); B(2.05, 0.4, 1.25, 0, 2.4, 0, "#f0c246", sc); B(0.5, 2.2, 1.25, 0, 1.6, 0, "#f0c246", sc);
      B(1.5, 1.5, 1.4, 0, 3.8, 0, "#e8cfa8", sc); B(0.25, 0.25, 0.1, -0.35, 4.6, 0.72, "#2b1d0e", sc); B(0.25, 0.25, 0.1, 0.35, 4.6, 0.72, "#2b1d0e", sc); B(0.7, 0.2, 0.1, 0, 4.15, 0.72, "#c8262f", sc);
      B(2.8, 0.3, 2.6, 0, 5.3, 0, "#e2c26b", sc); B(1.6, 0.9, 1.5, 0, 5.6, 0, "#e2c26b", sc); for (const dx of [-2.4, 2.4]) B(0.6, 0.9, 0.5, dx, 2.4, 0, "#e3b341", sc);
      anims.push((t) => { sc.rotation.z = Math.sin(t * 1.3) * 0.03 + Math.sin(t * 11) * 0.12 * excite; });
      const b = bird("#3f7fd0"); b.g.scale.setScalar(0.7);
      flyer(b.g, { home: [YARD.x - 3.2 + 2.0, 3.5, YARD.z], roam: roamOr(circle([YARD.x - 3.2, 7, YARD.z], 2.6, 1.6), 0, 4), out: (t) => (Math.sin(t * 0.3) > 0.7 ? 1 : 0), wings: b.wings, flap: 18, bob: 0.3 });
      const sheaf = (x, y0, z, parent = scene) => { B(1.4, 2.4, 1.4, x, y0, z, "#e3b341", parent); B(1.5, 0.3, 1.5, x, y0 + 1.0, z, "#9c6a2a", parent); B(1.9, 0.9, 1.9, x, y0 + 2.4, z, "#f0cf6a", parent); };
      sheaf(2.2, 0, -0.6, y); sheaf(4.2, 0, 0.5, y); B(3.4, 1.8, 2.2, 3.2, 0, -2.0, "#e3b341", y);
      TOP.forEach((x, i) => { if (Math.abs(x - mx) > 6 || two) sheaf(x, WALL_Y, WALL_Z); void i; });
      for (const sx of [-3.6, 3.6]) sheaf(sx, 0.4, 2.7, bankGroup);
      for (const x of FRONT) B(3.0, 1.1, 1.2, x, 0, 7.6, "#e3b341");
      if (night) { const w1 = Lit(1.4, 2.2, 0.1, 0, 7.4, 3.22, "#ffd87a", g); halo(w1, 3); const w2 = Lit(1.0, 1.0, 0.1, 1.6, 3.4, 3.56, "#ffd87a", g); halo(w2, 4); lantern(-5.5, 1.1, 0, y, "#ffe08a", 0.7); fireflies(6, [YARD.x, 2, YARD.z], [10, 3, 3]); }
    },
    cat() {
      const cat = (hex, dark, s = 1) => {
        const g = G(); g.scale.setScalar(s);
        B(1.2, 1.1, 2.4, 0, 0.6, 0, hex, g); B(1.25, 0.3, 0.5, 0, 1.45, -0.3, dark, g); B(1.25, 0.3, 0.5, 0, 1.45, 0.5, dark, g);
        B(1.3, 1.2, 1.2, 0, 1.2, 1.5, hex, g); B(0.4, 0.5, 0.3, -0.45, 2.4, 1.5, hex, g); B(0.4, 0.5, 0.3, 0.45, 2.4, 1.5, hex, g); B(0.3, 0.25, 0.2, 0, 1.5, 2.15, "#f4a6c0", g);
        B(0.2, 0.25, 0.1, -0.35, 1.9, 2.12, "#2b1d0e", g); B(0.2, 0.25, 0.1, 0.35, 1.9, 2.12, "#2b1d0e", g);
        const legs = [[-0.4, 0.8], [0.4, 0.8], [-0.4, -0.8], [0.4, -0.8]].map(([lx, lz]) => B(0.35, 0.7, 0.35, lx, 0, lz, hex, g));
        const tail = G(0, 1.4, -1.2, g); B(0.35, 1.8, 0.35, 0, 0, 0, hex, tail); B(0.36, 0.5, 0.36, 0, 1.4, 0, dark, tail);
        anims.push((t) => { tail.rotation.x = -0.5 + Math.sin(t * 2.2 + s) * 0.3; tail.rotation.z = Math.sin(t * 1.7 + s) * 0.4; });
        return { g, legs };
      };
      const tom = cat("#e8913a", "#c9742a"), a = SPAN[0] + 8, b = SPAN[1] - 8; // he walks the wall, sits a while at each end
      let px = a;
      anims.push((t) => {
        const period = 26, k = (t % period) / period, go = k < 0.4 ? k / 0.4 : k < 0.5 ? 1 : k < 0.9 ? 1 - (k - 0.5) / 0.4 : 0;
        const x = lerp(a, b, ease(go)), moving = Math.abs(x - px) > 0.002;
        if (moving) tom.g.rotation.y = x > px ? Math.PI / 2 : -Math.PI / 2; else tom.g.rotation.y += (0 - tom.g.rotation.y) * 0.1;
        tom.g.position.set(x, WALL_Y + Math.abs(Math.sin(t * 9)) * 2.4 * excite, WALL_Z); px = x;
        tom.legs.forEach((l, i) => { l.position.y = 0.35 + (moving ? Math.max(0, Math.sin(t * 12 + (i % 3 ? 0 : Math.PI))) * 0.3 : 0); });
      });
      const y = yard(); // the kitten, her basket, her milk and her ball of wool
      B(3.2, 0.9, 2.6, -3.6, 0, -0.4, "#a87a4e", y); B(2.6, 0.4, 2.0, -3.6, 0.7, -0.4, "#d83b5c", y);
      const kit = cat("#9aa3ad", "#7c858f", 0.6); y.add(kit.g); kit.g.position.set(-3.6, 1.0, -0.6);
      B(1.6, 0.3, 1.6, 0.4, 0, 1.0, "#e8e2ef", y); B(1.2, 0.1, 1.2, 0.4, 0.26, 1.0, "#ffffff", y);
      const ball = B(1.1, 1.1, 1.1, 3.6, 0, 0, "#3f7fd0", y); B(1.15, 0.25, 1.15, 0, 0.3, 0, "#6ea8f0", ball); // a stripe that rolls with it
      let roll = 0;
      anims.push((t, dt) => {
        roll += dt * excite * 9;
        ball.position.x = 3.6 + Math.sin(roll) * 1.6; ball.rotation.z = -roll * 1.4;
        kit.g.position.set(-3.6 + ease(Math.min(1, excite * 2.5)) * 4.6, 1.0 - ease(Math.min(1, excite * 2.5)) * 1.0 + Math.abs(Math.sin(t * 10)) * 0.9 * excite, -0.6 + ease(Math.min(1, excite * 2.5)) * 0.6);
        kit.g.rotation.y = excite > 0.02 ? Math.PI / 2 : 0.5;
      });
      for (const sx of [-3.6, 3.6]) { B(1.5, 0.3, 1.2, sx, 0.4, 2.7, "#e8e2ef", bankGroup); B(1.0, 0.25, 0.4, sx, 0.7, 2.7, "#8ec5f8", bankGroup); B(0.4, 0.3, 0.5, sx + 0.6, 0.7, 2.7, "#8ec5f8", bankGroup); }
      TOP.forEach((x, i) => { if (i % 2) flowerBox(x, WALL_Y, WALL_Z, ["#9be0b0", "#6fbf8a"], { w: 3.2, stem: 0.6 }); }); // catnip
      for (const x of FRONT) for (const [dx, dz] of [[-1, 0], [0, 0.6], [1, 0], [2, 0.6]]) B(0.45, 0.06, 0.45, x + dx, 0.02, 7.2 + dz, night ? "#16241f" : "#4f8a3e"); // paw prints
      if (night) { for (const dx of [-0.35, 0.35]) Lit(0.22, 0.27, 0.1, dx, 1.9, 2.14, "#c8ff5a", tom.g); lantern(-5.9, 0, 0.8, y, "#ffe08a", 0.8); const milk = Lit(1.2, 0.1, 1.2, 0.4, 0.28, 1.0, "#f4f8ff", y); void milk; }
    },
    mushroom() {
      const shrooms = [];
      const shroom = (x, y0, z, s, parent = scene, hex = "#d8322e") => {
        const g = G(x, y0, z, parent); g.scale.setScalar(s);
        B(1.0, 1.6, 1.0, 0, 0, 0, "#f4efe2", g); B(3.0, 0.7, 3.0, 0, 1.5, 0, hex, g); B(2.2, 0.7, 2.2, 0, 2.2, 0, hex, g); B(1.2, 0.4, 1.2, 0, 2.9, 0, hex, g);
        for (const [dx, dy, dz] of [[-1.0, 1.75, 1.3], [0.9, 1.8, 1.35], [0, 2.5, 0.95], [1.35, 1.8, -0.4], [-1.35, 1.9, -0.3], [0.3, 3.05, 0.2]]) B(0.5, 0.45, 0.5, dx, dy, dz, "#ffffff", g);
        shrooms.push(g);
        return g;
      };
      const y = yard();
      [[-4.4, -0.6, 0.95], [-2.2, 0.9, 0.55], [0.2, -0.8, 1.2], [3.0, 0.6, 0.75], [5.2, -0.8, 0.5], [-5.8, 1.3, 0.4], [1.6, 1.6, 0.4]].forEach(([dx, dz, s], i) => shroom(dx, 0, dz, s, y, i % 3 === 1 ? "#e88a2a" : "#d8322e"));
      TOP.forEach((x, i) => { shroom(x - 0.8, WALL_Y, WALL_Z, 0.9 + (i % 2) * 0.3); shroom(x + 1.4, WALL_Y, WALL_Z, 0.55, scene, "#e88a2a"); });
      for (const x of FRONT) { shroom(x - 0.7, 0, 7.6, 0.45); shroom(x + 0.8, 0, 7.9, 0.32, scene, "#e88a2a"); }
      for (const sx of [-3.6, 3.6]) shroom(sx, 0.4, 2.7, 0.7, bankGroup);
      anims.push((t) => { shrooms.forEach((g, i) => { const s = g.userData.s ??= g.scale.x; g.scale.y = s * (1 + Math.sin(t * 10 - i * 0.8) * 0.22 * excite); }); });
      [0, 1].forEach((i) => { // snails on the wall
        const g = G(0, WALL_Y, WALL_Z + 0.2); B(0.7, 0.5, 2.0, 0, 0, 0, "#e8cfa8", g); B(1.0, 1.4, 1.4, 0, 0.4, -0.3, i ? "#8a5a36" : "#c9742a", g); B(1.05, 0.5, 0.5, 0, 0.9, -0.3, "#f2c879", g);
        B(0.15, 0.7, 0.15, -0.2, 0.5, 0.9, "#e8cfa8", g); B(0.15, 0.7, 0.15, 0.2, 0.5, 0.9, "#e8cfa8", g); g.rotation.y = i ? -Math.PI / 2 : Math.PI / 2;
        const from = TOP[i ? TOP.length - 2 : 0] + 3.5;
        anims.push((t) => { g.position.x = from + (i ? -1 : 1) * ((t * 0.12) % 6); g.scale.z = 1 + Math.sin(t * 2 + i) * 0.08; });
      });
      if (night) for (let i = 0; i < 12; i++) { const f = Lit(0.25, 0.25, 0.25, 0, 0, 0, "#b8ffcf"); halo(f, 1.6); const c = [YARD.x - 6 + rnd() * 12, 0, YARD.z - 2 + rnd() * 4], ph = rnd() * 9; anims.push((t) => { const k = (t * 0.25 + ph) % 1; f.position.set(c[0] + Math.sin(t + ph) * 0.6, 1 + k * 6, c[2]); }); }
      if (night) { shrooms.forEach((g, i) => { if (i % 2) return; const l = Lit(0.55, 0.5, 0.55, 0, 2.52, 0.97, "#b8ffcf", g); halo(l, 5); }); }
    },
  };

  SCENES[style.id]?.();
  return {
    update(t, dt) { excite = Math.max(0, excite - dt / 3.2); scare = Math.max(0, scare - dt / 1.4); for (const a of anims) a(t, dt); },
    /** A basket reached the Food Bank. */
    cheer() { excite = 1; count += 1; for (const c of cheers) c(count); },
    /** A critter was shooed: the birds, bees and butterflies fly up for a moment, the walkers hop. */
    startle() { scare = 1; },
  };
}
