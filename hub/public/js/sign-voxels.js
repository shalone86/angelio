// Copy of apps/match/public/js/sign-voxels.js — verified by apps/match/test/copies.test.js.
// High-resolution procedural voxel sign catalog for Saints Match.
// Integer MagicaVoxel coordinates: x = left->right, y = front(0)->back, z = up(0 on base).
// Pure ES module (no DOM) so Node tests, the Saints Match Workshop, and Saints Match share one source.

function rasterBoxes(boxes, { scale = 2 } = {}) {
  const cells = (c, len) => {
    const lo = (c - len / 2) * scale, hi = (c + len / 2) * scale;
    let a = Math.round(lo - 1e-9), b = Math.round(hi - 1e-9) - 1;
    if (b < a) a = b = Math.floor((lo + hi) / 2);
    return [a, b];
  };
  const ranges = boxes.map(([w, h, d, x, y, z, color]) => ({ x: cells(x, w), y: cells(y + h / 2, h), z: cells(z, d), color: String(color).toLowerCase() }));
  if (!ranges.length) return { size: [1, 1, 1], voxels: [] };
  const lo = (k) => Math.min(...ranges.map((r) => r[k][0])), hi = (k) => Math.max(...ranges.map((r) => r[k][1]));
  const [x0, y0, z0, z1] = [lo("x"), lo("y"), lo("z"), hi("z")];
  const size = [hi("x") - x0 + 1, hi("z") - z0 + 1, hi("y") - y0 + 1];
  const at = new Map();
  for (const r of ranges) for (let gx = r.x[0]; gx <= r.x[1]; gx++) for (let gy = r.y[0]; gy <= r.y[1]; gy++) for (let gz = r.z[0]; gz <= r.z[1]; gz++) {
    at.set(((gx - x0) * 256 + (z1 - gz)) * 256 + (gy - y0), [gx - x0, z1 - gz, gy - y0, r.color]);
  }
  return { size, voxels: [...at.values()] };
}

const hash = (x, y, z) =>
  (((Math.imul(x + 11, 73856093) ^ Math.imul(y + 7, 19349663) ^ Math.imul(z + 3, 83492791)) >>> 0) % 1000) / 1000;

const rgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const toHex = (c) =>
  "#" +
  c
    .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
    .join("");

export const shade = (hex, k) => toHex(rgb(hex).map((v) => v * k));

/** Deterministic 5-step quantized texture speckle (keeps palette tiny, well under MagicaVoxel's 255 limit). */
export const tex = (hex, amt = 0.06) => (x, y, z) => {
  const step = Math.round((hash(x, y, z) - 0.5) * 4) / 2;
  return shade(hex, 1 + step * amt);
};

export class VoxelGrid {
  constructor() {
    this.m = new Map();
  }

  _k(x, y, z) {
    return `${x},${y},${z}`;
  }

  set(x, y, z, color) {
    if (!color) return;
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const hex = typeof color === "function" ? color(ix, iy, iz) : color;
    if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex)) return;
    this.m.set(this._k(ix, iy, iz), [ix, iy, iz, hex.toLowerCase()]);
  }

  del(x, y, z) {
    this.m.delete(this._k(Math.round(x), Math.round(y), Math.round(z)));
  }

  has(x, y, z) {
    return this.m.has(this._k(Math.round(x), Math.round(y), Math.round(z)));
  }

  box(x0, y0, z0, x1, y1, z1, c) {
    const ax = Math.round(Math.min(x0, x1));
    const bx = Math.round(Math.max(x0, x1));
    const ay = Math.round(Math.min(y0, y1));
    const by = Math.round(Math.max(y0, y1));
    const az = Math.round(Math.min(z0, z1));
    const bz = Math.round(Math.max(z0, z1));
    for (let x = ax; x <= bx; x++) {
      for (let y = ay; y <= by; y++) {
        for (let z = az; z <= bz; z++) {
          this.set(x, y, z, c);
        }
      }
    }
  }

  ball(cx, cy, cz, r, c) {
    const R = Math.ceil(r);
    for (let x = -R; x <= R; x++) {
      for (let y = -R; y <= R; y++) {
        for (let z = -R; z <= R; z++) {
          if (x * x + y * y + z * z <= r * r + 0.35) {
            this.set(cx + x, cy + y, cz + z, c);
          }
        }
      }
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, c) {
    const Rx = Math.ceil(rx);
    const Ry = Math.ceil(ry);
    const Rz = Math.ceil(rz);
    for (let x = -Rx; x <= Rx; x++) {
      for (let y = -Ry; y <= Ry; y++) {
        for (let z = -Rz; z <= Rz; z++) {
          if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 <= 1.03) {
            this.set(cx + x, cy + y, cz + z, c);
          }
        }
      }
    }
  }

  disc(cx, cy, z, r, c, r0 = 0) {
    const R = Math.ceil(r);
    for (let x = -R; x <= R; x++) {
      for (let y = -R; y <= R; y++) {
        const d = Math.hypot(x, y);
        if (d <= r + 0.25 && (r0 <= 0 || d >= r0 - 0.15)) {
          this.set(cx + x, cy + y, z, c);
        }
      }
    }
  }

  ovalDisc(cx, cy, z, rx, ry, c, scaleInner = 0) {
    const Rx = Math.ceil(rx);
    const Ry = Math.ceil(ry);
    for (let x = -Rx; x <= Rx; x++) {
      for (let y = -Ry; y <= Ry; y++) {
        const d = (x / rx) ** 2 + (y / ry) ** 2;
        if (d <= 1.04 && (scaleInner <= 0 || d >= scaleInner * scaleInner)) {
          this.set(cx + x, cy + y, z, c);
        }
      }
    }
  }

  /** Front-facing circular disc or ring in the X-Z plane (for coins, shields, anchors, wreaths, harps, halos). */
  frontDisc(cx, y, cz, r, c, r0 = 0) {
    const R = Math.ceil(r);
    for (let x = -R; x <= R; x++) {
      for (let z = -R; z <= R; z++) {
        const d = Math.hypot(x, z);
        if (d <= r + 0.25 && (r0 <= 0 || d >= r0 - 0.18)) {
          this.set(cx + x, y, cz + z, c);
        }
      }
    }
  }

  cylinder(cx, cy, z0, z1, r, c, rInner = 0) {
    const a = Math.round(Math.min(z0, z1));
    const b = Math.round(Math.max(z0, z1));
    for (let z = a; z <= b; z++) {
      this.disc(cx, cy, z, r, c, rInner);
    }
  }

  cone(cx, cy, z0, z1, r0, r1, c) {
    const a = Math.round(Math.min(z0, z1));
    const b = Math.round(Math.max(z0, z1));
    for (let z = a; z <= b; z++) {
      const t = b === a ? 1 : (z - a) / (b - a);
      this.disc(cx, cy, z, r0 + (r1 - r0) * t, c);
    }
  }

  line(a, b, c, t = 1) {
    const n =
      Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2]))) * 2 || 1;
    const lo = -Math.floor((t - 1) / 2);
    const hi = Math.ceil((t - 1) / 2);
    for (let i = 0; i <= n; i++) {
      const px = Math.round(a[0] + ((b[0] - a[0]) * i) / n);
      const py = Math.round(a[1] + ((b[1] - a[1]) * i) / n);
      const pz = Math.round(a[2] + ((b[2] - a[2]) * i) / n);
      for (let dx = lo; dx <= hi; dx++) {
        for (let dy = lo; dy <= hi; dy++) {
          for (let dz = lo; dz <= hi; dz++) {
            this.set(px + dx, py + dy, pz + dz, c);
          }
        }
      }
    }
  }

  toModel() {
    const raw = [...this.m.values()];
    if (!raw.length) return { size: [1, 1, 1], voxels: [] };
    let minX = Infinity,
      minY = Infinity,
      minZ = Infinity;
    let maxX = -Infinity,
      maxY = -Infinity,
      maxZ = -Infinity;
    for (const [x, y, z] of raw) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
    }
    const voxels = raw.map(([x, y, z, c]) => [x - minX, y - minY, z - minZ, c]);
    const size = [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1];
    return { size, voxels };
  }
}

// ────────────────────────── 36 SIGN SCULPTURES ──────────────────────────

