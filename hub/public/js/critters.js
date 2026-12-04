// A copy of apps/garden/public/js/critters.js (Garden Givers' critters), so the Drawings page can hand out each one as a .vox. Don't edit here: change the original (apps/garden/test/copies.test.js checks they match).
// Approved sculpted voxel critter variants for Garden Givers (apps/garden).
// Pure data + builder so Node unit tests and browser scene code share the same definitions.

/** Voxels per game unit in the .vox the Drawings page hands out for each animal (a copy of ANIMAL_VOX_SCALE in hub/public/js/voxwrite.js,
 * the master; each game's test checks they match). His drawn models load at 1 voxel = 1 unit, so a game shrinks them by 1 / this. */
export const VOX_SCALE = { goat: 2, sheep: 3, cow: 2, pig: 3, dog: 3, cat: 3, chicken: 3, duck: 3, goose: 3, rabbit: 3, horse: 2, bug: 6, bird: 5, squirrel: 5, raccoon: 4 };

export const GARDEN_CRITTERS = [
  {
    id: "bug-a",
    species: "bug",
    option: "A",
    name: "Ladybug Beetle",
    boxes: [
      ...[-1, 1].flatMap((sx) => [-0.7, 0.1, 0.8].map((lz) => [0.7, 0.25, 0.25, sx * 1.15, 0.1, lz, "#232328"])),
      [2.1, 1.15, 2.5, 0, 0.28, -0.1, "#d93636"],
      [0.25, 1.22, 2.55, 0, 0.3, -0.1, "#232328"],
      ...[[-0.55, -0.6], [0.55, 0.35], [-0.5, 0.45], [0.55, -0.7]].map(([sx, sz]) => [0.42, 0.2, 0.42, sx, 1.32, sz, "#232328"]),
      [1.3, 0.8, 0.9, 0, 0.25, 1.35, "#232328"],
      ...[-1, 1].flatMap((sx) => [
        [0.28, 0.28, 0.2, sx * 0.42, 0.72, 1.78, "#fff280", true],
        [0.2, 0.55, 0.2, sx * 0.4, 0.95, 1.75, "#232328"],
      ]),
    ],
  },
  {
    id: "bug-b",
    species: "bug",
    option: "B",
    name: "Emerald Leaf Chafer",
    boxes: [
      ...[-1, 1].flatMap((sx) => [-0.7, 0.1, 0.8].map((lz) => [0.75, 0.28, 0.26, sx * 1.15, 0.1, lz, "#5c3f26"])),
      [2.2, 1.2, 2.7, 0, 0.3, -0.1, "#2a8c50"],
      [1.8, 0.45, 2.2, 0, 1.35, -0.15, "#54bd6e"],
      [1.5, 0.75, 0.8, 0, 0.5, 1.3, "#c98b32"],
      [1.1, 0.65, 0.75, 0, 0.3, 1.9, "#2a2824"],
      ...[-1, 1].map((sx) => [0.22, 0.5, 0.45, sx * 0.35, 0.85, 2.1, "#d9a43e"]),
    ],
  },
  {
    id: "bug-c",
    species: "bug",
    option: "C",
    name: "Horned Blue Stag Beetle",
    boxes: [
      ...[-1, 1].flatMap((sx) => [-0.7, 0.1, 0.85].map((lz) => [0.75, 0.25, 0.25, sx * 1.2, 0.1, lz, "#222630"])),
      [2.15, 1.15, 2.6, 0, 0.3, -0.2, "#35538a"],
      [0.25, 1.22, 2.6, 0, 0.32, -0.2, "#1c2638"],
      [1.45, 0.85, 1.0, 0, 0.3, 1.25, "#222630"],
      ...[-1, 1].flatMap((sx) => [
        [0.28, 0.35, 0.9, sx * 0.45, 0.65, 2.05, "#e08e2e"],
        [0.25, 0.28, 0.2, sx * 0.45, 0.85, 1.65, "#ffe466", true],
      ]),
    ],
  },
  {
    id: "bird-b",
    species: "bird",
    option: "B",
    name: "Orchard Blue Jay",
    boxes: [
      ...[-1, 1].flatMap((sx) => [
        [0.24, 0.75, 0.24, sx * 0.4, 0.1, 0, "#363a45"],
        [0.55, 0.18, 0.65, sx * 0.4, 0, 0.15, "#363a45"],
      ]),
      [1.55, 1.25, 2.1, 0, 0.85, 0, "#f2efe8"],
      [1.6, 0.65, 2.1, 0, 1.55, -0.05, "#3678c4"],
      ...[-1, 1].map((sx) => [0.32, 0.85, 1.75, sx * 0.9, 1.2, -0.1, "#2a60a6"]),
      [1.18, 1.0, 1.15, 0, 1.9, 0.9, "#3678c4"],
      [1.24, 0.3, 1.2, 0, 1.95, 0.85, "#23262e"],
      [0.6, 0.55, 0.65, 0, 2.85, 0.7, "#478ee0"],
      [0.45, 0.35, 0.8, 0, 2.2, 1.7, "#2a2d36"],
      [0.85, 0.45, 1.35, 0, 1.55, -1.5, "#3678c4"],
      ...[-1, 1].map((sx) => [0.2, 0.24, 0.22, sx * 0.52, 2.5, 1.1, "#16171c"]),
    ],
  },
  {
    id: "bird-c",
    species: "bird",
    option: "C",
    name: "Orchard Robin",
    boxes: [
      ...[-1, 1].flatMap((sx) => [
        [0.26, 0.8, 0.26, sx * 0.42, 0.1, 0, "#4a382b"],
        [0.55, 0.18, 0.65, sx * 0.42, 0, 0.15, "#4a382b"],
      ]),
      [1.6, 1.2, 2.15, 0, 0.85, 0, "#59483b"],
      [1.4, 0.95, 1.1, 0, 0.9, 0.65, "#d85f32"],
      ...[-1, 1].map((sx) => [0.32, 0.9, 1.8, sx * 0.92, 1.15, -0.1, "#3b3028"]),
      [1.18, 1.05, 1.15, 0, 1.85, 0.95, "#46392f"],
      [0.48, 0.38, 0.82, 0, 2.2, 1.78, "#f0b828"],
      [0.88, 0.42, 1.25, 0, 1.55, -1.45, "#3b3028"],
      ...[-1, 1].map((sx) => [0.2, 0.24, 0.22, sx * 0.52, 2.48, 1.15, "#ffffff"]),
    ],
  },
  {
    id: "squirrel-a",
    species: "squirrel",
    option: "A",
    name: "Russet Red Squirrel",
    boxes: [
      ...[-1, 1].flatMap((sx) => [
        [0.45, 0.45, 0.95, sx * 0.6, 0, -0.45, "#9c5222"],
        [0.42, 0.6, 0.45, sx * 0.5, 0, 0.85, "#b3622b"],
      ]),
      [1.45, 1.35, 1.95, 0, 0.45, 0, "#b8672e"],
      [1.15, 0.85, 1.2, 0, 0.65, 0.45, "#f5ead6"],
      [1.25, 1.15, 1.2, 0, 1.5, 1.05, "#c47135"],
      [0.75, 0.55, 0.55, 0, 1.55, 1.75, "#e6b482"],
      [0.35, 0.3, 0.22, 0, 1.9, 2.0, "#231c18"],
      ...[-1, 1].flatMap((sx) => [
        [0.32, 0.55, 0.32, sx * 0.42, 2.55, 0.95, "#9c5222"],
        [0.22, 0.28, 0.2, sx * 0.48, 2.2, 1.6, "#1b1817"],
      ]),
      [0.88, 2.1, 0.88, 0, 0.95, -1.25, "#c47135"],
      [0.92, 0.85, 0.95, 0, 2.65, -0.95, "#e39856"],
    ],
  },
  {
    id: "squirrel-b",
    species: "squirrel",
    option: "B",
    name: "Silver-Gray Squirrel",
    boxes: [
      ...[-1, 1].flatMap((sx) => [
        [0.45, 0.45, 0.95, sx * 0.6, 0, -0.45, "#787c85"],
        [0.42, 0.6, 0.45, sx * 0.5, 0, 0.85, "#8d929c"],
      ]),
      [1.5, 1.35, 2.0, 0, 0.45, 0, "#8d929c"],
      [1.2, 0.9, 1.2, 0, 0.6, 0.5, "#f4f2ee"],
      [1.25, 1.15, 1.2, 0, 1.5, 1.05, "#989da8"],
      [0.75, 0.55, 0.5, 0, 1.55, 1.75, "#cfd3db"],
      [0.35, 0.28, 0.2, 0, 1.88, 1.98, "#222428"],
      ...[-1, 1].flatMap((sx) => [
        [0.32, 0.5, 0.32, sx * 0.42, 2.55, 0.95, "#6b6f78"],
        [0.22, 0.28, 0.2, sx * 0.48, 2.2, 1.6, "#18191d"],
      ]),
      [0.95, 2.2, 0.95, 0, 0.95, -1.3, "#787c85"],
      [1.0, 0.85, 1.0, 0, 2.7, -0.9, "#dcdde2"],
    ],
  },
  {
    id: "squirrel-c",
    species: "squirrel",
    option: "C",
    name: "Striped Chipmunk",
    boxes: [
      ...[-1, 1].flatMap((sx) => [
        [0.45, 0.45, 0.95, sx * 0.6, 0, -0.45, "#9e5e2b"],
        [0.42, 0.6, 0.45, sx * 0.5, 0, 0.85, "#b56f36"],
      ]),
      [1.5, 1.35, 2.0, 0, 0.45, 0, "#b56f36"],
      [0.42, 0.45, 1.9, -0.5, 1.5, -0.05, "#3b2314"],
      [0.42, 0.45, 1.9, 0.5, 1.5, -0.05, "#3b2314"],
      [0.38, 0.45, 1.85, 0, 1.52, -0.05, "#f5e9d4"],
      [1.3, 1.15, 1.2, 0, 1.55, 1.05, "#c47d3f"],
      [1.5, 0.6, 0.7, 0, 1.55, 1.4, "#f5ead6"],
      [0.35, 0.28, 0.2, 0, 1.9, 1.95, "#231810"],
      ...[-1, 1].flatMap((sx) => [
        [0.32, 0.48, 0.3, sx * 0.42, 2.6, 0.95, "#9e5e2b"],
        [0.22, 0.28, 0.2, sx * 0.52, 2.25, 1.58, "#1b1410"],
      ]),
      [0.8, 2.0, 0.8, 0, 1.0, -1.25, "#9e5e2b"],
      [0.85, 0.75, 0.9, 0, 2.65, -0.95, "#3b2314"],
    ],
  },
  {
    id: "raccoon-a",
    species: "raccoon",
    option: "A",
    name: "Masked Bandit Raccoon",
    boxes: [
      ...[-1, 1].flatMap((sx) => [-1.0, 0.95].map((lz) => [0.48, 0.65, 0.5, sx * 0.78, 0, lz, "#2e3138"])),
      [2.1, 1.6, 2.8, 0, 0.55, 0, "#767c87"],
      [1.9, 1.45, 1.7, 0, 1.35, 1.45, "#878d99"],
      [1.95, 0.6, 0.55, 0, 1.9, 2.1, "#1e2026"],
      [1.05, 0.65, 0.7, 0, 1.45, 2.45, "#eceef2"],
      [0.42, 0.32, 0.25, 0, 1.82, 2.72, "#191b20"],
      ...[-1, 1].flatMap((sx) => [
        [0.45, 0.55, 0.4, sx * 0.62, 2.7, 1.25, "#767c87"],
        [0.32, 0.35, 0.25, sx * 0.62, 2.8, 1.38, "#f0f2f5"],
        [0.24, 0.28, 0.2, sx * 0.46, 2.15, 2.35, "#ffe475", true],
      ]),
      [0.85, 0.75, 0.75, 0, 1.2, -1.65, "#767c87"],
      [0.82, 0.72, 0.65, 0, 1.45, -2.25, "#23252c"],
      [0.78, 0.7, 0.65, 0, 1.7, -2.8, "#9399a6"],
    ],
  },
  {
    id: "raccoon-c",
    species: "raccoon",
    option: "C",
    name: "Midnight Silver-Saddle Raccoon",
    boxes: [
      ...[-1, 1].flatMap((sx) => [-1.0, 0.95].map((lz) => [0.48, 0.68, 0.48, sx * 0.76, 0, lz, "#23252b"])),
      [2.05, 1.55, 2.7, 0, 0.55, 0, "#565b66"],
      [2.12, 0.4, 2.4, 0, 1.7, -0.05, "#9ea4b0"],
      [1.85, 1.4, 1.65, 0, 1.35, 1.45, "#6b717d"],
      [0.45, 1.2, 0.35, 0, 1.6, 2.2, "#f0f2f7"],
      [1.9, 0.55, 0.55, 0, 1.9, 2.08, "#181a20"],
      ...[-1, 1].flatMap((sx) => [
        [0.44, 0.55, 0.38, sx * 0.6, 2.65, 1.28, "#f0f2f7"],
        [0.24, 0.28, 0.2, sx * 0.45, 2.15, 2.34, "#a8f0ff", true],
      ]),
      [0.85, 0.75, 0.8, 0, 1.25, -1.6, "#23252b"],
      [0.8, 0.72, 0.75, 0, 1.55, -2.25, "#d8dde6"],
      [0.75, 0.68, 0.65, 0, 1.8, -2.85, "#23252b"],
    ],
  },
];

/** Return approved critter variants for `species`, falling back to `bug` variants if unknown. */
export function variantsOf(species) {
  const list = GARDEN_CRITTERS.filter((c) => c.species === species);
  return list.length ? list : GARDEN_CRITTERS.filter((c) => c.species === "bug");
}

/** Look up a critter variant definition by its unique `id`. */
export function critterVariantById(id) {
  return GARDEN_CRITTERS.find((c) => c.id === id) ?? null;
}

/** Build a Three.js Group for a Garden critter variant using bottom-anchored `[w, h, d, x, y, z, color, emissive?]` tuples. */
export function buildCritterGroup(THREE, variant, { box, mat, basicMat }) {
  const g = new THREE.Group();
  for (const [w, h, d, x, y, z, color, emissive] of variant.boxes) {
    const m = emissive ? basicMat(color) : mat(color);
    const mesh = new THREE.Mesh(box, m);
    mesh.scale.set(w, h, d);
    mesh.position.set(x, y + h / 2, z);
    g.add(mesh);
  }
  g.userData.frames = [];
  g.userData.variantId = variant.id;
  return g;
}
