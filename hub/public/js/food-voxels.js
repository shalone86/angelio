// Copy of apps/kitchen/public/js/food-voxels.js — verified by apps/kitchen/test/copies.test.js.
// High-resolution procedural food voxel catalog for Saint's Kitchen.
// Integer MagicaVoxel coordinates: x = left->right, y = front(0)->back, z = up(0 on table).
// Pure ES module (no DOM) so Node tests, the Food Voxel Workshop, and the future game share one source.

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
  const step = Math.round((hash(x, y, z) - 0.5) * 4) / 2; // -1, -0.5, 0, 0.5, 1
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

  hollowBowl(cx, cy, z0, h, rBot, rTop, wall, outerCol, innerCol, rimCol) {
    for (let dz = 0; dz < h; dz++) {
      const t = h <= 1 ? 1 : dz / (h - 1);
      const ease = 0.3 * t + 0.7 * Math.sin(t * Math.PI * 0.5);
      const rOut = rBot + (rTop - rBot) * ease;
      const rIn = Math.max(0.5, rOut - wall);
      if (dz === 0) {
        this.disc(cx, cy, z0, Math.max(1.5, rOut - 0.6), outerCol);
      } else if (dz === 1) {
        this.disc(cx, cy, z0 + 1, rOut, outerCol);
        if (innerCol) this.disc(cx, cy, z0 + 1, rIn, innerCol);
      } else if (dz === h - 1) {
        this.disc(cx, cy, z0 + dz, rOut, rimCol ?? outerCol, rIn);
      } else {
        this.disc(cx, cy, z0 + dz, rOut, outerCol, rIn);
      }
    }
  }

  plate(cx, cy, z0, rx, ry, baseCol, rimCol) {
    this.ovalDisc(cx, cy, z0, Math.max(2, rx - 1.4), Math.max(2, ry - 1.4), shade(baseCol, 0.92));
    this.ovalDisc(cx, cy, z0 + 1, rx, ry, baseCol);
    this.ovalDisc(cx, cy, z0 + 2, rx, ry, rimCol ?? baseCol, 0.78);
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

// Helper to draw a slice of lime (round wheel or half-moon wedge) tilted or flat
function addLimeWheel(v, cx, cy, z, r, flat = true) {
  if (flat) {
    v.disc(cx, cy, z, r, "#47a81e");
    v.disc(cx, cy, z, Math.max(1, r - 0.8), "#f4fce8");
    v.disc(cx, cy, z, Math.max(0.5, r - 1.5), "#93ef3a");
    // pith spokes
    for (let d = -Math.floor(r - 1); d <= Math.floor(r - 1); d++) {
      if (Math.abs(d) > 0) {
        v.set(cx + d, cy, z, "#eef7dc");
        v.set(cx, cy + d, z, "#eef7dc");
      }
    }
    v.set(cx, cy, z, "#f4fce8");
  }
}

function addLimeWedgeUpright(v, cx, cy, cz, r, alongX = true) {
  const R = Math.ceil(r);
  for (let a = -R; a <= R; a++) {
    for (let dz = 0; dz <= R; dz++) {
      const d = Math.hypot(a, dz);
      if (d <= r + 0.2) {
        let col = "#95f03e";
        if (d > r - 0.9) col = "#49aa22";
        else if (d > r - 1.7 || dz === 0 || a === 0) col = "#f2fbe4";
        if (alongX) {
          v.set(cx + a, cy, cz + dz, col);
          v.set(cx + a, cy + 1, cz + dz, d > r - 0.9 ? "#3e941c" : col);
        } else {
          v.set(cx, cy + a, cz + dz, col);
          v.set(cx + 1, cy + a, cz + dz, d > r - 0.9 ? "#3e941c" : col);
        }
      }
    }
  }
}

function addHerbLeaf(v, cx, cy, cz, dx, dy, dz, len, col1, col2) {
  for (let i = 0; i <= len; i++) {
    const t = i / len;
    const x = Math.round(cx + dx * i);
    const y = Math.round(cy + dy * i);
    const z = Math.round(cz + dz * i);
    const w = t > 0.25 && t < 0.8 ? 1 : 0;
    v.set(x, y, z, i % 2 === 0 ? col1 : col2);
    if (w) {
      v.set(x + (Math.abs(dy) >= Math.abs(dx) ? 1 : 0), y + (Math.abs(dx) > Math.abs(dy) ? 1 : 0), z, col2);
    }
  }
}

// ────────────────────────── 27 FOOD SCULPTURES ──────────────────────────

const BUILDERS = {
  // ── 1–8: INGREDIENTS ──

  butter(v) {
    // White ceramic butter dish with cobalt rim stripe
    v.box(1, 2, 0, 15, 11, 0, "#d8dee9");
    v.box(0, 1, 1, 16, 12, 1, "#f8fafc");
    // Cobalt border rim
    v.box(0, 1, 2, 16, 1, 2, "#2f5aa8");
    v.box(0, 12, 2, 16, 12, 2, "#2f5aa8");
    v.box(0, 1, 2, 0, 12, 2, "#2f5aa8");
    v.box(16, 1, 2, 16, 12, 2, "#2f5aa8");

    // Rich yellow rectangular butter stick
    const bTop = tex("#fef08a", 0.04);
    const bSide = tex("#facc15", 0.05);
    const bShade = tex("#eab308", 0.04);
    v.box(3, 4, 2, 13, 9, 5, bSide);
    v.box(3, 4, 6, 13, 9, 6, bTop);
    v.box(3, 4, 2, 13, 4, 5, bShade); // front shadow face
    // Glossy edge highlight
    v.box(4, 8, 6, 12, 9, 6, "#fef9c3");

    // Two neatly sliced butter pats fanned slightly in front (toward y = 1..3)
    v.box(3, 2, 2, 5, 3, 4, "#fde047");
    v.box(3, 2, 5, 5, 3, 5, "#fef9c3");
    v.box(7, 1, 2, 9, 2, 4, "#facc15");
    v.box(7, 1, 5, 9, 2, 5, "#fef08a");
  },

  lime(v) {
    // Whole plump tapered green lime (back-left)
    const cx = 6,
      cy = 7,
      cz = 4;
    const limeTex = tex("#63cc2d", 0.06);
    for (let x = -4; x <= 4; x++) {
      for (let y = -4; y <= 4; y++) {
        for (let z = -4; z <= 4; z++) {
          const d = (x / 4.2) ** 2 + (y / 3.6) ** 2 + (z / 3.6) ** 2;
          if (d <= 1.02) {
            let col = limeTex(x, y, z);
            if (z >= 2 && x <= 1 && y <= 1) col = "#8ce84a";
            else if (z <= -2) col = "#49a61e";
            v.set(cx + x, cy + y, cz + z, col);
          }
        }
      }
    }
    // Nipple tips on whole lime ends
    v.box(1, 7, 4, 1, 7, 4, "#4e9f24");
    v.box(11, 7, 4, 11, 7, 4, "#4e9f24");
    // Stem + two crisp angled leaves on top
    v.line([6, 7, 8], [6, 7, 10], "#5c3d22");
    v.box(7, 7, 9, 9, 8, 9, "#22944d");
    v.set(10, 8, 10, "#34b864");
    v.box(3, 6, 9, 5, 7, 9, "#2ba65a");
    v.set(2, 6, 10, "#42cc76");

    // Front-facing sliced lime half paired in front-right
    const hx = 12,
      hy = 3,
      hz = 3;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= 3.3) {
          // Back dome of the half
          v.set(hx + dx, hy + 2, hz + dz, "#4ca821");
          if (d <= 2.4) v.set(hx + dx, hy + 3, hz + dz, "#42961b");
          // Front cut face showing rind, white pith, radial bright segments
          let face = "#9cf241";
          if (d > 2.6) face = "#4eb523";
          else if (d > 1.9 || dx === 0 || dz === 0) face = "#f5fce6";
          else if ((dx > 0 && dz > 0) || (dx < 0 && dz < 0)) face = "#8be635";
          v.set(hx + dx, hy + 1, hz + dz, face);
        }
      }
    }
  },

  honey(v) {
    const cx = 7,
      cy = 7;
    // Rounded amber-gold honey jar
    for (let z = 0; z <= 10; z++) {
      let r = 4.3;
      if (z === 0) r = 3.6;
      else if (z === 1 || z === 9) r = 4.1;
      else if (z === 10) r = 3.1;
      const bodyCol = z < 3 ? tex("#d97706", 0.05) : z < 7 ? tex("#f59e0b", 0.05) : tex("#fbbf24", 0.05);
      v.disc(cx, cy, z, r, bodyCol);
    }
    // Crisp specular highlight strip on front-left of glass jar
    for (let z = 2; z <= 8; z++) {
      v.set(4, 4, z, "#fef3c7");
      if (z >= 3 && z <= 7) v.set(5, 3, z, "#fde68a");
    }
    // Cream front label with golden honeycomb mark (facing y = 2..3)
    v.box(5, 3, 3, 9, 3, 7, "#fffaf0");
    v.set(7, 3, 5, "#f59e0b");
    v.set(6, 3, 4, "#fbbf24");
    v.set(8, 3, 4, "#fbbf24");
    v.set(6, 3, 6, "#fbbf24");
    v.set(8, 3, 6, "#fbbf24");

    // Red-and-cream tied cloth lid + brown twine ring
    v.disc(cx, cy, 11, 3.8, "#c8262f");
    v.disc(cx, cy, 12, 3.3, (x, y) => ((x + y) % 2 === 0 ? "#dc2626" : "#fff7ed"));
    v.disc(cx, cy, 13, 2.7, (x, y) => ((x + y) % 2 === 0 ? "#ef4444" : "#fffaf0"));
    v.disc(cx, cy, 10, 3.5, "#854d0e", 2.9); // twine collar

    // Wooden ribbed honey dipper angled at the right side with golden drip
    v.line([13, 6, 0], [11, 7, 11], "#b07d4f");
    v.ball(11, 7, 11, 1.5, "#9c6b3f");
    v.disc(11, 7, 11, 1.8, "#c99663", 1.1);
    v.disc(11, 7, 12, 1.5, "#fbbf24", 0.8); // honey coat
    v.set(11, 5, 9, "#f59e0b"); // golden drip
    v.set(11, 5, 8, "#fbbf24");
  },

  herb(v) {
    // Woody-green stems bound with brown twine near the base (front-facing bouquet)
    const stems = [
      [7, 7, 0, 7, 7, 6],
      [6, 7, 0, 5, 6, 7],
      [8, 7, 0, 9, 6, 7],
      [7, 8, 0, 7, 9, 8],
      [6, 6, 1, 4, 5, 8],
      [8, 6, 1, 10, 5, 8],
    ];
    for (const [x0, y0, z0, x1, y1, z1] of stems) {
      v.line([x0, y0, z0], [x1, y1, z1], "#15803d");
    }
    // Brown twine wrap around stems at z = 2..3
    v.disc(7, 7, 2, 1.8, "#92400e");
    v.disc(7, 7, 3, 1.8, "#b45309");
    v.set(6, 5, 2, "#78350f");
    v.set(8, 5, 2, "#78350f");

    // Layered airy distinct emerald/basil/mint leaves fanning out
    const leaves = [
      // [cx, cy, cz, rx, ry, rz, col]
      [4, 5, 8, 2.5, 2.0, 1.3, "#166534"],
      [10, 5, 8, 2.5, 2.0, 1.3, "#15803d"],
      [7, 4, 9, 2.4, 1.8, 1.3, "#22c55e"],
      [7, 9, 9, 2.6, 2.0, 1.4, "#16a34a"],
      [3, 8, 10, 2.3, 1.8, 1.2, "#22c55e"],
      [11, 8, 10, 2.3, 1.8, 1.2, "#16a34a"],
      [5, 6, 12, 2.2, 1.8, 1.3, "#34d399"],
      [9, 6, 12, 2.2, 1.8, 1.3, "#22c55e"],
      [7, 7, 14, 2.1, 1.8, 1.3, "#4ade80"],
      [6, 9, 13, 1.8, 1.6, 1.1, "#15803d"],
      [9, 9, 13, 1.8, 1.6, 1.1, "#34d399"],
    ];
    for (const [lx, ly, lz, rx, ry, rz, col] of leaves) {
      v.ellipsoid(lx, ly, lz, rx, ry, rz, tex(col, 0.06));
    }
    // Crisp bright leaf veins / highlight tips
    v.set(7, 6, 15, "#86efac");
    v.set(4, 4, 9, "#4ade80");
    v.set(10, 4, 9, "#4ade80");
    v.set(7, 3, 10, "#86efac");
  },

  cheese(v) {
    // True triangular pie-slice cheese wedge pointing front-left (y small, x small)
    // Pivot point near (1, 1), curved rind along back-right arc (radius 13)
    const body = tex("#facc15", 0.04);
    const topCol = tex("#fde047", 0.04);
    const rind = tex("#d97706", 0.05);
    const rindDark = tex("#b45309", 0.04);

    for (let z = 0; z <= 8; z++) {
      for (let x = 0; x <= 14; x++) {
        for (let y = 0; y <= 14; y++) {
          const dx = x - 1;
          const dy = y - 1;
          const r = Math.hypot(dx, dy);
          // Wedge fan between angle ~12 deg and ~68 deg
          if (dx >= 0 && dy >= 0 && r <= 13.5) {
            const ang = Math.atan2(dy, dx);
            if (ang >= 0.14 && ang <= 1.18) {
              let col = z >= 7 ? topCol(x, y, z) : body(x, y, z);
              if (r >= 12.1) {
                col = z === 0 || z === 8 ? rindDark(x, y, z) : rind(x, y, z);
              } else if (z === 0) {
                col = "#eab308";
              }
              v.set(x, y, z, col);
            }
          }
        }
      }
    }

    // Carve real 3D recessed Swiss cheese holes with darker golden interiors
    const holes = [
      [7, 4, 5, 1.7],   // front cut face left
      [11, 5, 3, 1.5],  // front cut face right
      [5, 8, 4, 1.6],   // left cut face
      [8, 8, 8, 1.6],   // top face crater
      [11, 9, 8, 1.4],  // top back crater
      [4, 4, 7, 1.2],   // nose top dimple
    ];
    for (const [hx, hy, hz, hr] of holes) {
      const R = Math.ceil(hr + 1);
      for (let dx = -R; dx <= R; dx++) {
        for (let dy = -R; dy <= R; dy++) {
          for (let dz = -R; dz <= R; dz++) {
            const d = Math.hypot(dx, dy, dz);
            const px = hx + dx,
              py = hy + dy,
              pz = hz + dz;
            if (d <= hr) {
              v.del(px, py, pz);
            } else if (d <= hr + 0.95 && v.has(px, py, pz)) {
              v.set(px, py, pz, "#ca8a04");
            }
          }
        }
      }
    }
  },

  dough(v) {
    // Round wooden kneading board (z = 0..1)
    const board = tex("#9c6b3b", 0.06);
    v.disc(8, 8, 0, 7.6, "#784e26");
    v.disc(8, 8, 1, 7.6, board);
    // Board paddle handle toward front-right
    v.box(14, 2, 0, 16, 4, 1, "#85582e");

    // Plump pillowy dome of risen cream-tan dough
    const doughCol = tex("#f2cfa0", 0.04);
    const doughTop = tex("#f8dfc0", 0.04);
    for (let x = -6; x <= 6; x++) {
      for (let y = -6; y <= 6; y++) {
        for (let z = 0; z <= 6; z++) {
          const d = (x / 5.8) ** 2 + (y / 5.6) ** 2 + (z / 5.4) ** 2;
          if (d <= 1.0) {
            v.set(8 + x, 8 + y, 2 + z, z >= 4 ? doughTop(x, y, z) : doughCol(x, y, z));
          }
        }
      }
    }

    // Artisan X-score slashes carved into the crown + golden inner crust
    for (let t = -3; t <= 3; t++) {
      v.del(8 + t, 8 + t, 7);
      v.del(8 + t, 8 - t, 7);
      v.set(8 + t, 8 + t, 6, "#d9a66c");
      v.set(8 + t, 8 - t, 6, "#d9a66c");
    }

    // Crisp white flour dusting speckles across crown & board edge
    const flour = [
      [5, 6, 6], [6, 10, 6], [10, 5, 6], [11, 10, 6],
      [7, 4, 5], [11, 8, 6], [5, 9, 5], [9, 11, 5],
      [3, 3, 1], [13, 11, 1], [4, 13, 1], [12, 3, 1],
    ];
    for (const [fx, fy, fz] of flour) {
      v.set(fx, fy, fz, "#fffaf0");
    }
  },

  fish(v) {
    // Sleek arched whole fish facing front-left (head at low x, tail at high x)
    const topBlue = tex("#2e6eb5", 0.05);
    const midBlue = tex("#569ee0", 0.05);
    const belly = tex("#e8f1fa", 0.04);

    // Body ellipsoid with subtle arch
    for (let x = 2; x <= 14; x++) {
      const t = (x - 8) / 6.5; // -1 head to +1 tail base
      const archY = Math.round(7 - Math.cos(t * 1.3) * 0.8);
      const rx = 1 - t * t * 0.72;
      const ry = Math.max(1.2, 2.3 * rx);
      const rz = Math.max(1.4, 3.2 * rx);
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -4; dz <= 4; dz++) {
          if ((dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0) {
            const z = 4 + dz;
            let col = midBlue(x, dy, dz);
            if (dz >= 1.5) col = topBlue(x, dy, dz);
            else if (dz <= -1) col = belly(x, dy, dz);
            // Scales pattern on middle flank
            if (x >= 6 && x <= 12 && Math.abs(dz) <= 1 && (x + dz) % 2 === 0 && dy < 0) {
              col = "#7cc0f5";
            }
            v.set(x, archY + dy, z, col);
          }
        }
      }
    }

    // Head nose taper
    v.box(1, 6, 3, 1, 7, 5, "#4285cc");
    // Distinct dark gill curve at x = 5 on front & back flanks
    v.line([5, 4, 2], [5, 4, 5], "#1e3a6d");
    v.line([5, 9, 2], [5, 9, 5], "#1e3a6d");

    // Crisp white-ringed dark eyes tucked flush against head flanks
    v.box(4, 5, 4, 4, 5, 5, "#ffffff");
    v.set(4, 5, 5, "#111827");
    v.box(4, 9, 4, 4, 9, 5, "#ffffff");
    v.set(4, 9, 5, "#111827");

    // Spiky dorsal fin on top
    v.line([7, 7, 7], [11, 7, 8], "#3b82c4");
    v.box(8, 7, 8, 10, 7, 9, "#60a5fa");
    v.set(9, 7, 10, "#93c5fd");

    // Side pectoral fins
    v.box(6, 3, 3, 8, 3, 3, "#93c5fd");
    v.box(6, 10, 3, 8, 10, 3, "#93c5fd");

    // Wide V-notched tail fin (x = 15..18)
    v.box(15, 6, 3, 15, 7, 5, "#3b82c4");
    v.box(16, 6, 2, 16, 7, 6, "#569ee0");
    v.box(17, 6, 1, 17, 7, 3, "#2e6eb5");
    v.box(17, 6, 5, 17, 7, 7, "#2e6eb5");
    v.box(18, 6, 1, 18, 7, 2, "#60a5fa");
    v.box(18, 6, 6, 18, 7, 7, "#60a5fa");
  },

  pepper(v) {
    // Bold curved crescent crimson chili pepper resting horizontally, upturned fiery tip at right
    const red = tex("#e12d24", 0.05);
    const darkRed = tex("#b91c1c", 0.04);
    const pts = [
      // [x, y, z, r]
      [4, 7, 4, 2.3],
      [5, 7, 3, 2.5],
      [7, 6, 3, 2.5],
      [9, 6, 3, 2.3],
      [11, 6, 3, 2.0],
      [13, 6, 4, 1.7],
      [14, 7, 5, 1.4],
      [15, 7, 6, 1.1],
      [16, 7, 7, 0.8],
    ];
    for (let i = 0; i < pts.length; i++) {
      const [px, py, pz, r] = pts[i];
      const R = Math.ceil(r);
      for (let dx = -R; dx <= R; dx++) {
        for (let dy = -R; dy <= R; dy++) {
          for (let dz = -R; dz <= R; dz++) {
            if (dx * dx + dy * dy + dz * dz <= r * r + 0.25) {
              let col = i >= 6 ? "#f97316" : red(px + dx, py + dy, pz + dz);
              if (dz <= -1 && i < 6) col = darkRed(px + dx, py + dy, pz + dz);
              // Glossy highlight streak along upper front curve
              if (dz >= 1 && dy <= 0 && i >= 1 && i <= 5) col = "#ff6b5b";
              if (dz === 2 && dy === -1 && i >= 1 && i <= 3) col = "#ffb4a8";
              v.set(px + dx, py + dy, pz + dz, col);
            }
          }
        }
      }
    }
    // Bright orange tip
    v.set(16, 7, 8, "#fb923c");

    // Green leafy calyx cap at left end + curved green stem
    v.ball(3, 7, 4, 2.0, "#16a34a");
    v.box(3, 5, 4, 4, 5, 5, "#22c55e");
    v.box(3, 9, 4, 4, 9, 5, "#15803d");
    v.line([2, 7, 5], [0, 7, 7], "#15803d");
    v.line([1, 7, 6], [0, 8, 8], "#22c55e");
  },

  // ── 9–14: COLD PREP & SALADS ──

  john_tonic(v) {
    // Carved warm wooden bowl
    v.hollowBowl(8, 8, 0, 7, 4.5, 7.2, 1.4, tex("#8b5a2b", 0.06), "#734822", "#a46d39");
    // Shimmering amber wildflower honey pool
    v.cylinder(8, 8, 2, 5, 5.7, tex("#f59e0b", 0.05));
    v.disc(8, 8, 5, 5.6, tex("#fbbf24", 0.04));
    // Golden glints
    v.set(6, 6, 5, "#fef3c7");
    v.set(10, 9, 5, "#fde68a");
    // Two crisp green half-moon lime wedges resting inside
    addLimeWedgeUpright(v, 6, 6, 5, 3.0, true);
    addLimeWedgeUpright(v, 10, 9, 5, 2.8, false);
  },

  francis_bowl(v) {
    // Cream stoneware bowl with terracotta rim stripe
    v.hollowBowl(8, 8, 0, 7, 4.5, 7.4, 1.4, tex("#f5efe2", 0.03), "#e8dec8", "#c85a32");
    // Bed of crisp garden greens
    v.disc(8, 8, 3, 5.6, "#166534");
    v.disc(8, 8, 4, 5.8, tex("#22a055", 0.06));
    // Layered fresh whole herb leaves
    v.ellipsoid(6, 7, 6, 2.6, 2.0, 1.3, "#34d399");
    v.ellipsoid(10, 9, 6, 2.4, 2.0, 1.3, "#22c55e");
    v.ellipsoid(8, 6, 7, 2.3, 1.7, 1.2, "#4ade80");
    // Two lime wedges tucked at the rim
    addLimeWedgeUpright(v, 4, 8, 5, 2.5, false);
    addLimeWedgeUpright(v, 12, 6, 5, 2.5, true);
    // Diagonal ribbon of golden honey drizzle across leaves
    v.line([5, 5, 7], [11, 10, 7], "#f59e0b");
    v.line([5, 6, 8], [10, 9, 8], "#fbbf24");
  },

  hildegard_tea(v) {
    // Rustic monastery stoneware chalice/bowl with cobalt glaze band
    v.disc(8, 8, 0, 4.2, "#9a8f80");
    v.disc(8, 8, 1, 3.2, "#b5aa98"); // short pedestal waist
    v.hollowBowl(8, 8, 2, 6, 4.2, 6.8, 1.3, tex("#e8e0d0", 0.04), "#d6ccb8", "#2f5aa8");
    // Cobalt glaze stripe around outside belly
    v.disc(8, 8, 5, 6.1, "#2f5aa8", 5.0);
    // Glowing golden-herbal tonic liquid
    v.cylinder(8, 8, 4, 6, 5.1, tex("#f59e0b", 0.04));
    v.disc(8, 8, 6, 5.2, "#fcd34d");
    v.set(6, 6, 6, "#fef9c3");
    // Upright fresh green herb sprig leaning on the rim
    v.line([5, 8, 6], [3, 9, 10], "#15803d");
    v.ellipsoid(3, 9, 10, 1.8, 1.4, 1.1, "#22c55e");
    v.ellipsoid(5, 9, 9, 1.6, 1.3, 1.0, "#4ade80");
    // Wooden honey spoon resting across right edge
    v.line([9, 7, 7], [14, 7, 9], "#a46d39");
    v.ball(8, 7, 7, 1.2, "#b8824e");
    v.set(8, 7, 7, "#fbbf24");
  },

  kateri_citrus(v) {
    // Dark walnut forest bowl
    v.hollowBowl(8, 8, 0, 7, 4.6, 7.4, 1.4, tex("#5c3a21", 0.06), "#472c18", "#754b2c");
    // Heaped fluffy crisp layered leafy greens
    v.cylinder(8, 8, 3, 5, 5.6, tex("#15803d", 0.06));
    v.ellipsoid(6, 7, 6, 3.0, 2.6, 1.6, tex("#22a055", 0.06));
    v.ellipsoid(10, 9, 6, 3.0, 2.5, 1.6, tex("#16a34a", 0.06));
    v.ellipsoid(8, 8, 7, 3.5, 3.0, 1.4, tex("#4ade80", 0.05));
    // Three bright round sliced lime wheels fanned across the top
    addLimeWheel(v, 5, 7, 8, 2.5, true);
    addLimeWheel(v, 11, 7, 8, 2.5, true);
    addLimeWheel(v, 8, 10, 9, 2.6, true);
  },

  francis_salad(v) {
    // Wide crisp white ceramic salad bowl with sage rim stripe
    v.hollowBowl(9, 9, 0, 6, 5.2, 8.6, 1.4, tex("#f8fafc", 0.02), "#e2e8f0", "#4f8f68");
    v.disc(9, 9, 3, 6.8, "#166534");
    // Packed with finely diced mosaic cubes of herbs, lime, pale greens & honey glisten
    const mosaic = ["#166534", "#22c55e", "#4ade80", "#84cc16", "#a3e635", "#bbf7d0", "#fbbf24"];
    for (let x = 3; x <= 15; x++) {
      for (let y = 3; y <= 15; y++) {
        const d = Math.hypot(x - 9, y - 9);
        if (d <= 6.9) {
          const zTop = d < 4.0 ? 6 : 5;
          for (let z = 4; z <= zTop; z++) {
            const idx = Math.floor(hash(x, y, z) * mosaic.length);
            v.set(x, y, z, mosaic[idx]);
          }
        }
      }
    }
    // Distinct bright diced lime & honey cubes protruding on top
    v.box(7, 7, 7, 8, 8, 7, "#a3e635");
    v.box(10, 8, 7, 11, 9, 7, "#22c55e");
    v.set(9, 10, 7, "#fbbf24");
    v.set(6, 9, 7, "#facc15");
  },

  john_citrus(v) {
    // Warm wooden bowl
    v.hollowBowl(8, 8, 0, 7, 4.6, 7.2, 1.4, tex("#9c6334", 0.06), "#7d4e26", "#b87a46");
    // Glistening golden pool of wild honey underneath
    v.cylinder(8, 8, 2, 4, 5.5, "#f59e0b");
    v.disc(8, 8, 5, 5.6, "#fbbf24");
    // Chunky cubed bright lime pieces piled inside
    const chunks = [
      [5, 6, 5, "#84cc16"], [8, 5, 5, "#a3e635"], [10, 7, 5, "#65a30d"],
      [6, 9, 5, "#bef264"], [9, 10, 5, "#84cc16"], [7, 7, 7, "#a3e635"],
      [9, 8, 7, "#bef264"],
    ];
    for (const [cx, cy, cz, col] of chunks) {
      v.box(cx, cy, cz, cx + 1, cy + 1, cz + 1, col);
    }
    // Scattered minced dark-green herb flecks + honey shimmer
    for (const [hx, hy, hz] of [[6, 7, 7], [10, 6, 7], [8, 9, 8], [7, 10, 7], [11, 9, 6]]) {
      v.set(hx, hy, hz, "#15803d");
    }
    v.set(8, 7, 9, "#fef08a");
  },

  // ── 15–17: KETTLE DRINKS ──

  drogo_coffee(v) {
    // White porcelain saucer
    v.plate(8, 8, 0, 7.2, 7.2, "#f8fafc", "#e2e8f0");
    // Stout plum/burgundy coffeehouse mug (#7d2953) with cream rim
    v.hollowBowl(8, 8, 2, 9, 4.2, 4.5, 1.2, tex("#7d2953", 0.05), "#5c1d3d", "#fff7ed");
    // Curved D-handle on right
    v.box(12, 7, 4, 14, 8, 4, "#7d2953");
    v.box(14, 7, 5, 14, 8, 8, "#7d2953");
    v.box(12, 7, 9, 14, 8, 9, "#7d2953");
    // Dark roast espresso + creamy honey-swirl foam peak
    v.cylinder(8, 8, 4, 9, 3.2, "#451a03");
    v.disc(8, 8, 10, 3.2, "#fde68a");
    v.disc(8, 8, 11, 2.0, "#fffbeb");
    v.line([7, 7, 11], [9, 9, 11], "#f59e0b"); // honey drizzle swirl
    // Small gold spoon resting on front of saucer
    v.line([3, 3, 2], [7, 3, 2], "#eab308");
    v.box(8, 3, 2, 9, 3, 2, "#facc15");
  },

  hildegard_steep(v) {
    // Cream-and-gold porcelain saucer
    v.plate(8, 8, 0, 7.0, 7.0, "#fffbeb", "#eab308");
    // Delicate flared teacup
    v.hollowBowl(8, 8, 2, 7, 3.2, 4.8, 1.1, tex("#fffdf5", 0.03), "#fef3c7", "#eab308");
    // Curved teacup handle on right
    v.box(12, 7, 4, 14, 8, 4, "#fffdf5");
    v.box(14, 7, 5, 14, 8, 7, "#fffdf5");
    v.box(12, 7, 8, 14, 8, 8, "#eab308");
    // Glowing warm amber herbal tea
    v.cylinder(8, 8, 4, 7, 3.5, "#d97706");
    v.disc(8, 8, 7, 3.6, "#fbbf24");
    // Bright mint leaf floating on top
    v.box(7, 7, 8, 9, 8, 8, "#22c55e");
    v.set(9, 9, 8, "#4ade80");
    // Parchment tea-tag hanging over the front rim (y = 2..3)
    v.line([8, 4, 8], [8, 3, 8], "#e5e7eb");
    v.box(7, 3, 4, 9, 3, 6, "#fef3c7");
    v.set(8, 3, 5, "#22c55e");
  },

  citrus_spritzer(v) {
    // Warm cork coaster
    v.disc(8, 8, 0, 5.4, tex("#b07d4f", 0.06));
    v.disc(8, 8, 1, 5.4, tex("#c48f5e", 0.06));
    // Tall frosted-aqua glass tumbler
    v.hollowBowl(8, 8, 2, 13, 3.4, 3.8, 1.0, "#bae6fd", "#e0f2fe", "#e0f2fe");
    // Sparkling pale lime-chartreuse spritzer + ice blocks
    v.cylinder(8, 8, 3, 12, 2.7, tex("#bef264", 0.04));
    v.disc(8, 8, 12, 2.7, "#ecfccb");
    v.box(6, 7, 11, 7, 8, 13, "#f0f9ff"); // ice cube 1
    v.box(8, 8, 12, 9, 9, 13, "#e0f2fe"); // ice cube 2
    // Bright green lime wheel notched onto front-left rim
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        const d = Math.hypot(dx, dz);
        if (d <= 2.3) {
          v.set(5 + dx, 5, 14 + dz, d > 1.7 ? "#47a81e" : d > 1.1 ? "#f4fce8" : "#a3e635");
        }
      }
    }
    // Striped sipper / stir stick angled out top-right
    v.line([9, 8, 12], [12, 8, 18], (x, y, z) => (z % 2 === 0 ? "#ef4444" : "#ffffff"));
  },

  // ── 18–26: WARM DISHES, MELTS, PIES, SCONES & MAINS ──

  martha_butter(v) {
    // Oval cream porcelain underplate
    v.plate(9, 7, 0, 8.6, 5.4, "#f8fafc", "#cbd5e1");
    // Classic cream gravy boat (pouring spout left, curved handle right)
    for (let z = 2; z <= 8; z++) {
      const t = (z - 2) / 6;
      const rx = 4.6 + t * 1.4;
      const ry = 2.9 + t * 0.9;
      if (z === 2) {
        v.ovalDisc(9, 7, z, 4.4, 2.8, "#f1f5f9");
      } else {
        v.ovalDisc(9, 7, z, rx, ry, z === 8 ? "#eab308" : "#fffaf0", 0.72);
      }
    }
    // Pouring spout extended left (x = 1..4)
    v.box(2, 6, 7, 4, 8, 8, "#fffaf0");
    v.box(1, 6, 8, 2, 8, 9, "#fffaf0");
    v.set(1, 7, 9, "#fde047"); // butter lip glint
    // Curved handle on right (x = 15..17)
    v.box(15, 6, 5, 17, 8, 5, "#fffaf0");
    v.box(17, 6, 6, 17, 8, 8, "#fffaf0");
    v.box(15, 6, 9, 17, 8, 9, "#fffaf0");
    // Silky melted golden butter flecked with chopped green herbs
    v.ovalDisc(9, 7, 4, 3.8, 2.2, "#facc15");
    v.ovalDisc(9, 7, 6, 4.2, 2.5, "#fde047");
    v.ovalDisc(9, 7, 7, 4.3, 2.6, tex("#fef08a", 0.04));
    for (const [hx, hy] of [[7, 6], [9, 7], [11, 6], [8, 8], [10, 8], [6, 7]]) {
      v.set(hx, hy, 7, "#16a34a");
    }
  },

  brigid_glaze(v) {
    // Round wooden coaster
    v.disc(8, 8, 0, 6.2, tex("#8b5a2b", 0.06));
    v.disc(8, 8, 1, 6.2, tex("#a46d39", 0.06));
    // Cozy terracotta ceramic crock with cream glaze rim
    v.hollowBowl(8, 8, 2, 7, 4.4, 5.2, 1.3, tex("#c85a32", 0.05), "#a84422", "#fff7ed");
    v.disc(8, 8, 7, 5.2, "#fff7ed", 3.8); // glazed upper shoulder
    // Overflowing whipped swirled golden honey-butter peak
    v.cylinder(8, 8, 4, 8, 3.9, "#fbbf24");
    v.ellipsoid(8, 8, 9, 3.6, 3.6, 1.8, tex("#fde047", 0.04));
    v.ellipsoid(8, 8, 11, 2.0, 2.0, 1.2, "#fef08a");
    v.set(8, 8, 12, "#fffbeb");
    // Honey drip down front-left glaze
    v.box(5, 3, 7, 6, 3, 8, "#f59e0b");
    v.set(5, 3, 6, "#fbbf24");
    // Small curled lime-zest garnish on top
    v.set(9, 7, 12, "#65a30d");
    v.set(10, 7, 11, "#84cc16");
  },

  patrick_melt(v) {
    // Crisp white dinner plate
    v.plate(9, 8, 0, 8.5, 7.8, "#f8fafc", "#cbd5e1");
    // Bottom toasted golden bread slice
    v.box(4, 4, 2, 14, 12, 3, tex("#d99b52", 0.05));
    // Crust edge
    v.box(4, 4, 2, 14, 4, 3, "#a16228");
    v.box(4, 12, 2, 14, 12, 3, "#a16228");
    // Thick oozing melted cheddar layer dripping over the edges!
    v.box(3, 3, 4, 15, 13, 5, tex("#facc15", 0.04));
    // Cheddar drips hanging down onto plate
    v.box(5, 3, 2, 6, 3, 3, "#eab308");
    v.box(11, 3, 3, 12, 3, 3, "#facc15");
    v.box(3, 7, 3, 3, 8, 3, "#facc15");
    v.box(15, 9, 3, 15, 10, 3, "#eab308");
    // Top crusty grilled bread slice with dark grill marks
    v.box(4, 4, 6, 14, 12, 7, tex("#e3aa62", 0.05));
    v.box(4, 4, 6, 14, 4, 7, "#a16228");
    for (let d = 5; d <= 13; d += 3) {
      v.line([d, 5, 7], [d + 1, 11, 7], "#854d1e");
    }
    // Crisp emerald 3-leaf shamrock with tiny stem on crown!
    v.ball(9, 10, 8, 1.3, "#16a34a"); // top leaf
    v.ball(7, 7, 8, 1.3, "#22c55e");  // front-left leaf
    v.ball(11, 7, 8, 1.3, "#22c55e"); // front-right leaf
    v.set(9, 8, 9, "#4ade80");
    v.line([9, 8, 8], [9, 5, 8], "#15803d"); // stem pointing front
  },

  martha_dip(v) {
    // Round wooden serving board
    v.disc(9, 9, 0, 8.6, tex("#8b5a2b", 0.06));
    v.disc(9, 9, 1, 8.6, tex("#a46d39", 0.06));
    // Central stoneware ramekin of warm bubbly golden cheese-honey dip
    v.hollowBowl(9, 9, 2, 5, 3.8, 4.3, 1.1, tex("#f1f5f9", 0.03), "#cbd5e1", "#cbd5e1");
    v.cylinder(9, 9, 3, 6, 3.1, "#f59e0b");
    v.disc(9, 9, 6, 3.1, "#fde047");
    v.set(8, 8, 7, "#fef08a");
    v.set(10, 10, 6, "#16a34a"); // herb fleck
    v.set(8, 10, 6, "#16a34a");
    // Four crispy golden toasted bread dippers / crostini fanned around the ramekin
    const dippers = [
      [3, 4, 6, 5],   // front-left
      [12, 4, 15, 5], // front-right
      [2, 11, 4, 13], // back-left
      [14, 11, 16, 13], // back-right
    ];
    for (const [x0, y0, x1, y1] of dippers) {
      v.box(x0, y0, 2, x1, y1, 3, tex("#e3aa62", 0.05));
      v.box(x0, y0, 4, x1, y1, 4, "#f5cfa0");
    }
  },

  peter_pie(v) {
    // Fluted golden graham-cracker pie crust (~20 voxels across)
    const cx = 10,
      cy = 10;
    const crust = tex("#d4944a", 0.05);
    const crustRim = tex("#e2a85f", 0.05);
    v.disc(cx, cy, 0, 8.2, "#b57834");
    v.disc(cx, cy, 1, 9.2, crust);
    v.disc(cx, cy, 2, 9.6, crust);
    v.disc(cx, cy, 3, 9.8, crust, 8.2);
    // Scalloped fluted crust edge
    for (let a = 0; a < 16; a++) {
      const ang = (a / 16) * Math.PI * 2;
      const fx = Math.round(cx + Math.cos(ang) * 9.3);
      const fy = Math.round(cy + Math.sin(ang) * 9.3);
      v.set(fx, fy, 4, crustRim(fx, fy, 4));
    }
    // Smooth tangy key lime custard filling (vivid green so golden key pops)
    v.cylinder(cx, cy, 2, 3, 8.2, "#3f8f18");
    v.disc(cx, cy, 4, 8.2, tex("#5ec726", 0.04));
    // Subtle dark-green/amber shadow seat under key for extra readability at 42 deg
    v.disc(6, 10, 4, 2.4, "#3b7a14", 1.1);
    v.box(8, 10, 4, 15, 10, 4, "#3b7a14");
    // 8 fluffy white whipped-cream dollops around crust edge
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.2;
      const wx = Math.round(cx + Math.cos(ang) * 6.8);
      const wy = Math.round(cy + Math.sin(ang) * 6.8);
      v.disc(wx, wy, 5, 1.4, "#ffffff");
      v.set(wx, wy, 6, "#fffbeb");
    }
    // Sculpted gleaming GOLDEN KEY laid boldly across the center!
    // Bow loop at left (x = 5..8, y = 8..12)
    v.disc(6, 10, 5, 2.4, "#f59e0b", 1.0);
    v.disc(6, 10, 6, 2.1, "#fde047", 1.1);
    // Key shaft to right (x = 8..15)
    v.box(8, 10, 5, 15, 10, 5, "#d97706");
    v.box(8, 10, 6, 15, 10, 6, "#fef08a");
    // Key teeth pointing toward front (-y)
    v.box(12, 8, 5, 12, 9, 6, "#fbbf24");
    v.box(14, 7, 5, 15, 9, 6, "#fde047");
  },

  brigid_scones(v) {
    // Rustic wooden bakery board
    v.box(1, 2, 0, 17, 13, 0, "#7c4f26");
    v.box(0, 1, 1, 18, 14, 1, tex("#9c6b3b", 0.05));
    // Two plump golden-baked domed scones split horizontally with butter & honey
    for (const sx of [5, 13]) {
      const sy = 8;
      // Bottom scone half
      v.ovalDisc(sx, sy, 2, 3.2, 3.6, tex("#dba056", 0.05));
      v.ovalDisc(sx, sy, 3, 3.3, 3.7, tex("#e8b46d", 0.05));
      // Thick melting pat of creamy yellow butter in split
      v.box(sx - 2, sy - 3, 4, sx + 2, sy + 2, 4, "#fde047");
      v.box(sx - 1, sy - 4, 3, sx, sy - 4, 4, "#facc15"); // butter lip front
      // Top scone dome
      v.ovalDisc(sx, sy, 5, 3.1, 3.4, tex("#e6ab5c", 0.05));
      v.ovalDisc(sx, sy, 6, 2.3, 2.6, tex("#c97e32", 0.05));
      v.ovalDisc(sx, sy, 7, 1.2, 1.4, "#b86b22");
      // Glossy amber honey drizzle on crown
      v.line([sx - 1, sy - 1, 7], [sx + 1, sy + 1, 7], "#f59e0b");
      v.set(sx, sy - 2, 6, "#fbbf24");
    }
  },

  clare_pesto(v) {
    // Heavy speckled gray stone mortar bowl
    const stone = tex("#78716c", 0.07);
    const stoneDark = tex("#57534e", 0.06);
    v.disc(8, 8, 0, 5.4, stoneDark);
    v.hollowBowl(8, 8, 1, 7, 5.2, 7.6, 1.8, stone, "#57534e", "#a8a29e");
    // Vibrant blended emerald pesto filling
    v.cylinder(8, 8, 3, 6, 5.7, tex("#15803d", 0.05));
    v.disc(8, 8, 6, 5.7, tex("#22c55e", 0.06));
    // Golden honey/oil sheen swirls
    v.line([5, 7, 6], [9, 6, 6], "#eab308");
    v.set(10, 9, 6, "#facc15");
    // Two crisp fresh basil leaves on top
    v.ellipsoid(6, 7, 7, 2.0, 1.5, 0.9, "#4ade80");
    v.ellipsoid(9, 9, 7, 1.8, 1.4, 0.9, "#22c55e");
    // Thick stone pestle resting diagonally out back-right
    v.line([9, 8, 6], [15, 13, 12], "#9ca3af", 2);
    v.ball(15, 13, 12, 1.4, "#d6d3d1");
  },

  andrew_fish(v) {
    // Wide oval white-and-navy ceramic serving platter (~24 x 16)
    v.plate(11, 7, 0, 10.8, 6.8, "#f8fafc", "#1e3a8a");
    // Inner blue pin-stripe
    v.ovalDisc(11, 7, 1, 9.2, 5.4, "#ffffff");
    // Golden-brown roasted whole fish centered on platter
    const roastTop = tex("#b46927", 0.05);
    const roastMid = tex("#d98b3a", 0.05);
    const roastBelly = tex("#f2c27b", 0.04);
    for (let x = 3; x <= 17; x++) {
      const t = (x - 10) / 7.5;
      const ry = Math.max(1.2, 2.4 * (1 - t * t * 0.72));
      const rz = Math.max(1.2, 2.6 * (1 - t * t * 0.72));
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -2; dz <= 3; dz++) {
          if ((dy / ry) ** 2 + (dz / rz) ** 2 <= 1.0) {
            let col = dz >= 1 ? roastTop(x, dy, dz) : dz <= -1 ? roastBelly(x, dy, dz) : roastMid(x, dy, dz);
            // Crispy dark grill score marks across top
            if (dz >= 1 && x >= 6 && x <= 14 && x % 3 === 0) col = "#6b3710";
            v.set(x, 7 + dy, 4 + dz, col);
          }
        }
      }
    }
    // Tail fin & eye
    v.box(18, 6, 3, 20, 8, 5, "#b46927");
    v.set(5, 5, 5, "#1e293b");
    // Three bright lime slices laid along its back
    for (const lx of [7, 10, 13]) {
      v.disc(lx, 7, 7, 1.4, "#84cc16");
      v.set(lx, 7, 7, "#f4fce8");
    }
    // Melted butter glisten + fresh green herb sprigs beside fish
    v.box(8, 4, 2, 12, 4, 2, "#fde047");
    v.ellipsoid(6, 10, 3, 1.8, 1.2, 0.8, "#22c55e");
    v.ellipsoid(14, 4, 3, 1.8, 1.2, 0.8, "#16a34a");
  },

  george_braise(v) {
    // Dark cast-iron braising skillet-platter with side loop handles
    v.ovalDisc(10, 8, 0, 8.8, 6.8, "#1e293b");
    v.ovalDisc(10, 8, 1, 9.2, 7.2, "#334155");
    v.ovalDisc(10, 8, 2, 9.4, 7.4, "#475569", 0.82);
    v.ovalDisc(10, 8, 3, 9.4, 7.4, "#334155", 0.84);
    // Side handles
    v.box(0, 7, 2, 1, 9, 3, "#334155");
    v.box(19, 7, 2, 20, 9, 3, "#334155");
    // Bubbling fiery red-orange dragon chili braise sauce
    v.ovalDisc(10, 8, 2, 7.5, 5.8, "#b91c1c");
    v.ovalDisc(10, 8, 3, 7.5, 5.8, tex("#dc2626", 0.05));
    // Orange chili oil bubbles
    for (const [bx, by] of [[5, 6], [14, 9], [8, 11], [12, 5]]) {
      v.set(bx, by, 4, "#f97316");
    }
    // Two seared golden fish fillets peeking through sauce
    v.box(5, 6, 3, 10, 9, 4, tex("#e8a85a", 0.05));
    v.box(11, 7, 3, 15, 10, 4, tex("#d99242", 0.05));
    v.line([6, 6, 4], [9, 9, 4], "#7c2d12"); // sear line
    // Whole curved fiery red pepper crown + emerald herb contrast
    v.line([7, 8, 5], [13, 8, 6], "#ef4444", 2);
    v.set(14, 8, 7, "#fb923c");
    v.set(6, 8, 6, "#16a34a"); // pepper calyx
    v.ellipsoid(9, 5, 5, 1.6, 1.2, 0.8, "#22c55e");
    v.ellipsoid(12, 11, 5, 1.5, 1.2, 0.8, "#4ade80");
  },

  // ── 27: SPECIAL STATE ──

  burnt_lump(v) {
    // Scorched soot-gray plate
    v.plate(8, 8, 0, 7.6, 7.6, "#64748b", "#475569");
    // Lumpy charred coal-black mound
    const char = tex("#1f2937", 0.08);
    v.ellipsoid(8, 8, 4, 4.8, 4.6, 2.8, char);
    v.ellipsoid(7, 9, 6, 2.8, 2.6, 1.8, "#111827");
    v.ball(10, 7, 5, 2.2, "#18181b");
    // Angry glowing red-orange ember cracks along base
    const embers = [
      [4, 6, 3, "#ef4444"], [5, 5, 3, "#f97316"],
      [10, 4, 3, "#ef4444"], [11, 5, 3, "#fb923c"],
      [6, 11, 3, "#dc2626"], [12, 9, 3, "#f97316"],
    ];
    for (const [ex, ey, ez, col] of embers) {
      v.set(ex, ey, ez, col);
    }
    // Two crisp ash-gray smoke wisps curled above
    v.set(6, 8, 9, "#94a3b8");
    v.set(5, 8, 10, "#cbd5e1");
    v.set(6, 9, 11, "#e2e8f0");
    v.set(10, 7, 9, "#94a3b8");
    v.set(11, 7, 10, "#cbd5e1");
    v.set(10, 6, 11, "#e2e8f0");
  },
};