const BUILDERS = {
  // ── Stage 1: Apostles ──
  peter(v) {
    // High-contrast crossed keys: forged dark slate-silver & rich antique burnished gold
    const GOLD = tex("#d48c16", 0.08);
    const GOLD_EDGE = "#8a5208";
    const GOLD_HI = "#ffd85e";
    const IRON = tex("#4f6178", 0.07);
    const IRON_EDGE = "#2c3849";
    const IRON_HI = "#d6e4f2";

    // Dark forged iron-silver key (back layer, y = 2..3, bottom-right bow -> top-left bit)
    for (let y = 2; y <= 3; y++) {
      v.frontDisc(5, y, 4, 3.6, y === 3 ? IRON_EDGE : IRON, 1.8);
      v.set(5, y, 7, IRON_HI);
      v.set(7, y, 4, IRON_HI);
      v.line([3, y, 6], [-6, y, 15], y === 3 ? IRON_EDGE : IRON, 2);
      v.line([2, y, 7], [-5, y, 14], IRON_HI, 1);
      // Ward teeth top-left
      v.box(-6, y, 12, -3, y, 13, IRON);
      v.box(-5, y, 10, -2, y, 11, IRON_EDGE);
    }
    // Burnished antique gold key (front layer, y = 0..1, bottom-left bow -> top-right bit)
    for (let y = 0; y <= 1; y++) {
      v.frontDisc(-5, y, 4, 3.9, y === 1 ? GOLD_EDGE : GOLD, 1.9);
      // Ornate inner cross inside bow
      v.line([-5, y, 2], [-5, y, 6], GOLD_HI, 1);
      v.line([-7, y, 4], [-3, y, 4], GOLD_HI, 1);
      // Diagonal shaft + collar ring
      v.line([-3, y, 6], [6, y, 15], y === 1 ? GOLD_EDGE : GOLD, 2);
      v.line([-2, y, 7], [5, y, 14], GOLD_HI, 1);
      v.box(-1, y, 8, 1, y, 9, GOLD_EDGE);
      // Ward teeth top-right
      v.box(3, y, 12, 6, y, 13, GOLD);
      v.box(2, y, 10, 4, y, 11, GOLD_EDGE);
      v.set(7, y, 16, GOLD_HI);
    }
  },

  paul(v) {
    // Steel sword resting upright in a warm stone/parchment base with gold crossguard & ruby pommel
    const BLADE = tex("#d4e1ee", 0.06);
    const EDGE = "#f4f9ff";
    const FULLER = "#7b8fa6";
    const GOLD = tex("#e5b53b", 0.08);
    const GRIP = tex("#7b262a", 0.08);

    // Ruby pommel & grip
    v.ellipsoid(0, 1, 1, 1.8, 1.4, 1.4, GOLD);
    v.set(0, 0, 1, "#d93048");
    v.box(-1, 0, 2, 1, 2, 5, GRIP);
    v.box(-1, 0, 3, 1, 0, 3, GOLD); // wire wrap

    // Ornate curved gold crossguard
    v.box(-6, 0, 6, 6, 2, 7, GOLD);
    v.box(-7, 1, 7, -6, 1, 8, "#fff0a6");
    v.box(6, 1, 7, 7, 1, 8, "#fff0a6");
    v.box(-1, -1, 6, 1, 3, 7, "#fff0a6");

    // Steel blade tapering to crisp tip
    for (let z = 8; z <= 21; z++) {
      const w = z < 18 ? 2 : z < 20 ? 1 : 0;
      for (let x = -w; x <= w; x++) {
        v.set(x, 1, z, x === 0 && z < 18 ? FULLER : Math.abs(x) === w ? EDGE : BLADE);
        if (w >= 1 && z < 19) v.set(x, 0, z, x === 0 && z < 17 ? FULLER : BLADE);
      }
    }
    v.set(0, 1, 22, EDGE);
    // Tiny scrolled epistle beside hilt
    v.cylinder(4, 1, 0, 4, 1.5, tex("#f7eed6", 0.05));
    v.cylinder(4, 1, 2, 2, 1.7, "#c93338");
  },

  andrew(v) {
    // Timber diagonal X-cross (Saltire) with rope center lashing and shoreline pebble base
    const WOOD = tex("#8e5a30", 0.09);
    const WOOD_HI = "#ad7444";
    const ROPE = tex("#dfd1ad", 0.07);

    // Pebble/moss mound
    v.ovalDisc(0, 1, 0, 6, 3, tex("#7f796c", 0.1));
    v.ovalDisc(0, 1, 1, 4, 2, tex("#488844", 0.08));

    // Thick 3D timber beams in X
    for (let i = -6; i <= 6; i++) {
      const x1 = i;
      const z1 = 8 + i;
      v.box(x1 - 1, 0, z1, x1 + 1, 2, z1 + 1, (x, y, z) => (y === 0 ? WOOD_HI : WOOD(x, y, z)));
      const x2 = i;
      const z2 = 8 - i;
      v.box(x2 - 1, 0, z2, x2 + 1, 2, z2 + 1, (x, y, z) => (y === 0 ? WOOD_HI : WOOD(x, y, z)));
    }
    // Rope lashing at center
    v.box(-2, -1, 7, 2, 3, 10, ROPE);
  },

  john(v) {
    // Gospel eagle perched with spread layered wings on parchment scroll stand
    const FEATH = tex("#6a4427", 0.09);
    const WING_HI = tex("#8c5c38", 0.08);
    const TIP = "#412716";
    const GOLD = "#f0be38";

    // Rolled Gospel scroll base
    v.box(-5, 0, 0, 5, 3, 2, tex("#f5ebd2", 0.06));
    v.cylinder(-5, 1, 0, 3, 1.2, GOLD);
    v.cylinder(5, 1, 0, 3, 1.2, GOLD);

    // Eagle talons & body
    v.box(-2, 0, 3, -1, 1, 3, GOLD);
    v.box(1, 0, 3, 2, 1, 3, GOLD);
    v.ellipsoid(0, 2, 7, 2.8, 2.4, 4.2, FEATH);
    v.ellipsoid(0, 1, 6, 1.8, 1.5, 2.5, WING_HI);

    // Tail feathers
    v.box(-2, 4, 2, 2, 5, 5, TIP);

    // Spread sculpted wings (left and right)
    for (let s of [-1, 1]) {
      for (let i = 3; i <= 9; i++) {
        const zBase = 7 + Math.floor((i - 3) * 0.7);
        const h = Math.max(2, 6 - Math.floor((i - 3) * 0.55));
        v.box(s * i, 2, zBase, s * i, 3, zBase + h, i > 7 ? TIP : i % 2 ? FEATH : WING_HI);
        v.box(s * i, 1, zBase + 1, s * i, 1, zBase + h, WING_HI);
      }
    }

    // White eagle head, fierce gold beak & eyes
    v.ellipsoid(0, 1, 12, 2.1, 2.1, 2.1, tex("#f7f4ec", 0.05));
    v.box(0, -2, 11, 0, -1, 12, GOLD);
    v.set(0, -3, 11, "#d99416");
    v.set(-2, 0, 12, "#1c1815");
    v.set(2, 0, 12, "#1c1815");
  },

  james(v) {
    // Ribbed cream-gold Camino scallop shell with crimson St. James cross detail
    const SHELL = tex("#f6e7c6", 0.06);
    const RIB = "#fff8e8";
    const GROOVE = "#d8b47c";

    // Hinge ear base at bottom
    v.box(-4, 1, 0, 4, 3, 2, GROOVE);
    v.box(-3, 0, 1, 3, 2, 2, SHELL);

    // Fan-shaped ribbed scallop shell in X-Z
    for (let dx = -8; dx <= 8; dx++) {
      for (let dz = 2; dz <= 15; dz++) {
        const ang = Math.atan2(dx, dz - 1);
        const rad = Math.hypot(dx, dz - 1);
        if (Math.abs(ang) <= 0.96 && rad <= 14.2 && rad >= 1.5) {
          const ridge = Math.cos(ang * 13);
          const thick = ridge > 0 ? 1 : 0;
          const col = ridge > 0.35 ? RIB : ridge < -0.35 ? GROOVE : SHELL;
          v.set(dx, 2, dz, col);
          v.set(dx, 1, dz, col);
          if (thick && rad < 13.5) v.set(dx, 0, dz, col);
        }
      }
    }
    // Subtle crimson pilgrim cross emblem at center
    v.line([0, -1, 5], [0, -1, 10], "#c8262f", 1);
    v.line([-2, -1, 8], [2, -1, 8], "#c8262f", 1);
  },

  thomas(v) {
    // Warm walnut & brass builder's L-square ruler with etched tick marks
    const WOOD = tex("#8b5a2f", 0.08);
    const BRASS = tex("#e6b940", 0.07);
    const MARK = "#3a2210";

    // Vertical arm (left side)
    v.box(-6, 0, 0, -2, 2, 16, WOOD);
    v.box(-6, 0, 0, -5, 2, 16, BRASS);
    // Horizontal bottom arm
    v.box(-6, 0, 0, 8, 2, 3, WOOD);
    v.box(-6, 0, 0, 8, 2, 0, BRASS);
    // Corner brass gusset with rivets
    v.box(-6, -1, 0, -1, 3, 4, BRASS);
    v.set(-4, -1, 2, "#fff1ad");
    // Etched dark measurement ticks
    for (let z = 6; z <= 14; z += 2) v.set(-3, 0, z, MARK);
    for (let x = 0; x <= 6; x += 2) v.set(x, 0, 2, MARK);
  },

  // ── Stage 2: Early Church ──
  augustine(v) {
    // Sculpted crimson heart crowned with layered golden flame
    const RED = tex("#d32737", 0.08);
    const HI = "#f45d6a";
    const DARK = "#961423";

    // 3D Heart (centered at z=5..13)
    for (let x = -7; x <= 7; x++) {
      for (let z = 0; z <= 10; z++) {
        const nx = x / 6.2;
        const nz = (z - 4.2) / 5.4;
        const f = (nx * nx + nz * nz - 1);
        if (f * f * f - nx * nx * nz * nz * nz <= 0.02) {
          const depth = Math.max(1, Math.round(2.4 - Math.hypot(nx, nz) * 1.4));
          for (let y = 2 - depth; y <= 2 + depth; y++) {
            const col = x < -1 && z > 5 && y <= 1 ? HI : y > 2 ? DARK : RED;
            v.set(x, y, z + 1, col);
          }
        }
      }
    }
    // Flame crown atop the heart
    v.ellipsoid(0, 2, 12, 2.5, 2.0, 2.6, "#ef6b1d");
    v.ellipsoid(0, 2, 13, 1.7, 1.5, 2.5, "#f8a824");
    v.cone(0, 2, 14, 18, 1.5, 0.2, "#ffe566");
    v.set(-1, 1, 16, "#ef6b1d");
    v.set(1, 2, 15, "#f8a824");
  },

  clement(v) {
    // Forged nautical anchor with warm gold trim & coiled hemp rope on seafoam base
    const IRON = tex("#3f546d", 0.08);
    const HI = "#6d88a8";
    const GOLD = "#e7b941";
    const ROPE = tex("#d9be8b", 0.08);

    // Wave base
    v.ovalDisc(0, 1, 0, 6, 3, tex("#3379b4", 0.09));
    v.box(-5, 0, 1, -3, 0, 1, "#d9f0ff");
    v.box(2, 0, 1, 5, 0, 1, "#d9f0ff");

    // Anchor shank
    v.box(-1, 1, 2, 1, 2, 15, IRON);
    v.box(0, 0, 3, 0, 0, 14, HI);
    // Top ring & crossbar stock
    v.frontDisc(0, 1, 16, 2.3, GOLD, 1.1);
    v.box(-5, 1, 13, 5, 2, 14, IRON);
    v.box(-6, 1, 13, -6, 2, 14, GOLD);
    v.box(6, 1, 13, 6, 2, 14, GOLD);

    // Anchor curved flukes at bottom
    for (let x = -6; x <= 6; x++) {
      const z = 2 + Math.round((x * x) / 6.5);
      v.box(x, 1, z, x, 2, z + 1, IRON);
      if (Math.abs(x) >= 5) {
        v.box(x, 0, z + 1, x, 2, z + 2, HI);
      }
    }
    // Rope wrap around shank
    v.box(-2, 0, 9, 2, 3, 10, ROPE);
    v.box(1, 0, 7, 3, 2, 8, ROPE);
  },

  ignatius(v) {
    // Sitting golden-maned lion with dark eyes, tuft tail & warm ochre stone plinth
    const GOLD = tex("#e8a838", 0.08);
    const MANE = tex("#a44c1d", 0.1);
    const CREAM = "#f6dfb2";

    // Sandstone pedestal
    v.box(-5, -1, 0, 5, 4, 1, tex("#cbb793", 0.07));
    // Body & hind haunches
    v.ellipsoid(0, 2, 4, 3.2, 3.2, 2.8, GOLD);
    // Front legs & paws
    v.box(-2, -1, 2, -1, 0, 5, GOLD);
    v.box(1, -1, 2, 2, 0, 5, GOLD);
    v.box(-2, -2, 2, -1, -1, 2, CREAM);
    v.box(1, -2, 2, 2, -1, 2, CREAM);
    // Curled tail
    v.line([2, 4, 3], [5, 4, 7], GOLD, 1);
    v.ball(5, 4, 8, 1.1, MANE);
    // Big fluffy mane & lion head
    v.ellipsoid(0, 1, 9, 4.2, 2.5, 4.2, MANE);
    v.ellipsoid(0, 0, 9, 2.6, 2.0, 2.6, GOLD);
    // Ears, muzzle, nose, eyes
    v.set(-3, 0, 12, GOLD);
    v.set(3, 0, 12, GOLD);
    v.box(-1, -2, 8, 1, -2, 9, CREAM);
    v.set(0, -3, 9, "#3a2016");
    v.set(-1, -2, 10, "#1d1410");
    v.set(1, -2, 10, "#1d1410");
  },

  perpetua(v) {
    // Golden-wood heavenly ladder rising out of soft white clouds
    const WOOD = tex("#dca23a", 0.08);
    const HI = "#f8d46e";
    const CLOUD = tex("#f6f8fd", 0.04);

    // Cloud tuft at bottom
    v.ellipsoid(-2, 2, 1, 3.5, 2.4, 2.0, CLOUD);
    v.ellipsoid(2, 1, 1, 3.5, 2.4, 1.8, "#e6eefb");
    v.ellipsoid(0, 1, 2, 3.0, 2.0, 1.8, CLOUD);

    // Tall angled golden ladder rails (x = ±3)
    for (let z = 2; z <= 18; z++) {
      const y = Math.round(z / 5);
      v.box(-3, y, z, -3, y + 1, z, z > 15 ? HI : WOOD);
      v.box(3, y, z, 3, y + 1, z, z > 15 ? HI : WOOD);
      if (z >= 4 && z <= 16 && z % 3 === 1) {
        v.box(-2, y, z, 2, y + 1, z, HI);
      }
    }
    // Starlight sparkle at the top
    v.set(0, 3, 19, "#ffe978");
    v.set(-1, 3, 18, "#fff7c8");
    v.set(1, 3, 18, "#fff7c8");
  },

  agnes(v) {
    // Irresistibly cute storybook baby lamb: cloud-soft fluffy wool, warm peach face, rosy cheeks & floppy ears
    const WOOL = tex("#fffcf4", 0.03);
    const WOOL_HI = "#ffffff";
    const WOOL_SHADE = "#efe4d0";
    const FACE = "#f7dcc2";
    const EAR = "#ecc8aa";
    const HOOF = "#6e5240";

    // Dainty cocoa hooves neatly tucked underneath
    for (const [lx, ly] of [[-2, 0], [2, 0], [-2, 4], [2, 4]]) {
      v.box(lx, ly, 0, lx, ly, 1, HOOF);
    }

    // Fluffy cloud-like scalloped wool body + cotton tail
    v.ellipsoid(0, 2, 4, 3.6, 3.8, 2.7, WOOL);
    v.ellipsoid(0, 0, 5, 3.1, 2.5, 2.2, WOOL_HI);
    v.ball(-3, 2, 4, 1.3, WOOL_SHADE);
    v.ball(3, 2, 4, 1.3, WOOL_SHADE);
    v.ball(0, 6, 4, 1.4, WOOL_HI);

    // Sweet rounded baby face (soft warm peach)
    v.ellipsoid(0, -3, 6, 2.3, 2.0, 2.1, FACE);
    // Fluffy wool bangs/topknot & cheek tufts
    v.ellipsoid(0, -2, 8, 2.6, 2.1, 1.5, WOOL_HI);
    v.ball(-1, -4, 8, 1.1, WOOL_HI);
    v.ball(1, -4, 8, 1.1, WOOL_HI);

    // Floppy outward-tilted ears with soft pink inner lining
    for (const sx of [-1, 1]) {
      v.box(sx * 3, -3, 6, sx * 4, -2, 7, EAR);
      v.set(sx * 4, -3, 6, "#f5b0bb");
      // Big glossy dark eyes + crisp white catchlight dot + rosy cheeks
      v.box(sx * 1, -5, 6, sx * 1, -5, 7, "#1b1614");
      v.set(sx * 1, -5, 7, "#ffffff");
      v.set(sx * 2, -5, 5, "#f39da8");
    }
    // Cute tiny pink button nose
    v.set(0, -5, 5, "#e67c8e");
  },

  helena(v) {
    // Imperial True Cross in warm cedar & gold trim on stepped royal stone base
    const WOOD = tex("#7f4925", 0.08);
    const GOLD = "#f0be3c";
    const STONE = tex("#d5ccb8", 0.06);

    v.box(-4, 0, 0, 4, 3, 1, STONE);
    v.box(-3, 0, 2, 3, 3, 2, tex("#e8e0ce", 0.05));
    // Vertical & horizontal beams with gold end caps
    v.box(-1, 1, 3, 1, 2, 18, WOOD);
    v.box(-5, 1, 12, 5, 2, 14, WOOD);
    // Golden center & trefoil ends
    v.box(-1, 0, 12, 1, 2, 14, GOLD);
    v.box(0, 0, 18, 0, 2, 19, GOLD);
    v.box(-6, 1, 12, -6, 2, 14, GOLD);
    v.box(6, 1, 12, 6, 2, 14, GOLD);
    // Subtle golden halo behind crossbeam
    v.frontDisc(0, 3, 13, 4.2, "#f8da72", 3.5);
  },

  // ── Stage 3: Eastern Church ──
  chrysostom(v) {
    // Plump gold-and-charcoal honeybee hovering with translucent wings
    const GOLD = tex("#f2b824", 0.07);
    const DARK = tex("#252129", 0.05);
    const WING = tex("#e5f4ff", 0.04);

    // Body striped along Y (facing -Y)
    v.ellipsoid(0, 2, 5, 3.2, 4.4, 3.0, GOLD);
    for (let y = -1; y <= 6; y++) {
      if (y === 0 || y === 3 || y === 6) {
        for (let x = -4; x <= 4; x++) {
          for (let z = 2; z <= 8; z++) {
            if (v.has(x, y, z)) v.set(x, y, z, DARK);
          }
        }
      }
    }
    // Cute head, eyes, antennae, stinger
    v.ellipsoid(0, -3, 5, 2.1, 1.6, 2.0, DARK);
    v.set(-1, -4, 6, "#ffffff");
    v.set(1, -4, 6, "#ffffff");
    v.line([-1, -3, 7], [-2, -5, 10], GOLD, 1);
    v.line([1, -3, 7], [2, -5, 10], GOLD, 1);
    v.set(0, 7, 5, "#423a46");

    // Sculpted swept translucent wings
    for (const s of [-1, 1]) {
      for (let i = 1; i <= 5; i++) {
        v.box(s * (2 + i), 1, 8 + Math.floor(i * 0.6), s * (2 + i), 4, 9 + Math.floor(i * 0.6), i % 2 ? WING : "#ffffff");
      }
    }
  },

  nicholas(v) {
    // Festive crimson gift parcel tied with golden ribbon + 3 stacked St. Nicholas gold coins
    const BOX = tex("#c82632", 0.08);
    const RIB = "#f4c842";
    const COIN = tex("#f0ba2e", 0.07);

    // Gift parcel
    v.box(-5, 0, 0, 3, 6, 7, BOX);
    v.box(-5, -1, 5, 3, 7, 7, tex("#dc3440", 0.07)); // lid lip
    // Gold ribbon bands & top bow
    v.box(-2, -1, 0, 0, 7, 8, RIB);
    v.box(-5, 2, 0, 3, 4, 8, RIB);
    v.box(-3, 2, 8, -2, 4, 9, "#ffe77a");
    v.box(0, 2, 8, 1, 4, 9, "#ffe77a");

    // 3 gold coins stacked beside the gift (St. Nicholas's secret bags/coins)
    v.cylinder(5, 1, 0, 1, 2.2, COIN);
    v.cylinder(5, 1, 2, 3, 2.2, "#ffe56d");
    v.cylinder(5, 4, 0, 1, 2.0, COIN);
  },

  vladimir(v) {
    // Byzantine princely gold crown with crimson velvet dome, gems & top cross
    const GOLD = tex("#ebc03d", 0.07);
    const VELVET = tex("#a81e2c", 0.08);
    const FUR = tex("#5c3a21", 0.1);

    // Velvet dome & ermine fur trim band
    v.cylinder(0, 0, 0, 2, 6.2, FUR);
    v.set(-4, -5, 1, "#f4efe4");
    v.set(0, -6, 1, "#f4efe4");
    v.set(4, -5, 1, "#f4efe4");
    v.ellipsoid(0, 0, 5, 5.2, 5.2, 4.2, VELVET);

    // Ornate golden crown rim & arches
    v.cylinder(0, 0, 2, 3, 6.0, GOLD, 4.8);
    for (let x = -5; x <= 5; x++) {
      const z = Math.round(9 - (x * x) / 6);
      v.set(x, 0, z, GOLD);
      v.set(0, x, z, GOLD);
    }
    // Jewels on front band
    v.set(0, -6, 3, "#2790e6");
    v.set(-3, -5, 3, "#36b868");
    v.set(3, -5, 3, "#e8344c");
    // Top gold orb & cross
    v.ball(0, 0, 10, 1.1, GOLD);
    v.line([0, 0, 11], [0, 0, 15], "#fff099", 1);
    v.line([-2, 0, 13], [2, 0, 13], "#fff099", 1);
  },

  olga(v) {
    // Snow-white dove in flight carrying a fresh green olive twig
    const BODY = tex("#f8f9fc", 0.04);
    const SHADE = "#dce6f5";
    const OLIVE = tex("#4ca346", 0.08);

    // Rounded body & swept tail
    v.ellipsoid(0, 1, 5, 2.6, 3.8, 2.4, BODY);
    v.box(-2, 5, 4, 2, 7, 5, SHADE);
    // Spread angled wings
    for (const s of [-1, 1]) {
      for (let i = 2; i <= 8; i++) {
        const z = 5 + Math.floor(i * 0.7);
        v.box(s * i, -1, z, s * i, 3, z + 1, i % 2 ? BODY : SHADE);
      }
    }
    // Head, beak, eyes, olive sprig
    v.ball(0, -3, 7, 1.8, BODY);
    v.set(-1, -4, 8, "#222026");
    v.set(1, -4, 8, "#222026");
    v.set(0, -5, 7, "#efaa2c");
    v.line([0, -5, 6], [3, -6, 4], "#6b4826", 1);
    v.set(2, -6, 5, OLIVE);
    v.set(3, -6, 4, OLIVE);
    v.set(4, -5, 5, OLIVE);
  },

  macrina(v) {
    // Open illuminated Gospel book with crimson/gold cover, script lines & bookmark ribbon
    const COVER = tex("#9c2330", 0.08);
    const GOLD = "#f0c23e";
    const PAGE = tex("#fbf5e4", 0.04);
    const TEXT = "#6c6154";

    // Angled open covers on bookstand ledge
    for (let x = 1; x <= 7; x++) {
      const zLift = Math.floor(x / 3);
      v.box(-x, 0, zLift, -x, 8, zLift, COVER);
      v.box(x, 0, zLift, x, 8, zLift, COVER);
      if (x < 7) {
        v.box(-x, 1, zLift + 1, -x, 7, zLift + 2, PAGE);
        v.box(x, 1, zLift + 1, x, 7, zLift + 2, PAGE);
      }
    }
    v.box(0, 0, 0, 0, 8, 1, GOLD); // golden spine
    // Illuminated gold initial + text lines
    v.box(-5, 5, 3, -4, 6, 3, "#d93640");
    v.box(-3, 5, 3, -2, 5, 3, TEXT);
    v.box(-5, 3, 3, -2, 3, 3, TEXT);
    v.box(2, 5, 3, 5, 5, 3, TEXT);
    v.box(2, 3, 3, 5, 3, 3, TEXT);
    // Gold bookmark ribbon hanging down front
    v.box(1, -1, 0, 1, 1, 2, GOLD);
  },

  paraskevi(v) {
    // Ornate brass oil lamp with loop handle, curved spout & bright flickering flame
    const BRASS = tex("#e0ac34", 0.08);
    const HI = "#ffea88";
    const DARK = "#9e7018";

    // Pedestal saucer & bulbous brass reservoir
    v.cylinder(0, 0, 0, 1, 3.6, DARK);
    v.cylinder(0, 0, 2, 2, 2.2, BRASS);
    v.ellipsoid(0, 0, 5, 4.0, 4.0, 2.5, BRASS);
    v.cylinder(0, 0, 7, 8, 2.0, HI, 1.0);
    // Curved spout pointing left (-X)
    v.box(-6, -1, 5, -3, 1, 6, BRASS);
    v.set(-6, 0, 7, "#3a2d22"); // wick
    // Flame above spout
    v.ball(-6, 0, 8, 1.3, "#f6781f");
    v.cone(-6, 0, 9, 11, 1.0, 0.2, "#ffdf4f");
    // Scroll handle on right (+X)
    v.line([4, 0, 6], [6, 0, 8], HI, 1);
    v.line([6, 0, 8], [4, 0, 4], BRASS, 1);
  },

  // ── Stage 4: Western Church ──
  francis() {
    // Standalone blue-and-russet songbird (no branch), styled to match Angelio critters (`bird-b` / `bird-c`)
    const boxes = [];
    for (const sx of [-1, 1]) {
      boxes.push([0.24, 0.75, 0.24, sx * 0.4, 0.1, 0, "#3b3530"]);
      boxes.push([0.55, 0.2, 0.68, sx * 0.4, 0, 0.15, "#e09a34"]);
    }
    boxes.push(
      [1.6, 1.25, 2.15, 0, 0.88, 0, "#3678c4"],
      [1.45, 0.95, 1.2, 0, 0.85, 0.65, "#e47838"],
      [1.2, 0.45, 1.1, 0, 0.65, -0.35, "#f4eee2"],
      [1.64, 0.62, 2.1, 0, 1.56, -0.05, "#2b62a8"],
      [1.22, 1.05, 1.18, 0, 1.92, 0.92, "#3678c4"],
      [0.65, 0.52, 0.68, 0, 2.86, 0.72, "#4f97eb"],
      [0.48, 0.36, 0.82, 0, 2.22, 1.76, "#f2b82a"],
      [0.92, 0.42, 1.45, 0, 1.55, -1.52, "#24528f"],
    );
    for (const sx of [-1, 1]) {
      boxes.push([0.34, 0.88, 1.8, sx * 0.92, 1.2, -0.1, "#24528f"]);
      boxes.push([0.36, 0.34, 0.16, sx * 0.52, 2.48, 1.12, "#ffffff"]);
      boxes.push([0.22, 0.24, 0.22, sx * 0.54, 2.5, 1.18, "#16171c"]);
    }
    return rasterBoxes(boxes, { scale: 4 });
  },

  benedict(v) {
    // Burnished bronze monastery bell hung from a carved oak yoke
    const BRONZE = tex("#c88a2e", 0.08);
    const HI = "#f5cf6e";
    const WOOD = tex("#6f4423", 0.09);

    // Flared bell skirt -> dome
    for (let z = 2; z <= 12; z++) {
      const t = (z - 2) / 10;
      const r = t < 0.2 ? 5.2 - t * 5 : 4.2 * (1 - 0.55 * ((t - 0.2) / 0.8));
      const inner = Math.max(0, r - 1.3);
      v.disc(0, 0, z, r, z === 3 || z === 10 ? HI : BRONZE, z <= 9 ? inner : 0);
    }
    // Iron clapper peeking underneath
    v.ball(0, 0, 1, 1.3, "#494d57");
    // Top oak yoke bar
    v.box(-5, -1, 13, 5, 1, 15, WOOD);
    v.box(-1, -1, 12, 1, 1, 13, BRONZE);
  },

  patrick(v) {
    // Crisp 3-heart-leaf emerald shamrock on arched stem
    const LEAF = tex("#2ba450", 0.09);
    const HI = "#64d87c";
    const DARK = "#1a7536";

    // Curved stem
    v.line([0, 1, 0], [0, 1, 8], DARK, 2);
    v.set(-1, 1, 0, DARK);
    // 3 sculpted leaves: top, left, right
    const centers = [
      [0, 13],
      [-5, 8],
      [5, 8],
    ];
    for (const [cx, cz] of centers) {
      v.box(cx - 2, 0, cz - 2, cx + 2, 2, cz + 2, LEAF);
      v.set(cx - 1, 0, cz + 2, HI);
      v.set(cx + 1, 0, cz + 2, HI);
      v.set(cx, 0, cz + 3, DARK); // heart notch dimple feel
      v.set(cx - 3, 1, cz, LEAF);
      v.set(cx + 3, 1, cz, LEAF);
    }
    // Center vein knot
    v.box(-1, 0, 8, 1, 2, 9, HI);
  },

  clare(v) {
    // Radiant gold sunburst monstrance with white Host center
    const GOLD = tex("#ecc03b", 0.08);
    const RAY = "#ffea82";
    const HOST = "#fbfaf4";

    // Stepped base & stem
    v.cylinder(0, 1, 0, 1, 3.8, GOLD);
    v.cylinder(0, 1, 2, 6, 1.1, GOLD);
    v.ball(0, 1, 4, 1.7, RAY); // knop

    // Sunburst rays around y = 1
    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const ray = Math.cos(ang * 12) > 0.25;
        if (d <= 7.5 && d >= 3.3 && (ray || d < 4.5)) {
          v.set(dx, 1, 12 + dz, d > 5.8 ? RAY : GOLD);
        }
      }
    }
    // Glass lunette & crisp white Host center
    v.frontDisc(0, 0, 12, 3.3, GOLD, 2.3);
    v.frontDisc(0, 0, 12, 2.2, HOST);
    // Top tiny cross
    v.line([0, 1, 19], [0, 1, 22], RAY, 1);
    v.line([-1, 1, 21], [1, 1, 21], RAY, 1);
  },

  joan(v) {
    // Steel-rimmed royal blue heater shield with golden cross & fleur border
    const STEEL = tex("#b4c4d6", 0.06);
    const BLUE = tex("#2554a2", 0.07);
    const GOLD = "#f2c641";

    for (let z = 1; z <= 15; z++) {
      const halfW = z <= 7 ? Math.max(1, Math.round((z / 7) * 6)) : 6;
      for (let x = -halfW; x <= halfW; x++) {
        const rim = z === 1 || z === 15 || Math.abs(x) === halfW;
        v.set(x, 1, z, rim ? STEEL : BLUE);
        v.set(x, 0, z, rim ? STEEL : BLUE);
      }
    }
    // Raised gold cross emblem
    v.box(-1, -1, 4, 1, -1, 13, GOLD);
    v.box(-4, -1, 9, 4, -1, 11, GOLD);
    v.set(0, -1, 10, "#fff4ad");
  },

  catherine(v) {
    // Sweeping arched calligraphy feather quill poised in a faceted dark-cobalt glass inkwell
    const GLASS = tex("#1c4496", 0.08);
    const GLASS_EDGE = "#10285c";
    const GLASS_HI = "#88c6ff";
    const PLUME = tex("#fbf4e4", 0.04);
    const PLUME_SHADE = "#d8c3a0";
    const SPINE = "#7d5324";
    const GOLD_NIB = "#f2be38";

    // Faceted cobalt inkwell (bottom-left at x=-4)
    v.cylinder(-4, 1, 0, 3, 3.0, GLASS);
    v.cylinder(-4, 1, 0, 0, 3.2, GLASS_EDGE);
    v.box(-6, -2, 1, -6, -1, 2, GLASS_HI);
    v.cylinder(-4, 1, 4, 5, 1.9, "#bcc6d4");
    v.disc(-4, 1, 5, 1.2, "#121726"); // dark ink well

    // Gold writing nib dipping into inkwell mouth
    v.line([-4, 1, 4], [-2, 1, 6], GOLD_NIB, 1);
    v.line([-2, 1, 6], [6, 1, 18], SPINE, 1);

    // Wide sweeping arched feather vane with crisp sepia rim & notches
    for (let i = 2; i <= 14; i++) {
      const t = (i - 2) / 12;
      const cx = -2 + Math.round(t * 8.5);
      const cz = 6 + i;
      const wLeft = i < 4 ? 1 : i < 11 ? 3 : i < 13 ? 2 : 1;
      const wRight = i < 4 ? 1 : i < 12 ? 2 : 1;
      for (let dx = -wLeft; dx <= wRight; dx++) {
        // Two crisp feather barb notches for instant silhouette recognition
        if ((i === 7 && dx <= -2) || (i === 11 && dx >= 2)) continue;
        const rim = dx === -wLeft || dx === wRight || i === 14;
        const col = rim ? PLUME_SHADE : dx === 0 ? SPINE : PLUME;
        v.set(cx + dx, 1, cz, col);
        if (Math.abs(dx) < wLeft && i < 13) v.set(cx + dx, 2, cz, PLUME);
      }
    }
    // Tiny warm parchment scroll edge behind inkwell
    v.box(0, 3, 0, 6, 4, 2, tex("#f5ebd2", 0.05));
    v.set(6, 3, 1, "#c8262f");
  },

  // ── Stage 5: Modern Saints ──
  "john-paul-ii"(v) {
    // Snow-capped alpine mountain peak with tiny pine trees & golden summit cross
    const ROCK = tex("#6c7688", 0.1);
    const SNOW = tex("#f7fafe", 0.04);
    const PINE = tex("#256f3f", 0.09);
    const GOLD = "#f5cb46";

    // Layered rocky cone
    for (let z = 0; z <= 14; z++) {
      const r = Math.max(0.8, 7.2 * (1 - z / 15));
      for (let x = -7; x <= 7; x++) {
        for (let y = -5; y <= 5; y++) {
          const d = Math.hypot(x * 0.92, y * 1.05);
          if (d <= r) {
            const ridgeSnow = z >= 10 || (z >= 8 && hash(x, y, z) > 0.38);
            v.set(x, y + 2, z, ridgeSnow ? SNOW : ROCK);
          }
        }
      }
    }
    // Foothill pines
    v.cone(-5, -1, 1, 5, 1.5, 0.2, PINE);
    v.cone(5, 0, 1, 4, 1.3, 0.2, PINE);
    // Tiny golden summit cross
    v.line([0, 2, 14], [0, 2, 18], GOLD, 1);
    v.line([-1, 2, 17], [1, 2, 17], GOLD, 1);
  },

  kolbe(v) {
    // Vintage rounded mahogany tabletop radio with woven cloth speaker & warm lit dial
    const WOOD = tex("#7f4222", 0.08);
    const TRIM = "#b46e3c";
    const GRILLE = tex("#e9d8b3", 0.06);

    // Rubber feet & rounded cathedral/tabletop cabinet
    v.box(-5, 0, 0, -4, 4, 0, "#241d19");
    v.box(4, 0, 0, 5, 4, 0, "#241d19");
    v.box(-6, 0, 1, 6, 5, 9, WOOD);
    v.box(-5, 0, 10, 5, 5, 10, TRIM);
    v.box(-3, 0, 11, 3, 5, 11, TRIM);

    // Woven speaker grille + brass horizontal bars
    v.box(-4, -1, 4, 4, -1, 9, GRILLE);
    v.box(-4, -1, 6, 4, -1, 6, "#8c693e");
    v.box(-4, -1, 8, 4, -1, 8, "#8c693e");

    // Warm lit amber tuning dial & brass control knobs
    v.box(-2, -1, 2, 2, -1, 3, "#ffcf52");
    v.set(0, -1, 2, "#b82328"); // needle
    v.set(-4, -1, 2, "#d8a83c");
    v.set(4, -1, 2, "#d8a83c");
    // Telescoping antenna
    v.line([4, 4, 10], [6, 4, 16], "#c6d2df", 1);
  },

  carlo(v) {
    // Sleek open voxel laptop with glowing blue sky & Eucharistic cross emblem on screen
    const ALUM = tex("#bcc7d4", 0.06);
    const KEY = "#2e3542";
    const SCREEN = tex("#257be6", 0.07);

    // Bottom keyboard deck
    v.box(-6, 0, 0, 6, 7, 1, ALUM);
    v.box(-5, 2, 2, 5, 6, 2, KEY);
    v.box(-2, 0, 2, 2, 1, 2, "#9aa7b8"); // trackpad
    // Angled open lid
    for (let dz = 0; dz <= 8; dz++) {
      const y = 7 + Math.floor(dz / 4);
      v.box(-6, y, 2 + dz, 6, y + 1, 2 + dz, ALUM);
      if (dz >= 1 && dz <= 7) {
        v.box(-5, y - 1, 2 + dz, 5, y - 1, 2 + dz, SCREEN);
      }
    }
    // Crisp white/gold cross icon on screen
    v.box(0, 7, 4, 0, 7, 8, "#ffe770");
    v.box(-2, 7, 6, 2, 7, 7, "#ffe770");
  },

  therese(v) {
    // Blooming layered crimson & blush-pink St. Thérèse rose on leafy stem
    const STEM = tex("#2c8442", 0.08);
    const PETAL = tex("#df2c48", 0.08);
    const PETAL_HI = "#ff8599";

    v.line([0, 1, 0], [0, 1, 9], STEM, 2);
    // Two jagged leaves
    v.box(-4, 0, 4, -1, 2, 5, STEM);
    v.box(1, 0, 6, 4, 2, 7, "#3ca454");

    // Multi-tier sculpted rose bloom
    v.ellipsoid(0, 1, 11, 4.2, 4.2, 2.4, PETAL);
    v.cylinder(0, 1, 12, 13, 3.2, "#f04862", 1.5);
    v.cylinder(0, 1, 14, 14, 2.0, PETAL_HI);
    v.set(0, 1, 15, "#fff0b2"); // inner glow
  },

  "teresa-calcutta"(v) {
    // White ceramic sari-blue-striped bowl brimming with warm rice/soup & wooden spoon
    const BOWL = tex("#f5f5f2", 0.04);
    const STRIPE = "#2a62b4";
    const SOUP = tex("#f2cf7e", 0.07);

    // Hollow-style bowl
    for (let z = 0; z <= 6; z++) {
      const r = 3.2 + z * 0.55;
      v.disc(0, 0, z, r, z === 5 ? STRIPE : BOWL, z >= 2 ? r - 1.3 : 0);
    }
    // Warm golden soup & herbs inside
    v.disc(0, 0, 5, 5.2, SOUP);
    v.set(-1, -1, 6, "#49a844");
    v.set(2, 1, 6, "#df582c");
    // Wooden spoon resting in bowl + gentle steam wisps
    v.line([1, 0, 5], [5, 2, 10], tex("#8e5a30", 0.08), 1);
    v.set(-2, 0, 9, "#ffffff");
    v.set(-1, -1, 11, "#e8f2fc");
    v.set(1, 1, 10, "#ffffff");
  },

  bakhita(v) {
    // Heavy forged-iron shackle chain links snapped clean open with golden spark of freedom
    const IRON = tex("#56616e", 0.09);
    const HI = "#8f9dad";
    const SPARK = "#ffdf52";

    // Left heavy link angled down-left
    v.box(-7, 0, 0, -2, 2, 5, IRON);
    v.box(-5, 0, 2, -4, 2, 3, null); // open interior look
    v.box(-6, 0, 1, -3, 2, 4, IRON);
    v.del(-5, 0, 2); v.del(-5, 1, 2); v.del(-5, 2, 2);
    v.del(-4, 0, 2); v.del(-4, 1, 2); v.del(-4, 2, 2);
    v.set(-7, 0, 5, HI);

    // Broken center link halves springing apart
    v.box(-2, 0, 5, -1, 2, 9, HI);
    v.box(1, 0, 8, 2, 2, 12, HI);

    // Right heavy link angled up-right
    v.box(2, 0, 11, 7, 2, 16, IRON);
    v.del(4, 0, 13); v.del(4, 1, 13); v.del(4, 2, 13);
    v.del(5, 0, 14); v.del(5, 1, 14); v.del(5, 2, 14);
    v.set(7, 0, 16, HI);

    // Golden freedom spark right at the snapped gap
    v.set(0, 0, 8, SPARK);
    v.set(0, 1, 10, "#fff4aa");
    v.set(-1, 0, 10, SPARK);
    v.set(1, 0, 7, SPARK);
  },

  // ── Stage 6: Patron Saints ──
  george(v) {
    // Fierce sinuous winged serpent ("flying snake") dragon — sleek S-coil, wide wyvern wings & horned fangs
    const SCALE = tex("#166b38", 0.08);
    const DARK = "#0d3d20";
    const BELLY = "#e6a828";
    const SPINE = "#e8d684";
    const BONE = "#10301c";
    const MEMB = tex("#b82c1c", 0.08);

    // Sinuous S-curved serpentine spine from barbed tail up to cobra-arched neck
    const pts = [
      [0, 10, 1],
      [-3, 8, 2],
      [-4, 5, 3],
      [-2, 2, 4],
      [1, 0, 6],
      [2, -1, 9],
      [0, -2, 12],
      [0, -4, 14],
    ];
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      for (let i = 0; i <= 8; i++) {
        const u = i / 8;
        const t = (s + u) / (pts.length - 1);
        const px = Math.round(a[0] + (b[0] - a[0]) * u);
        const py = Math.round(a[1] + (b[1] - a[1]) * u);
        const pz = Math.round(a[2] + (b[2] - a[2]) * u);
        const rad = t < 0.18 ? 0.9 : t < 0.7 ? 1.7 : 1.3;
        v.ball(px, py, pz, rad, t < 0.2 ? DARK : SCALE);
        if (t > 0.22 && t < 0.88) {
          v.set(px, py - Math.round(rad), pz, BELLY);
        }
        if ((i + s) % 2 === 0 && t > 0.08 && t < 0.92) {
          v.set(px, py + 1, pz + Math.ceil(rad), SPINE);
        }
      }
    }
    // Forked barbed dragon tail tip
    v.line([0, 10, 1], [2, 12, 3], DARK, 1);
    v.set(3, 12, 4, SPINE);
    v.set(1, 12, 2, MEMB);

    // Wide sweeping jagged wyvern wings (dark bone arms + crimson webbed membranes)
    for (const sx of [-1, 1]) {
      v.line([sx * 1, 0, 7], [sx * 7, 2, 15], BONE, 1);
      v.line([sx * 7, 2, 15], [sx * 10, 4, 11], BONE, 1);
      v.line([sx * 1, 0, 7], [sx * 6, 3, 10], BONE, 1);
      for (let i = 2; i <= 9; i++) {
        const zTop = i <= 7 ? 7 + Math.round((i - 1) * 1.3) : 15 - Math.round((i - 7) * 1.4);
        const zBot = 6 + Math.round((i - 2) * 0.4) + (i % 3 === 0 ? -1 : 0);
        const yWing = 1 + Math.floor((i - 1) / 2);
        for (let z = zBot; z <= zTop; z++) {
          v.set(sx * i, yWing, z, z === zTop ? BONE : MEMB);
        }
      }
    }

    // Fierce narrow angular serpent-dragon head, swept bone horns, open fanged jaw & slit yellow eyes
    v.box(-1, -8, 14, 1, -4, 15, SCALE);
    v.box(-1, -9, 14, 1, -8, 15, DARK);
    v.box(-1, -8, 12, 1, -5, 13, DARK); // lower jaw
    // Sharp white fangs & bright slit yellow eyes
    v.set(-1, -8, 13, "#f7f5ed");
    v.set(1, -8, 13, "#f7f5ed");
    v.set(-2, -6, 15, "#ffea38");
    v.set(2, -6, 15, "#ffea38");
    // Swept-back fierce bone horns
    v.line([-1, -4, 16], [-3, 0, 19], "#ead89e", 1);
    v.line([1, -4, 16], [3, 0, 19], "#ead89e", 1);

    // Tapered jet of dragon fire (-Y)
    v.line([0, -9, 13], [0, -13, 14], "#ff6e1c", 1);
    v.set(0, -10, 14, "#ffea58");
    v.set(-1, -12, 14, "#e63618");
    v.set(0, -14, 15, "#ff3a14");
  },

  lawrence(v) {
    // Dark cast-iron barred gridiron griddle with wooden handle & glowing hearth embers
    const IRON = tex("#393e47", 0.08);
    const EMBER = tex("#e84e1b", 0.14);
    const WOOD = tex("#7f4c24", 0.08);

    // Warm hearth coals beneath
    v.ovalDisc(0, 1, 0, 4.5, 3.5, EMBER);
    v.set(-1, 0, 1, "#ffbc36");
    v.set(2, 2, 1, "#ffbc36");

    // 4 short iron legs + rimmed griddle frame
    for (const [lx, ly] of [[-4, -3], [4, -3], [-4, 4], [4, 4]]) {
      v.box(lx, ly, 0, lx, ly, 3, IRON);
    }
    v.box(-5, -4, 3, 5, 5, 4, IRON);
    // Clear open spaces between grill bars
    for (let x = -4; x <= 4; x++) {
      if (x % 2 === 1 || x % 2 === -1) {
        for (let y = -3; y <= 4; y++) {
          v.del(x, y, 3);
          v.del(x, y, 4);
        }
      }
    }
    // Long handle toward front-right
    v.line([0, -4, 4], [0, -8, 5], IRON, 1);
    v.line([0, -8, 5], [0, -11, 6], WOOD, 2);
  },

  anthony(v) {
    // Brass magnifying glass with glossy sky-blue lens & warm walnut handle
    const BRASS = tex("#e8b83a", 0.07);
    const LENS = tex("#9edaff", 0.05);
    const WOOD = tex("#744422", 0.09);

    // Angled handle at bottom-right
    v.line([7, 1, 0], [3, 1, 4], WOOD, 2);
    v.set(3, 1, 4, BRASS);
    // Magnifier ring & glowing cyan lens centered at (0,1,10)
    v.frontDisc(0, 1, 10, 5.4, BRASS, 4.1);
    v.frontDisc(0, 1, 10, 4.0, LENS);
    // Crisp specular glare streak across lens
    v.set(-2, 0, 12, "#ffffff");
    v.set(-1, 0, 13, "#ffffff");
    v.set(0, 0, 13, "#e8f8ff");
  },

  cecilia(v) {
    // Carved golden-wood Celtic harp with silver strings & floating musical note
    const WOOD = tex("#d49635", 0.08);
    const HI = "#f6ce62";
    const STR = "#f2f4f8";

    // Carved foot & front pillar
    v.box(-4, 0, 0, 5, 2, 1, WOOD);
    v.box(-4, 0, 1, -3, 2, 13, WOOD);
    // Soundbox angled back-left
    v.line([4, 0, 1], [-3, 0, 10], WOOD, 2);
    v.line([4, 1, 1], [-3, 1, 10], WOOD, 2);
    // Graceful top neck arch
    v.line([-4, 0, 13], [4, 0, 11], HI, 2);
    // Fine vertical strings
    for (const sx of [-1, 1, 3]) {
      for (let z = 3 + sx; z <= 11; z++) {
        v.set(sx, 1, z, STR);
      }
    }
    // Floating eighth note beside harp
    v.ball(6, 0, 12, 1.0, "#3b4c8e");
    v.line([7, 0, 12], [7, 0, 16], "#3b4c8e", 1);
    v.set(8, 0, 15, "#5a72c4");
  },

  lucy(v) {
    // Festive St. Lucy evergreen wreath crown with red ribbons & 4 lit white candles
    const PINE = tex("#257e3f", 0.09);
    const CANDLE = tex("#fbfaf4", 0.04);
    const FLAME = "#ffa424";

    // Wreath ring lying horizontally
    v.cylinder(0, 0, 0, 2, 5.5, PINE, 2.8);
    // Crimson berries & bow accent
    v.set(-3, -4, 2, "#d82636");
    v.set(3, -4, 2, "#d82636");
    v.set(0, -5, 1, "#d82636");

    // 4 tall white candles at cardinal points with glowing flames
    for (const [cx, cy] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) {
      v.box(cx, cy, 3, cx, cy, 8, CANDLE);
      v.set(cx, cy, 9, FLAME);
      v.set(cx, cy, 10, "#ffea68");
    }
  },

  kateri(v) {
    // Delicate white-and-blush wild lily with golden stamens & leafy forest stems
    const LEAF = tex("#2f8e48", 0.08);
    const PETAL = tex("#fbf8fa", 0.04);
    const BLUSH = "#f7bcd0";
    const STAM = "#f2ba2c";

    v.line([0, 1, 0], [0, 1, 8], LEAF, 2);
    v.line([-4, 0, 3], [0, 1, 1], LEAF, 1);
    v.line([4, 0, 4], [0, 1, 2], LEAF, 1);

    // 6-pointed blooming lily petals
    for (let a = 0; a < 6; a++) {
      const ang = (a * Math.PI) / 3;
      const px = Math.round(Math.cos(ang) * 4);
      const py = Math.round(Math.sin(ang) * 4) + 1;
      v.line([0, 1, 9], [px, py, 12], a % 2 ? PETAL : BLUSH, 2);
    }
    // Golden pollen anthers
    v.ball(0, 1, 11, 1.3, STAM);
    v.set(-1, 0, 12, "#ffe66e");
    v.set(1, 2, 12, "#ffe66e");
  },
};