export const FOOD_CATALOG = [
  // Ingredients (8)
  { id: "butter", slug: "food-butter", name: "Churned Butter", category: "ingredient", emoji: "🧈", stage: "Stage 3+", defaultDivisor: 6.0, note: "Ceramic butter dish + stick + sliced pats" },
  { id: "lime", slug: "food-lime", name: "Key Lime", category: "ingredient", emoji: "🍋", stage: "Stage 1+", defaultDivisor: 6.0, note: "Whole lime with leaves + sliced juicy half" },
  { id: "honey", slug: "food-honey", name: "Wildflower Honey", category: "ingredient", emoji: "🍯", stage: "Stage 1+", defaultDivisor: 6.0, note: "Amber jar, cloth lid, label & wooden dipper" },
  { id: "herb", slug: "food-herb", name: "Fresh Herbs", category: "ingredient", emoji: "🌿", stage: "Stage 1+", defaultDivisor: 6.0, note: "Twine-tied bouquet of layered green leaves" },
  { id: "cheese", slug: "food-cheese", name: "Golden Cheese", category: "ingredient", emoji: "🧀", stage: "Stage 4+", defaultDivisor: 6.0, note: "Triangular wedge with rind & recessed holes" },
  { id: "dough", slug: "food-dough", name: "Artisan Dough", category: "ingredient", emoji: "🥐", stage: "Stage 5+", defaultDivisor: 6.0, note: "Flour-dusted wooden board + X-scored dough dome" },
  { id: "fish", slug: "food-fish", name: "Fresh Fish", category: "ingredient", emoji: "🐟", stage: "Stage 7+", defaultDivisor: 6.0, note: "Silvery-blue arched fish with eye, fins & tail" },
  { id: "pepper", slug: "food-pepper", name: "Fiery Red Pepper", category: "ingredient", emoji: "🌶️", stage: "Stage 7+", defaultDivisor: 6.0, note: "Curved glossy red chili with calyx & orange tip" },

  // Cold Prep & Salads (6)
  { id: "john_tonic", slug: "dish-john-tonic", name: "St. John's Honey-Lime Bowl", category: "cold", emoji: "🥣", stage: "Stage 1", defaultDivisor: 6.5, note: "Wooden bowl, amber honey pool & two lime wedges" },
  { id: "francis_bowl", slug: "dish-francis-bowl", name: "St. Francis's Simple Garden Bowl", category: "cold", emoji: "🥗", stage: "Stage 1", defaultDivisor: 6.5, note: "Cream bowl, whole herbs, lime wedges & honey ribbon" },
  { id: "hildegard_tea", slug: "dish-hildegard-tea", name: "St. Hildegard's Herb-Honey Tonic", category: "cold", emoji: "🫖", stage: "Stage 1", defaultDivisor: 6.5, note: "Stoneware chalice, herb sprig & honey spoon" },
  { id: "kateri_citrus", slug: "dish-kateri-citrus", name: "St. Kateri's Fresh Citrus Greens", category: "cold", emoji: "🥬", stage: "Stage 1", defaultDivisor: 6.5, note: "Walnut bowl, leafy greens & fanned lime wheels" },
  { id: "francis_salad", slug: "dish-francis-salad", name: "St. Francis's Chopped Salad", category: "cold", emoji: "🥗", stage: "Stage 2", defaultDivisor: 6.5, note: "White sage-rim bowl with finely diced mosaic greens" },
  { id: "john_citrus", slug: "dish-john-citrus", name: "St. John's Chopped Citrus Bowl", category: "cold", emoji: "🍋", stage: "Stage 2", defaultDivisor: 6.5, note: "Wooden bowl with chunky lime cubes, herbs & honey" },

  // Kettle Drinks (3)
  { id: "drogo_coffee", slug: "dish-drogo-coffee", name: "St. Drogo's Honey Coffee", category: "drink", emoji: "☕", stage: "Stage 3", defaultDivisor: 6.5, note: "Saucer, plum mug, espresso, honey-swirl foam & spoon" },
  { id: "hildegard_steep", slug: "dish-hildegard-steep", name: "St. Hildegard's Steeped Tea", category: "drink", emoji: "🍵", stage: "Stage 3", defaultDivisor: 6.5, note: "Gold-rim porcelain teacup, mint leaf & tea tag" },
  { id: "citrus_spritzer", slug: "dish-citrus-spritzer", name: "St. Francis's Citrus Spritzer", category: "drink", emoji: "🍹", stage: "Stage 4", defaultDivisor: 6.5, note: "Frosted tumbler on coaster, ice, lime wheel & straw" },

  // Warm Dishes, Melts, Pies, Scones & Mains (9)
  { id: "martha_butter", slug: "dish-martha-butter", name: "St. Martha's Herb-Butter Sauce", category: "warm", emoji: "🧈", stage: "Stage 3", defaultDivisor: 6.5, note: "Porcelain gravy boat with melted butter & chopped herbs" },
  { id: "brigid_glaze", slug: "dish-brigid-glaze", name: "St. Brigid's Warm Honey Butter", category: "warm", emoji: "🍯", stage: "Stage 3", defaultDivisor: 6.5, note: "Terracotta crock with swirled honey-butter & lime zest" },
  { id: "patrick_melt", slug: "dish-patrick-melt", name: "St. Patrick's Shamrock Melt", category: "warm", emoji: "🥪", stage: "Stage 4", defaultDivisor: 6.5, note: "Grilled melt with oozing cheddar & emerald shamrock" },
  { id: "martha_dip", slug: "dish-martha-dip", name: "St. Martha's Warm Honey Dip", category: "warm", emoji: "🧀", stage: "Stage 4", defaultDivisor: 6.5, note: "Wooden board, warm ramekin & 4 toasted bread dippers" },
  { id: "peter_pie", slug: "dish-peter-pie", name: "St. Peter's Key Lime Pie", category: "warm", emoji: "🥧", stage: "Stage 5", defaultDivisor: 6.5, note: "Fluted crust, lime custard, cream dollops & golden key" },
  { id: "brigid_scones", slug: "dish-brigid-scones", name: "St. Brigid's Butter Scones", category: "warm", emoji: "🥐", stage: "Stage 5", defaultDivisor: 6.5, note: "Two split golden scones with butter pats & honey" },
  { id: "clare_pesto", slug: "dish-clare-pesto", name: "St. Clare's Blended Herb Pesto", category: "warm", emoji: "🌿", stage: "Stage 6", defaultDivisor: 6.5, note: "Speckled stone mortar & pestle with emerald pesto" },
  { id: "andrew_fish", slug: "dish-andrew-fish", name: "St. Andrew's Roasted Fish", category: "warm", emoji: "🐟", stage: "Stage 7", defaultDivisor: 6.5, note: "Navy-rim oval platter, roasted whole fish, lime & herbs" },
  { id: "george_braise", slug: "dish-george-braise", name: "St. George's Braised Dragon Fish", category: "warm", emoji: "🐉", stage: "Stage 7", defaultDivisor: 6.5, note: "Cast-iron skillet, fiery braise, seared fish & chili" },

  // Special (1)
  { id: "burnt_lump", slug: "dish-burnt", name: "Burnt Dish", category: "special", emoji: "🔥", stage: "Expert Timer", defaultDivisor: 6.5, note: "Scorched plate, charred mound, embers & smoke wisps" },
];

export const FOOD_BY_ID = Object.fromEntries(FOOD_CATALOG.map((item) => [item.id, item]));

const cache = new Map();

export function buildFood(id) {
  if (cache.has(id)) return cache.get(id);
  const fn = BUILDERS[id];
  if (!fn) throw new Error(`Unknown food voxel id: ${id}`);
  const grid = new VoxelGrid();
  fn(grid);
  const model = grid.toModel();
  cache.set(id, model);
  return model;
}

/** Map MagicaVoxel [x, y, z, hex] into Three.js [x, y_up, z_front, hex] centered on X/Z, grounded on y = 0. */
export function foodToScene(model) {
  const { size, voxels } = model;
  return voxels.map(([x, y, z, c]) => [
    x - size[0] / 2 + 0.5,
    z + 0.5,
    -(y - size[1] / 2 + 0.5),
    c,
  ]);
}

export function foodStats(model) {
  const colors = new Set(model.voxels.map((v) => v[3].toLowerCase())).size;
  return { size: model.size, count: model.voxels.length, colors };
}