export const SIGN_CATALOG = [
  // Stage 1: Apostles
  { id: "peter", stage: "apostles", saint: "St. Peter", symbol: "🗝️", label: "Keys", clue: "Keys of the Kingdom", cardBg: "#e8eefc", defaultDivisor: 4.5, note: "Crossed gold & silver ornate keys" },
  { id: "paul", stage: "apostles", saint: "St. Paul", symbol: "⚔️", label: "Sword", clue: "Sword of the Spirit", cardBg: "#fbe7e5", defaultDivisor: 4.5, note: "Steel sword with gold crossguard & scroll" },
  { id: "andrew", stage: "apostles", saint: "St. Andrew", symbol: "✖️", label: "X-Cross", clue: "Saltire Cross", cardBg: "#e4f2f4", defaultDivisor: 4.5, note: "Timber diagonal X-cross with rope lashing" },
  { id: "john", stage: "apostles", saint: "St. John", symbol: "🦅", label: "Eagle", clue: "Gospel Eagle", cardBg: "#eef7e6", defaultDivisor: 4.5, note: "Perched eagle with spread wings on scroll" },
  { id: "james", stage: "apostles", saint: "St. James", symbol: "🐚", label: "Shell", clue: "Pilgrim Shell", cardBg: "#fcf1df", defaultDivisor: 4.5, note: "Ribbed Camino scallop shell with crimson cross" },
  { id: "thomas", stage: "apostles", saint: "St. Thomas", symbol: "📐", label: "Square", clue: "Builder's Square", cardBg: "#f2eafb", defaultDivisor: 4.5, note: "Walnut & brass carpenter's L-square" },

  // Stage 2: Early Church
  { id: "augustine", stage: "early", saint: "St. Augustine", symbol: "❤️‍🔥", label: "Flame Heart", clue: "Restless Heart", cardBg: "#fde9e3", defaultDivisor: 4.5, note: "Sculpted crimson heart crowned in flame" },
  { id: "clement", stage: "early", saint: "St. Clement", symbol: "⚓", label: "Anchor", clue: "Hope Anchor", cardBg: "#e3effa", defaultDivisor: 4.5, note: "Forged iron anchor with gold ring & rope" },
  { id: "ignatius", stage: "early", saint: "St. Ignatius", symbol: "🦁", label: "Lion", clue: "Brave Lion", cardBg: "#fdf3dc", defaultDivisor: 4.5, note: "Golden-maned lion on sandstone plinth" },
  { id: "perpetua", stage: "early", saint: "St. Perpetua", symbol: "🪜", label: "Ladder", clue: "Heavenly Ladder", cardBg: "#f9ebff", defaultDivisor: 4.5, note: "Golden ladder rising out of clouds" },
  { id: "agnes", stage: "early", saint: "St. Agnes", symbol: "🐑", label: "Lamb", clue: "Little Lamb", cardBg: "#eaf7ee", defaultDivisor: 4.5, camYaw: 0.96, note: "Cute storybook baby lamb with rosy cheeks & fluffy wool" },
  { id: "helena", stage: "early", saint: "St. Helena", symbol: "✝️", label: "Cross", clue: "The True Cross", cardBg: "#f4eefc", defaultDivisor: 4.5, note: "Cedar True Cross with golden halo trim" },

  // Stage 3: Eastern Church
  { id: "chrysostom", stage: "eastern", saint: "St. John Chrysostom", symbol: "🐝", label: "Bee", clue: "Golden Mouth", cardBg: "#fff5dc", defaultDivisor: 4.5, note: "Gold-and-black striped honeybee" },
  { id: "nicholas", stage: "eastern", saint: "St. Nicholas", symbol: "🎁", label: "Gifts", clue: "Secret Gifts", cardBg: "#fce6e6", defaultDivisor: 4.5, note: "Crimson gift box & stacked gold coins" },
  { id: "vladimir", stage: "eastern", saint: "St. Vladimir", symbol: "👑", label: "Crown", clue: "Prince of Kyiv", cardBg: "#e6eefb", defaultDivisor: 4.5, note: "Byzantine princely crown with fur & gems" },
  { id: "olga", stage: "eastern", saint: "St. Olga", symbol: "🕊️", label: "Dove", clue: "Dawn of Faith", cardBg: "#edf6ff", defaultDivisor: 4.5, note: "White dove carrying an olive twig" },
  { id: "macrina", stage: "eastern", saint: "St. Macrina", symbol: "📖", label: "Scripture", clue: "Great Teacher", cardBg: "#f2f0fa", defaultDivisor: 4.5, note: "Open illuminated Gospel book & ribbon" },
  { id: "paraskevi", stage: "eastern", saint: "St. Paraskevi", symbol: "🪔", label: "Lamp", clue: "Light of Faith", cardBg: "#fff1e4", defaultDivisor: 4.5, note: "Ornate brass oil lamp with bright flame" },

  // Stage 4: Western Church
  { id: "francis", stage: "western", saint: "St. Francis", symbol: "🐦", label: "Songbird", clue: "Friend of Birds", cardBg: "#f3ede2", defaultDivisor: 4.5, note: "Standalone blue-and-russet songbird (no branch)" },
  { id: "benedict", stage: "western", saint: "St. Benedict", symbol: "🔔", label: "Bell", clue: "Prayer and Work", cardBg: "#e9ecf2", defaultDivisor: 4.5, note: "Burnished bronze abbey bell on oak yoke" },
  { id: "patrick", stage: "western", saint: "St. Patrick", symbol: "☘️", label: "Shamrock", clue: "Three-Leaf Clover", cardBg: "#e5f6ea", defaultDivisor: 4.5, note: "Three-leaf emerald shamrock" },
  { id: "clare", stage: "western", saint: "St. Clare", symbol: "☀️", label: "Monstrance", clue: "Light in the Convent", cardBg: "#fff8df", defaultDivisor: 4.5, note: "Gold sunburst monstrance with white Host" },
  { id: "joan", stage: "western", saint: "St. Joan of Arc", symbol: "🛡️", label: "Shield", clue: "Brave Banner", cardBg: "#e8eefc", defaultDivisor: 4.5, note: "Steel-rimmed blue heater shield with gold cross" },
  { id: "catherine", stage: "western", saint: "St. Catherine", symbol: "🪶", label: "Quill", clue: "Brave Letters", cardBg: "#f5f4f0", defaultDivisor: 4.5, note: "Feather quill in cobalt-glass inkwell" },

  // Stage 5: Modern Saints
  { id: "john-paul-ii", stage: "modern", saint: "St. John Paul II", symbol: "🏔️", label: "Mountain", clue: "Mountain Hiker", cardBg: "#e7f1fb", defaultDivisor: 4.5, note: "Snow-capped peak with pines & summit cross" },
  { id: "kolbe", stage: "modern", saint: "St. Maximilian Kolbe", symbol: "📻", label: "Radio", clue: "City of Radio", cardBg: "#eceef2", defaultDivisor: 4.5, note: "Vintage mahogany tabletop radio & lit dial" },
  { id: "carlo", stage: "modern", saint: "St. Carlo Acutis", symbol: "💻", label: "Computer", clue: "Website Maker", cardBg: "#fde6e6", defaultDivisor: 4.5, note: "Open laptop displaying blue sky & cross" },
  { id: "therese", stage: "modern", saint: "St. Thérèse", symbol: "🌹", label: "Roses", clue: "Little Way of Roses", cardBg: "#fde9ef", defaultDivisor: 4.5, note: "Layered crimson & blush blooming rose" },
  { id: "teresa-calcutta", stage: "modern", saint: "St. Teresa of Calcutta", symbol: "🥣", label: "Meal", clue: "Caring Hands", cardBg: "#e6f2fc", defaultDivisor: 4.5, note: "Blue-striped bowl of warm soup & wooden spoon" },
  { id: "bakhita", stage: "modern", saint: "St. Josephine Bakhita", symbol: "⛓️", label: "Broken Chains", clue: "Free at Last", cardBg: "#f2effb", defaultDivisor: 4.5, note: "Snapped iron shackle chain & golden spark" },

  // Stage 6: Patron Saints
  { id: "george", stage: "patrons", saint: "St. George", symbol: "🐉", label: "Dragon", clue: "Brave Knight", cardBg: "#e7f5eb", defaultDivisor: 4.5, camYaw: 1.05, note: "Fierce flying-snake emerald wyvern dragon with wings & fire" },
  { id: "lawrence", stage: "patrons", saint: "St. Lawrence", symbol: "🍳", label: "Griddle", clue: "Patron of Cooks", cardBg: "#fff1de", defaultDivisor: 4.5, note: "Cast-iron gridiron over warm glowing coals" },
  { id: "anthony", stage: "patrons", saint: "St. Anthony", symbol: "🔍", label: "Lost & Found", clue: "Helps Us Find", cardBg: "#f4ece2", defaultDivisor: 4.5, note: "Brass magnifying glass with sky-blue lens" },
  { id: "cecilia", stage: "patrons", saint: "St. Cecilia", symbol: "🎵", label: "Music", clue: "Patron of Music", cardBg: "#fbeaf6", defaultDivisor: 4.5, note: "Golden Celtic harp with strings & music note" },
  { id: "lucy", stage: "patrons", saint: "St. Lucy", symbol: "🕯️", label: "Candle Crown", clue: "Shining Light", cardBg: "#fff7dc", defaultDivisor: 4.5, note: "Evergreen wreath crown with 4 lit candles" },
  { id: "kateri", stage: "patrons", saint: "St. Kateri", symbol: "🌸", label: "Wild Lily", clue: "Lily of the Mohawks", cardBg: "#e9f6ef", defaultDivisor: 4.5, note: "White-and-blush wild lily with gold stamens" },
];

export const SIGN_BY_ID = Object.fromEntries(SIGN_CATALOG.map((item) => [item.id, item]));

const cache = new Map();

export function buildSign(id) {
  if (cache.has(id)) return cache.get(id);
  const fn = BUILDERS[id];
  if (!fn) throw new Error(`Unknown sign voxel id: ${id}`);
  const grid = new VoxelGrid();
  const res = fn(grid);
  const model = res?.voxels ? res : grid.toModel();
  cache.set(id, model);
  return model;
}

/** Map MagicaVoxel [x, y, z, hex] into Three.js [x, y_up, z_front, hex] centered on X/Z, grounded on y = 0. */
export function signToScene(model) {
  const { size, voxels } = model;
  return voxels.map(([x, y, z, c]) => [
    x - size[0] / 2 + 0.5,
    z + 0.5,
    -(y - size[1] / 2 + 0.5),
    c,
  ]);
}

export function signStats(model) {
  const colors = new Set(model.voxels.map((v) => v[3].toLowerCase())).size;
  return { size: model.size, count: model.voxels.length, colors };
}
