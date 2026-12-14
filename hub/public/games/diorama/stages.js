// Sculpted 3D Toybox cutaway plinths, architectural backdrops, water features & Workshop 2 Puppet Theater
// for all 15 Angelio diorama worlds. Preserves the 8x8 tile grid (CELL = 10, BOARD_W = 80).

import { GRID, BASES } from "./catalog.js";

const THREE = globalThis.THREE;
export const CELL = 10;
export const BOARD_W = GRID * CELL;
export const tileCoord = (g) => (g - GRID / 2 + 0.5) * CELL;

let sharedBox = null;
const getBox = () => (sharedBox ??= new THREE.BoxGeometry(1, 1, 1));

function makeBuilder(mats) {
  const mat = (hex, opts = null) => {
    const k = opts ? `std:${hex}:${JSON.stringify(opts)}` : `std:${hex}`;
    if (!mats.has(k)) {
      mats.set(k, new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.84,
        metalness: 0.04,
        ...(opts ?? {}),
      }));
    }
    return mats.get(k);
  };
  const vox = (parent, w, h, d, x, y, z, hex, opts = null) => {
    const m = new THREE.Mesh(getBox(), mat(hex, opts));
    m.scale.set(w, h, d);
    m.position.set(x, y + h / 2, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  return { mat, vox };
}

// ── Reusable 3D Voxel Architectural Helpers ──
function pitchedRoof(vox, parent, cx, y, cz, w, d, steps, color, eaveColor, ridgeAxis = "x") {
  const stepH = 1.4;
  for (let i = 0; i < steps; i++) {
    const shrink = i * 2.2;
    const rw = ridgeAxis === "x" ? w + 1.4 - i * 0.3 : Math.max(1.6, w - shrink);
    const rd = ridgeAxis === "z" ? d + 1.4 - i * 0.3 : Math.max(1.6, d - shrink);
    vox(parent, rw, stepH, rd, cx, y + i * stepH, cz, i === 0 ? eaveColor : color);
  }
  const topW = ridgeAxis === "x" ? w + 0.4 : 1.4;
  const topD = ridgeAxis === "z" ? d + 0.4 : 1.4;
  vox(parent, topW, 0.9, topD, cx, y + steps * stepH, cz, eaveColor);
}

/** The top of a bell tower, open at the front: a floor, two piers, a beam to hang a bell from, and a shadowy back. */
function openBelfry(vox, parent, cz, { y, w, d, h, base, beam, wall, dark }) {
  const pier = 1.9;
  vox(parent, w, base, d, 0, y, cz, wall);
  for (const sx of [-1, 1]) vox(parent, pier, h - base - beam, d, sx * (w / 2 - pier / 2), y + base, cz, wall);
  vox(parent, w - pier * 2, h - base - beam, 1.2, 0, y + base, cz - d / 2 + 0.6, dark);
  vox(parent, w, beam, d, 0, y + h - beam, cz, wall);
}

function house3D(vox, trackGlow, parent, cx, y, cz, w, h, d, cfg) {
  const { wall, roof, eave = roof, trim = "#ffffff", door = "#6b4226", win = "#ffe074", chimney = true, porch = true } = cfg;
  // Foundation plinth
  vox(parent, w + 0.8, 1.0, d + 0.8, cx, y, cz, "#7b828e");
  // Main house walls
  vox(parent, w, h, d, cx, y + 1.0, cz, wall);
  // Corner trim pilasters
  for (const sx of [-w / 2 + 0.35, w / 2 - 0.35]) {
    for (const sz of [-d / 2 + 0.35, d / 2 - 0.35]) {
      vox(parent, 0.8, h, 0.8, cx + sx, y + 1.0, cz + sz, trim);
    }
  }
  // Pitched gabled roof
  const steps = Math.max(3, Math.round(d / 3.2));
  pitchedRoof(vox, parent, cx, y + 1.0 + h, cz, w + 1.0, d + 1.4, steps, roof, eave, "x");
  // Stone chimney
  if (chimney) {
    vox(parent, 2.2, h + steps * 1.4 + 2.4, 2.2, cx + w * 0.28, y + 1.0, cz - d * 0.15, "#8b857e");
    vox(parent, 2.8, 0.7, 2.8, cx + w * 0.28, y + 1.0 + h + steps * 1.4 + 2.4, cz - d * 0.15, "#6b6560");
  }
  // Recessed glowing windows with shutters & dark cross mullions on front (+z)
  const fz = cz + d / 2;
  for (const wx of [-w * 0.27, w * 0.27]) {
    vox(parent, 3.2, 3.2, 0.5, cx + wx, y + 3.2, fz + 0.1, trim);
    const pane = vox(parent, 2.3, 2.3, 0.6, cx + wx, y + 3.65, fz + 0.16, win, { emissive: win, emissiveIntensity: 0.45 });
    trackGlow(pane, win, 1.0);
    vox(parent, 0.3, 2.3, 0.7, cx + wx, y + 3.65, fz + 0.18, "#3e3530");
    vox(parent, 2.3, 0.3, 0.7, cx + wx, y + 4.65, fz + 0.18, "#3e3530");
  }
  // Front door & porch step
  vox(parent, 2.8, 5.2, 0.5, cx, y + 1.0, fz + 0.12, door);
  vox(parent, 3.4, 0.5, 0.8, cx, y + 6.2, fz + 0.18, trim);
  if (porch) {
    vox(parent, 4.4, 0.65, 1.8, cx, y, fz + 0.9, "#9ca3af");
  }
}

function mountain3D(vox, parent, cx, y, cz, baseW, baseD, height, rockHex, rockAlt, snowHeight = 0) {
  const layers = Math.max(5, Math.round(height / 2.6));
  const layerH = height / layers;
  for (let i = 0; i < layers; i++) {
    const t = i / layers;
    const shrink = 1 - t * 0.78;
    const w = Math.max(3.5, baseW * shrink + Math.sin(i * 1.9) * 1.2);
    const d = Math.max(3.0, baseD * shrink + Math.cos(i * 1.5) * 0.9);
    const isSnow = snowHeight > 0 && (i * layerH >= height - snowHeight);
    const col = isSnow ? (i % 2 === 0 ? "#ffffff" : "#e8f1fc") : (i % 2 === 0 ? rockHex : rockAlt);
    vox(parent, w, layerH + 0.15, d, cx + Math.sin(i * 2.1) * 0.5, y + i * layerH, cz, col);
  }
}

function pineTree3D(vox, parent, cx, y, cz, scale = 1, snowCap = false) {
  const s = scale;
  vox(parent, 1.8 * s, 3.2 * s, 1.8 * s, cx, y, cz, "#5c3b22");
  const tiers = [
    { dy: 2.8, w: 8.0, h: 2.8, col: "#255e36" },
    { dy: 5.2, w: 6.4, h: 2.6, col: "#2d7041" },
    { dy: 7.4, w: 4.8, h: 2.4, col: "#36854d" },
    { dy: 9.4, w: 3.0, h: 2.2, col: "#42995a" },
    { dy: 11.2, w: 1.5, h: 1.6, col: "#4eb068" },
  ];
  for (const t of tiers) {
    vox(parent, t.w * s, t.h * s, t.w * s, cx, y + t.dy * s, cz, t.col);
    if (snowCap) {
      vox(parent, (t.w - 0.6) * s, 0.7 * s, (t.w - 0.6) * s, cx, y + (t.dy + t.h - 0.1) * s, cz, "#f3f8ff");
    }
  }
}

function sakuraTree3D(vox, parent, cx, y, cz, scale = 1) {
  const s = scale;
  vox(parent, 2.0 * s, 5.2 * s, 2.0 * s, cx, y, cz, "#5c3b28");
  vox(parent, 1.4 * s, 2.5 * s, 1.4 * s, cx - 1.3 * s, y + 4.4 * s, cz + 0.4 * s, "#5c3b28");
  vox(parent, 1.4 * s, 2.5 * s, 1.4 * s, cx + 1.4 * s, y + 4.8 * s, cz - 0.4 * s, "#5c3b28");
  vox(parent, 8.6 * s, 3.6 * s, 7.6 * s, cx, y + 6.4 * s, cz, "#ff99c2");
  vox(parent, 5.8 * s, 2.8 * s, 5.4 * s, cx - 2.4 * s, y + 7.4 * s, cz + 1.0 * s, "#ffb8d6");
  vox(parent, 5.6 * s, 2.8 * s, 5.2 * s, cx + 2.4 * s, y + 8.0 * s, cz - 0.6 * s, "#ffcce0");
  vox(parent, 4.4 * s, 2.2 * s, 4.4 * s, cx, y + 9.6 * s, cz, "#ffe0ed");
}

function palmTree3D(vox, parent, cx, y, cz, lean = 1) {
  vox(parent, 1.8, 3.8, 1.8, cx, y, cz, "#754f2b");
  vox(parent, 1.7, 3.8, 1.7, cx + lean * 1.1, y + 3.6, cz, "#855b34");
  vox(parent, 1.5, 3.6, 1.5, cx + lean * 2.2, y + 7.2, cz, "#94673d");
  vox(parent, 1.4, 3.0, 1.4, cx + lean * 3.0, y + 10.6, cz, "#9e7045");
  const topX = cx + lean * 3.1;
  const topY = y + 13.4;
  // Curved arched palm fronds
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    vox(parent, dx ? 4.4 : 2.2, 1.0, dz ? 4.4 : 2.2, topX + dx * 3.0, topY, cz + dz * 3.0, "#479e45");
    vox(parent, dx ? 3.0 : 1.8, 0.9, dz ? 3.0 : 1.8, topX + dx * 5.8, topY - 1.1, cz + dz * 5.8, "#58b555");
  }
  vox(parent, 3.2, 1.4, 3.2, topX, topY + 0.5, cz, "#58b555");
  vox(parent, 1.2, 1.2, 1.2, topX - 1.0, topY - 1.2, cz + 0.8, "#593818");
  vox(parent, 1.2, 1.2, 1.2, topX + 0.9, topY - 1.3, cz - 0.7, "#593818");
}

function cloudPuff(vox, parent, cx, y, cz, scale = 1) {
  const g = new THREE.Group();
  const s = scale;
  vox(g, 8.6 * s, 2.8 * s, 5.4 * s, 0, 0, 0, "#ffffff");
  vox(g, 5.4 * s, 2.6 * s, 4.2 * s, -1.6 * s, 2.2 * s, 0.3 * s, "#f4f9ff");
  vox(g, 4.6 * s, 2.2 * s, 3.8 * s, 2.2 * s, 1.8 * s, -0.4 * s, "#ffffff");
  g.position.set(cx, y, cz);
  parent.add(g);
  return g;
}

// ── Playable Water Features & Tile Elevations ──
const WATER_MAPS = {
  meadow: new Set(["0,2", "1,2", "2,2", "2,1", "3,1", "4,1", "5,2", "6,2", "7,2"]),
  cabin: new Set(["5,1", "6,1", "6,2", "5,2", "5,3", "6,3", "7,3"]),
  garden: new Set(["5,4", "6,4", "5,5", "6,5"]),
  fuji: new Set(["0,4", "1,4", "0,5", "1,5", "0,6"]),
  hilltop: new Set(["3,1", "4,1"]),
  islands: new Set([
    "0,0", "1,0", "2,0", "3,0", "4,0", "5,0", "6,0", "7,0",
    "0,1", "1,1", "2,1", "3,1", "4,1", "5,1", "6,1", "7,1",
    "0,2", "6,6", "7,5", "7,6", "7,7",
  ]),
};

function isWaterTile(style, gx, gz) {
  return !!WATER_MAPS[style]?.has(`${gx},${gz}`);
}

function tileElevation(style, gx, gz) {
  if (isWaterTile(style, gx, gz)) return -0.15;
  if (style === "meadow") {
    if (gx >= 6 && gz >= 5) return 0.55;
    return ((gx + gz) % 3 === 0) ? 0.15 : 0;
  }
  if (style === "courtyard") {
    return (gx >= 2 && gx <= 5 && gz >= 2 && gz <= 5) ? 0.6 : 0;
  }
  if (style === "byzantine") {
    return gz === 0 ? 0.55 : 0;
  }
  if (style === "garden") {
    if (gz === 3 && gx % 2 === 0) return 0.15;
    return (gx === 0 || gx === 7 || gz === 0) ? 0.35 : 0;
  }
  if (style === "hilltop") {
    const d = Math.max(Math.abs(gx - 3.5), Math.abs(gz - 4.2));
    return d < 1.8 ? 0.85 : d < 2.9 ? 0.35 : 0;
  }
  if (style === "moon") {
    if ((gx === 1 && gz === 1) || (gx === 6 && gz === 6) || (gx === 1 && gz === 6)) return -0.25;
    return ((gx * 3 + gz * 5) % 4 === 0) ? 0.35 : 0;
  }
  if (style === "cabin") {
    return (gx <= 1 || (gz <= 1 && gx <= 3)) ? 0.45 : 0;
  }
  if (style === "islands") {
    return (gx >= 2 && gx <= 5 && gz >= 3 && gz <= 5) ? 0.45 : 0.05;
  }
  if (style === "clouds") {
    return ((gx + gz) % 2 === 0) ? 0.25 : 0.05;
  }
  if (style === "snow") {
    return (gx === 0 || gx === 7) ? 0.45 : ((gx * 2 + gz) % 3 === 0 ? 0.2 : 0);
  }
  if (style === "fuji") {
    return (gx >= 3 && gx <= 5 && gz >= 2 && gz <= 5) ? 0.3 : 0;
  }
  return 0;
}

function buildCutawayPlinth(boardGroup, pal, style, vox, mats, waterTiles) {
  const strataA = new THREE.Color(pal.slab).multiplyScalar(0.72).getStyle();
  const strataB = new THREE.Color(pal.slab).multiplyScalar(0.5).getStyle();

  // Deep museum walnut / stone base rim
  vox(boardGroup, BOARD_W + 7.4, 2.2, BOARD_W + 7.4, 0, -8.4, 0, strataB);
  // Stratified geological cross-section crust
  vox(boardGroup, BOARD_W + 5.4, 2.6, BOARD_W + 5.4, 0, -6.2, 0, strataA);
  vox(boardGroup, BOARD_W + 4.8, 3.0, BOARD_W + 4.8, 0, -3.6, 0, pal.slab);
  // Sculpted plinth top rim lip
  vox(boardGroup, BOARD_W + 5.4, 0.85, BOARD_W + 5.4, 0, -1.85, 0, pal.rim);

  const tileHeights = Array.from({ length: GRID }, () => Array(GRID).fill(0));
  const waterDepths = Array.from({ length: GRID }, () => Array(GRID).fill(0));

  for (let gx = 0; gx < GRID; gx++) {
    for (let gz = 0; gz < GRID; gz++) {
      const h = tileElevation(style, gx, gz);
      tileHeights[gx][gz] = h;
      const water = isWaterTile(style, gx, gz);

      if (water) {
        waterDepths[gx][gz] = 1.35;
        // Solid visible riverbed / sandy seabed below water surface
        const bedCol = style === "islands" ? "#dfc485" : style === "garden" || style === "fuji" ? "#4b695b" : "#5e707d";
        vox(boardGroup, CELL - 0.25, 0.7, CELL - 0.25, tileCoord(gx), -2.35, tileCoord(gz), bedCol);

        // Translucent shimmering water tile sitting at y = -0.15
        const wCol = style === "islands"
          ? ((gx + gz) % 2 === 0 ? "#24c6e3" : "#3ed8f2")
          : ((gx + gz) % 2 === 0 ? "#3c9be0" : "#50adef");
        const wMatKey = `water:${wCol}`;
        if (!mats.has(wMatKey)) {
          mats.set(wMatKey, new THREE.MeshStandardMaterial({
            color: wCol,
            transparent: true,
            opacity: 0.72,
            roughness: 0.16,
            metalness: 0.12,
            depthWrite: false,
          }));
        }
        const waterMesh = new THREE.Mesh(getBox(), mats.get(wMatKey));
        waterMesh.scale.set(CELL - 0.12, 0.28, CELL - 0.12);
        waterMesh.position.set(tileCoord(gx), -0.29, tileCoord(gz));
        waterMesh.receiveShadow = true;
        waterMesh.renderOrder = 2;
        waterMesh.userData.isFloorTile = true;
        waterMesh.userData.skipStyle = true;
        waterMesh.userData.gx = gx;
        waterMesh.userData.gz = gz;
        boardGroup.add(waterMesh);
        waterTiles.push({ mesh: waterMesh, baseY: waterMesh.position.y, gx, gz });

        // Shore foam accent on Islands beach edge
        if (style === "islands" && gz === 1) {
          vox(boardGroup, CELL - 0.4, 0.12, 1.3, tileCoord(gx), -0.14, tileCoord(gz) + 4.0, "#eefbff");
        }
        // Floating lily pads on Garden pond & sakura petals on Fuji lake
        if (style === "garden" && ((gx === 5 && gz === 4) || (gx === 6 && gz === 5))) {
          vox(boardGroup, 2.4, 0.16, 2.4, tileCoord(gx) - 1.2, -0.12, tileCoord(gz) + 0.8, "#4da644");
          vox(boardGroup, 0.9, 0.45, 0.9, tileCoord(gx) - 1.2, 0.04, tileCoord(gz) + 0.8, "#ff94b8");
        }
        if (style === "fuji" && ((gx === 0 && gz === 5) || (gx === 1 && gz === 4))) {
          vox(boardGroup, 1.4, 0.12, 1.4, tileCoord(gx) + 1.4, -0.12, tileCoord(gz) - 1.0, "#ffb8d6");
        }
      } else {
        const col = (gx + gz) % 2 === 0 ? pal.tileA : pal.tileB;
        const bottomY = -1.65;
        const thickness = Math.max(0.35, h - bottomY);
        const tileMesh = vox(
          boardGroup,
          CELL - 0.34,
          thickness,
          CELL - 0.34,
          tileCoord(gx),
          bottomY,
          tileCoord(gz),
          col
        );
        tileMesh.userData.isFloorTile = true;
        tileMesh.userData.gx = gx;
        tileMesh.userData.gz = gz;
      }
    }
  }
  return { tileHeights, waterDepths };
}

function drawTheaterBackdrop(ctx, w, h) {
  if (!ctx || typeof ctx.createLinearGradient !== "function") return;
  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (g && typeof g.addColorStop === "function") {
    g.addColorStop(0, "#14091a");
    g.addColorStop(1, "#331426");
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = "#1c0c1f";
  }
  ctx.fillRect(0, 0, w, h);

  // Arched stained-glass cathedral drops behind curtains
  for (let i = -1; i <= 1; i++) {
    const cx = w / 2 + i * 255;
    ctx.fillStyle = "rgba(255, 205, 118, 0.16)";
    ctx.beginPath();
    ctx.arc(cx, 175, 86, Math.PI, 0);
    ctx.lineTo(cx + 86, 440);
    ctx.lineTo(cx - 86, 440);
    ctx.closePath();
    ctx.fill();
    const cols = ["#d94e67", "#3a78c2", "#e8b43a", "#439970"];
    for (let r = 0; r < 6; r++) {
      for (let c = -2; c <= 1; c++) {
        ctx.fillStyle = cols[Math.abs(r * 3 + c + i) % cols.length];
        ctx.globalAlpha = 0.72;
        ctx.fillRect(cx + c * 36 + 3, 185 + r * 38, 32, 34);
      }
    }
    ctx.globalAlpha = 1;
  }
}

/** Build Toybox-style cutaway plinth + sculpted 3D stage architecture for `baseObj`. */
export function populateToyboxBoard(boardGroup, baseObj, models, mats, { buildBackdropVox } = {}) {
  while (boardGroup.children.length) boardGroup.remove(boardGroup.children[0]);
  boardGroup.userData.backdropFrames = [];
  boardGroup.userData.backdropFps = 4;

  const base = baseObj ?? BASES[0];
  const pal = base.palette ?? BASES[0].palette;
  const style = base.style ?? "plain";
  const { vox } = makeBuilder(mats);
  const BZ = -BOARD_W / 2 - 2.2;

  const waterTiles = [];
  const emissiveWindows = [];
  const stageLights = [];
  const stageClouds = [];
  const autoFadeObjs = [];
  let dustMotes = null;
  let theaterRig = null;

  const { tileHeights, waterDepths } = buildCutawayPlinth(boardGroup, pal, style, vox, mats, waterTiles);

  const trackGlow = (mesh, hex, mult = 0.7) => {
    emissiveWindows.push({ mesh, hex, mult });
  };

  // Floor accents (chapel carpet runner, garden stepping stones, byzantine solea runner, moon craters, suburb sidewalk)
  if (style === "chapel") {
    for (let gz = 1; gz < GRID; gz++) {
      vox(boardGroup, 5.4, 0.1, CELL - 0.45, 0, tileHeights[3][gz], tileCoord(gz), pal.accent || "#b2323b");
    }
  } else if (style === "garden") {
    for (let gx = 0; gx < GRID; gx++) {
      if (gx % 2 === 0) vox(boardGroup, 4.8, 0.14, 4.8, tileCoord(gx), tileHeights[gx][3], tileCoord(3), pal.accent || "#c7c0b0");
    }
  } else if (style === "byzantine") {
    for (let gz = 0; gz < GRID; gz++) {
      const y = tileHeights[3][gz];
      vox(boardGroup, 6.4, 0.08, CELL - 0.4, 0, y, tileCoord(gz), "#e4b23c");
      vox(boardGroup, 4.6, 0.12, CELL - 0.5, 0, y + 0.04, tileCoord(gz), pal.accent || "#c8262f");
    }
  } else if (style === "meadow") {
    // Rustic wooden bridge plank spanning one river bend
    vox(boardGroup, 8.2, 0.45, 11.4, tileCoord(3), 0.18, tileCoord(1), "#8f5b2e");
    vox(boardGroup, 0.7, 1.5, 11.4, tileCoord(3) - 3.6, 0.4, tileCoord(1), "#6b4220");
    vox(boardGroup, 0.7, 1.5, 11.4, tileCoord(3) + 3.6, 0.4, tileCoord(1), "#6b4220");
  } else if (style === "moon") {
    for (const [cx, cz] of [[-25, -25], [25, 25], [-25, 25]]) {
      vox(boardGroup, 7.6, 0.65, 1.3, cx, -0.25, cz - 3.4, "#8c94a8");
      vox(boardGroup, 7.6, 0.65, 1.3, cx, -0.25, cz + 3.4, "#8c94a8");
      vox(boardGroup, 1.3, 0.65, 5.5, cx - 3.2, -0.25, cz, "#8c94a8");
      vox(boardGroup, 1.3, 0.65, 5.5, cx + 3.2, -0.25, cz, "#8c94a8");
    }
  } else if (style === "clouds") {
    for (const [px, pz, pw] of [[-42, -16, 8], [42, -12, 8], [-40, 18, 9], [41, 22, 8]]) {
      vox(boardGroup, pw, 2.8, 11, px, -1.2, pz, "#ffffff");
      vox(boardGroup, pw - 2, 1.8, 7.5, px, 1.6, pz, "#eef6ff");
    }
  } else if (style === "suburb") {
    vox(boardGroup, BOARD_W + 4, 0.22, 4.8, 0, 0, BOARD_W / 2 - 2.3, "#cfd6de");
  }

  // Custom uploaded `.vox` backdrop still wins over procedural north wall!
  const customModel = base.backdropSlug ? models?.[base.backdropSlug] : null;
  if (customModel && buildBackdropVox) {
    const built = buildBackdropVox(customModel);
    if (built) {
      boardGroup.add(built);
      boardGroup.userData.backdropFrames = built.userData.frames;
      boardGroup.userData.backdropFps = built.userData.fps;
      return { tileHeights, waterDepths, waterTiles, emissiveWindows, theaterRig, stageLights, stageClouds, dustMotes, autoFadeObjs };
    }
  }

  // ── Sculpted 3D Architecture per World ──
  if (style === "chapel") {
    // True Roman Catholic church: limestone nave facade, buttresses, pitched roof, bell steeple + cross, rose & lancet stained glass
    vox(boardGroup, 68, 1.6, 8.0, 0, -0.6, BZ - 1.0, "#b8ac98");
    vox(boardGroup, 64, 15.5, 6.4, 0, 1.0, BZ - 1.0, "#e6dac2");
    // Stepped stone buttresses
    for (const bx of [-30, -14, 14, 30]) {
      vox(boardGroup, 3.2, 16.5, 8.0, bx, 0.6, BZ - 0.6, "#cfc2a9");
      vox(boardGroup, 2.6, 2.4, 6.8, bx, 17.1, BZ - 0.8, "#c2b398");
    }
    // Pitched terracotta gable roof
    for (const sx of [-1, 1]) pitchedRoof(vox, boardGroup, sx * 20.4, 16.5, BZ - 1.0, 27.2, 8.4, 4, "#9e4435", "#7d3226", "x"); // a gap for the tower
    // Central Stone Bell Steeple & Cross
    openBelfry(vox, boardGroup, BZ - 1.0, { y: 16.5, w: 13.5, d: 8.4, h: 11.5, base: 2.2, beam: 1.8, wall: "#dfd2ba", dark: "#4b3828" }); // kids hang a bell here (spots.js)
    pitchedRoof(vox, boardGroup, 0, 28.0, BZ - 1.0, 14.5, 9.4, 4, "#8c3a2d", "#6e2a20", "x");
    vox(boardGroup, 1.0, 5.2, 1.0, 0, 34.0, BZ - 1.0, "#ffd85e");
    vox(boardGroup, 3.4, 1.0, 1.0, 0, 36.8, BZ - 1.0, "#ffd85e");
    // Central Pointed Sanctuary Arch + Circular Stained-Glass Rose Window
    vox(boardGroup, 11.4, 10.2, 2.2, 0, 1.0, BZ + 2.2, "#c2b398");
    vox(boardGroup, 7.6, 8.2, 2.4, 0, 1.0, BZ + 2.3, "#3b2820");
    const rose = vox(boardGroup, 6.2, 6.2, 2.4, 0, 11.8, BZ + 1.8, "#e65b65", { emissive: "#f59e0b", emissiveIntensity: 0.4 });
    trackGlow(rose, "#f59e0b", 0.9);
    vox(boardGroup, 7.6, 0.7, 2.6, 0, 14.6, BZ + 1.8, "#4b3828");
    vox(boardGroup, 0.7, 6.4, 2.6, 0, 11.7, BZ + 1.8, "#4b3828");
    // Flanking Tall Lancet Stained-Glass Windows
    for (const [wx, col] of [[-22, "#4b8be0"], [22, "#f0c846"]]) {
      vox(boardGroup, 8.4, 11.2, 1.6, wx, 3.4, BZ + 2.1, "#c2b398");
      const gl = vox(boardGroup, 6.0, 9.0, 1.9, wx, 4.4, BZ + 2.2, col, { emissive: col, emissiveIntensity: 0.4 });
      trackGlow(gl, col, 0.95);
      vox(boardGroup, 0.6, 9.2, 2.1, wx, 4.3, BZ + 2.2, "#3c3530");
    }
    stageLights.push({ color: "#ffd89e", intensity: 1.15, distance: 44, x: 0, y: 12, z: BZ + 8, flicker: false });
  } else if (style === "byzantine") {
    // Authentic Byzantine Iconostasis: marble solea, carved gold screen, Royal Doors, Deacon Doors, Sovereign & Festal Icons, vigil lamps, onion dome
    vox(boardGroup, BOARD_W + 2, 1.6, 6.5, 0, -0.4, BZ - 1.2, "#e8dcc6");
    // Gold-carved iconostasis body
    vox(boardGroup, 72, 16.5, 4.2, 0, 1.2, BZ - 1.2, "#c8962c");
    vox(boardGroup, 75, 1.6, 5.2, 0, 17.7, BZ - 1.2, "#e3b642"); // epistyle cornice
    // Ribbed Byzantine Blue & Gold Dome rising behind center
    vox(boardGroup, 20, 7.0, 7.0, 0, 19.3, BZ - 3.6, "#ded3bc");
    vox(boardGroup, 16, 4.2, 6.2, 0, 26.3, BZ - 3.6, "#2c4d94");
    vox(boardGroup, 12, 3.6, 5.4, 0, 30.5, BZ - 3.6, "#3a62b5");
    vox(boardGroup, 7, 2.6, 4.2, 0, 34.1, BZ - 3.6, "#e8bc48");
    // Three-bar golden Byzantine Cross at crown
    vox(boardGroup, 0.9, 6.8, 0.9, 0, 19.3, BZ - 0.4, "#ffd85e");
    vox(boardGroup, 2.4, 0.7, 0.7, 0, 24.4, BZ - 0.4, "#ffd85e");
    vox(boardGroup, 4.0, 0.8, 0.8, 0, 22.8, BZ - 0.4, "#ffd85e");
    vox(boardGroup, 2.2, 0.65, 0.65, 0, 20.8, BZ - 0.4, "#ffd85e");
    // Central Royal Doors (crimson sanctuary interior + golden carved doors + arched canopy)
    vox(boardGroup, 12.6, 13.0, 4.8, 0, 1.2, BZ - 0.8, "#f2c852");
    vox(boardGroup, 9.2, 10.6, 5.0, 0, 1.2, BZ - 0.6, "#661722");
    vox(boardGroup, 3.8, 8.6, 5.2, -2.3, 1.2, BZ - 0.4, "#d9a22e");
    vox(boardGroup, 3.8, 8.6, 5.2, 2.3, 1.2, BZ - 0.4, "#d9a22e");
    // Flanking Deacon Doors
    for (const dx of [-31, 31]) {
      vox(boardGroup, 7.6, 11.4, 4.5, dx, 1.2, BZ - 1.0, "#e3b642");
      vox(boardGroup, 5.4, 9.6, 4.7, dx, 1.2, BZ - 0.8, "#381e1a");
    }
    // 4 Sovereign Tier Icons (gold frame, deep painted robe, golden halo) + hanging ruby vigil lamps
    [[-21, "#2e4f9a", "#c8262f"], [-11, "#9a2b2b", "#2e5fa8"], [11, "#3b7546", "#d4a438"], [21, "#6b3b96", "#c8262f"]].forEach(([ix, bg, robe]) => {
      vox(boardGroup, 7.6, 10.2, 4.5, ix, 2.8, BZ - 0.9, "#f0c44d");
      const ic = vox(boardGroup, 5.8, 8.2, 4.7, ix, 3.8, BZ - 0.7, bg, { emissive: bg, emissiveIntensity: 0.25 });
      trackGlow(ic, bg, 0.55);
      vox(boardGroup, 2.4, 2.4, 4.9, ix, 8.4, BZ - 0.6, "#ffd85e", { emissive: "#ffbf47", emissiveIntensity: 0.4 });
      vox(boardGroup, 2.6, 3.8, 4.9, ix, 4.2, BZ - 0.6, robe);
      // Hanging ruby vigil lamp
      const lamp = vox(boardGroup, 1.1, 1.4, 1.1, ix, 10.8, BZ + 2.2, "#ff3b52", { emissive: "#ff2a40", emissiveIntensity: 0.85 });
      trackGlow(lamp, "#ff2a40", 1.1);
    });
    // Upper Festal Icon Row along cornice
    for (let fx = -28; fx <= 28; fx += 7) {
      vox(boardGroup, 5.2, 3.4, 4.5, fx, 14.0, BZ - 0.9, "#f0c44d");
      vox(boardGroup, 3.8, 2.4, 4.7, fx, 14.5, BZ - 0.7, fx % 14 === 0 ? "#8a2933" : "#294b8a");
    }
    stageLights.push({ color: "#ffd270", intensity: 1.35, distance: 46, x: 0, y: 11, z: BZ + 6, flicker: true });
  } else if (style === "garden") {
    // Mossy cloister wall with arched niches + timber pergola with climbing roses
    vox(boardGroup, BOARD_W + 2, 4.8, 2.8, 0, -0.4, BZ, "#879186");
    vox(boardGroup, BOARD_W + 3, 0.9, 3.2, 0, 4.4, BZ, "#9fa99e");
    for (const sx of [-BOARD_W / 2 - 1.3, BOARD_W / 2 + 1.3]) {
      vox(boardGroup, 2.2, 3.4, 34, sx, -0.4, -22, "#879186");
    }
    // Timber pergola centered along back wall
    for (const px of [-14, 14]) vox(boardGroup, 1.8, 12.2, 1.8, px, 4.4, BZ, "#6e4628");
    vox(boardGroup, 34, 1.4, 5.2, 0, 15.6, BZ + 1.0, "#855632");
    for (let rx = -14; rx <= 14; rx += 7) vox(boardGroup, 1.2, 1.0, 6.8, rx, 17.0, BZ + 1.2, "#784c2b");
    for (const [vx, col] of [[-13, "#e85d7c"], [-4, "#ff99b8"], [6, "#e85d7c"], [13, "#ffcb3c"]]) {
      vox(boardGroup, 4.2, 2.8, 3.0, vx, 16.4, BZ + 1.8, "#4c9142");
      vox(boardGroup, 1.6, 1.4, 1.6, vx, 18.0, BZ + 2.2, col);
    }
  } else if (style === "courtyard") {
    // True hollow Romanesque cloister arcade with piers, bases, capitals, open arches, and terracotta roof
    vox(boardGroup, BOARD_W + 3, 2.2, 4.2, 0, -0.4, BZ, "#b8ae9f");
    for (const px of [-36, -18, 0, 18, 36]) {
      vox(boardGroup, 4.0, 1.2, 4.0, px, 1.8, BZ, "#c9beab");
      vox(boardGroup, 2.8, 9.6, 2.8, px, 3.0, BZ, "#e2d7c5");
      vox(boardGroup, 4.0, 1.2, 4.0, px, 12.6, BZ, "#c9beab");
    }
    // Arch lintels & curved corner spandrels between piers
    for (const ax of [-27, -9, 9, 27]) {
      vox(boardGroup, 15.2, 2.6, 3.0, ax, 11.8, BZ, "#dad0be");
      vox(boardGroup, 3.4, 2.2, 3.0, ax - 5.8, 9.8, BZ, "#dad0be");
      vox(boardGroup, 3.4, 2.2, 3.0, ax + 5.8, 9.8, BZ, "#dad0be");
    }
    pitchedRoof(vox, boardGroup, 0, 14.4, BZ, BOARD_W + 4, 6.0, 3, "#a84c3a", "#853829", "x");
  } else if (style === "meadow") {
    // Rolling sculpted green hills + split-rail fence + wildflowers
    mountain3D(vox, boardGroup, -22, -0.4, BZ - 4.5, 36, 12, 11, "#62a34c", "#549440", 0);
    mountain3D(vox, boardGroup, 20, -0.4, BZ - 5.5, 42, 13, 14, "#5a9c46", "#4c8a3b", 0);
    for (let x = -36; x <= 36; x += 12) vox(boardGroup, 1.5, 5.0, 1.5, x, -0.2, BZ + 1.2, "#8c5c2e");
    vox(boardGroup, BOARD_W, 0.95, 0.85, 0, 3.4, BZ + 1.2, "#a6703b");
    vox(boardGroup, BOARD_W, 0.95, 0.85, 0, 1.7, BZ + 1.2, "#a6703b");
    // A little roofed bell gate behind the fence: kids hang a bell here (spots.js)
    for (const px of [-5.6, 5.6]) vox(boardGroup, 1.5, 13.8, 1.5, px, -0.2, BZ - 1.6, "#8c5c2e");
    vox(boardGroup, 13.4, 1.2, 1.8, 0, 13.6, BZ - 1.6, "#a6703b");
    pitchedRoof(vox, boardGroup, 0, 14.8, BZ - 1.6, 14.5, 5.4, 2, "#b8543f", "#8f3f2f", "x");
    for (const [fx, col] of [[-28, "#ffd93c"], [-10, "#ff7aa2"], [12, "#ffffff"], [28, "#ffcb3c"]]) {
      vox(boardGroup, 1.6, 1.1, 1.6, fx, 0, BZ - 0.6, "#5aa347");
      vox(boardGroup, 1.0, 0.9, 1.0, fx, 1.1, BZ - 0.6, col);
    }
  } else if (style === "hall") {
    // Timber-framed hall with dark oak posts, stone hearth chimney, recessed windows, and bunting
    vox(boardGroup, BOARD_W + 3, 15.0, 3.6, 0, -0.4, BZ - 0.6, "#e8dcc8");
    for (const tx of [-38, -22, -9, 9, 22, 38]) {
      vox(boardGroup, 1.8, 15.0, 4.0, tx, -0.4, BZ - 0.6, "#5c3921");
    }
    vox(boardGroup, BOARD_W + 4, 1.6, 4.2, 0, 13.6, BZ - 0.6, "#5c3921");
    // Stepped stone fireplace & glowing hearth
    vox(boardGroup, 16, 11.5, 4.4, 0, -0.4, BZ + 0.2, "#8f8980");
    vox(boardGroup, 11, 8.0, 3.6, 0, 11.1, BZ - 0.2, "#7d776f");
    vox(boardGroup, 17.6, 1.1, 5.0, 0, 10.6, BZ + 0.3, "#694127");
    vox(boardGroup, 8.6, 5.8, 4.6, 0, 0.2, BZ + 0.4, "#241917");
    const fireA = vox(boardGroup, 5.4, 2.5, 2.2, 0, 0.7, BZ + 1.4, "#ff781f", { emissive: "#ff5500", emissiveIntensity: 0.85 });
    const fireB = vox(boardGroup, 2.8, 1.7, 2.0, 0, 2.8, BZ + 1.4, "#ffe46a", { emissive: "#ffb326", emissiveIntensity: 0.8 });
    trackGlow(fireA, "#ff5500", 1.1);
    trackGlow(fireB, "#ffb326", 1.0);
    stageLights.push({ color: "#ff7e29", intensity: 1.9, distance: 46, x: 0, y: 3.5, z: BZ + 4, flicker: true });
    for (const wx of [-29, 29]) {
      const win = vox(boardGroup, 5.8, 5.8, 4.0, wx, 5.4, BZ - 0.5, "#ffe48f", { emissive: "#ffbe3b", emissiveIntensity: 0.5 });
      trackGlow(win, "#ffbe3b", 0.9);
      vox(boardGroup, 0.6, 5.8, 4.2, wx, 5.4, BZ - 0.5, "#5c3921");
      vox(boardGroup, 5.8, 0.6, 4.2, wx, 8.0, BZ - 0.5, "#5c3921");
    }
    const flagCols = ["#e05252", "#4e8fe0", "#f2c641", "#3ea666"];
    for (let i = -5; i <= 5; i++) {
      vox(boardGroup, 4.2, 2.4, 0.8, i * 6.8, 12.2 - (Math.abs(i) % 2), BZ + 1.8, flagCols[Math.abs(i) % 4]);
    }
  } else if (style === "snow") {
    // Authentic 3D snow-covered village church + two cozy snow cottages + pines + glowing Bethlehem star
    vox(boardGroup, 30, 11.5, 9.0, 0, -0.2, BZ - 1.5, "#d8e3f0");
    for (const sx of [-1, 1]) pitchedRoof(vox, boardGroup, sx * 10.7, 11.3, BZ - 1.5, 10.6, 10.6, 4, "#eef5fc", "#ffffff", "x"); // a gap for the tower
    openBelfry(vox, boardGroup, BZ - 1.5, { y: 11.3, w: 11, d: 9.6, h: 13.7, base: 5.4, beam: 1.6, wall: "#e2ecf7", dark: "#50607a" }); // kids hang a bell here (spots.js)
    pitchedRoof(vox, boardGroup, 0, 25.0, BZ - 1.5, 12, 8.6, 4, "#ffffff", "#dbe8f5", "x");
    vox(boardGroup, 0.8, 3.6, 0.8, 0, 30.8, BZ - 1.5, "#ffd84d");
    vox(boardGroup, 2.6, 0.8, 0.8, 0, 32.8, BZ - 1.5, "#ffd84d");
    for (const wx of [-8.5, 8.5]) {
      const win = vox(boardGroup, 4.2, 5.8, 1.4, wx, 3.8, BZ + 2.6, "#ffcb47", { emissive: "#ffaa1c", emissiveIntensity: 0.8 });
      trackGlow(win, "#ffaa1c", 1.1);
      vox(boardGroup, 0.45, 5.8, 1.6, wx, 3.8, BZ + 2.6, "#50463c");
    }
    // Flanking miniature snowy cottages & pine trees
    house3D(vox, trackGlow, boardGroup, -28, -0.2, BZ - 1.5, 13, 6.2, 8, { wall: "#c7d4e6", roof: "#f5f9ff", eave: "#ffffff", trim: "#eef4fc", win: "#ffcb47", porch: false });
    house3D(vox, trackGlow, boardGroup, 28, -0.2, BZ - 1.5, 13, 6.2, 8, { wall: "#c7d4e6", roof: "#f5f9ff", eave: "#ffffff", trim: "#eef4fc", win: "#ffcb47", porch: false });
    pineTree3D(vox, boardGroup, -18, -0.2, BZ + 0.5, 0.85, true);
    pineTree3D(vox, boardGroup, 18, -0.2, BZ + 0.5, 0.85, true);
    // 3D Bethlehem Star + twinkling night stars
    for (const [sx, sy] of [[-32, 23], [-18, 28], [22, 27], [34, 22], [-10, 32], [12, 31]]) {
      const st = vox(boardGroup, 1.2, 1.2, 1.2, sx, sy, BZ - 2, "#fff5c0", { emissive: "#ffd24c", emissiveIntensity: 0.85 });
      trackGlow(st, "#ffd24c", 1.1);
    }
    const b1 = vox(boardGroup, 2.2, 6.8, 1.4, 0, 34.5, BZ + 1.0, "#ffd84d", { emissive: "#ffb300", emissiveIntensity: 0.9 });
    const b2 = vox(boardGroup, 6.8, 2.2, 1.4, 0, 36.8, BZ + 1.0, "#ffd84d", { emissive: "#ffb300", emissiveIntensity: 0.9 });
    trackGlow(b1, "#ffb300", 1.1);
    trackGlow(b2, "#ffb300", 1.1);
    stageLights.push({ color: "#ffd24c", intensity: 1.4, distance: 48, x: 0, y: 12, z: BZ + 6, flicker: false });
  } else if (style === "hilltop") {
    // Sculpted cliff crags + deeply recessed vaulted stone grotto + votives + floating clouds
    mountain3D(vox, boardGroup, -20, -0.4, BZ - 3.5, 28, 11, 14, "#877f75", "#756d64", 0);
    mountain3D(vox, boardGroup, 20, -0.4, BZ - 3.5, 28, 11, 15, "#877f75", "#756d64", 0);
    mountain3D(vox, boardGroup, 0, -0.4, BZ - 4.0, 26, 12, 20, "#9c9489", "#877f75", 0);
    // Recessed vaulted grotto opening
    vox(boardGroup, 13, 9.6, 5.2, 0, 2.8, BZ + 0.5, "#6b645c");
    const niche = vox(boardGroup, 9.2, 7.6, 3.2, 0, 3.6, BZ + 1.8, "#5a9fe0", { emissive: "#2f6db5", emissiveIntensity: 0.35 });
    trackGlow(niche, "#2f6db5", 0.55);
    for (const cx of [-3.2, 0, 3.2]) {
      const v = vox(boardGroup, 1.0, 2.0, 1.0, cx, 3.8, BZ + 3.4, "#ffe26a", { emissive: "#ff9d00", emissiveIntensity: 0.8 });
      trackGlow(v, "#ff9d00", 1.0);
    }
    cloudPuff(vox, boardGroup, -30, 18, BZ + 1.5, 1.1);
    cloudPuff(vox, boardGroup, 30, 19, BZ + 1.5, 1.1);
  } else if (style === "moon") {
    // Sculpted 3D lunar ridges + stepped spherical voxel planet Earth
    mountain3D(vox, boardGroup, -28, -0.2, BZ - 2.0, 22, 10, 12, "#6a7284", "#586070", 0);
    mountain3D(vox, boardGroup, 28, -0.2, BZ - 2.0, 24, 10, 14, "#6a7284", "#586070", 0);
    mountain3D(vox, boardGroup, -12, -0.2, BZ - 1.5, 14, 8, 8, "#7c8498", "#6a7284", 0);
    // True 3D stepped spherical Earth
    const ez = BZ - 5.5, ey = 21;
    const layers = [
      { dy: -7, w: 8, d: 6, c: "#ffffff" },
      { dy: -5, w: 13, d: 9, c: "#2d7ce6" },
      { dy: -2, w: 16, d: 11, c: "#2d7ce6" },
      { dy: 1, w: 16, d: 11, c: "#2d7ce6" },
      { dy: 4, w: 13, d: 9, c: "#2d7ce6" },
      { dy: 6.5, w: 8, d: 6, c: "#ffffff" },
    ];
    for (const l of layers) {
      const e = vox(boardGroup, l.w, 2.8, l.d, 0, ey + l.dy, ez, l.c, { emissive: l.c === "#2d7ce6" ? "#16489c" : "#94a3b8", emissiveIntensity: 0.28 });
      trackGlow(e, l.c, 0.4);
    }
    vox(boardGroup, 6.2, 5.4, 11.8, -2.8, ey - 1.5, ez, "#4cb85b", { emissive: "#2c7a38", emissiveIntensity: 0.22 });
    vox(boardGroup, 5.2, 4.4, 11.8, 3.2, ey + 0.5, ez, "#4cb85b", { emissive: "#2c7a38", emissiveIntensity: 0.22 });
  } else if (style === "clouds") {
    // 7-band rainbow arch + golden sky-gate + 10 floating clouds above AND around the stage!
    const rainbow = ["#ff5a65", "#ff9a3c", "#ffd93c", "#54c86a", "#4da6ff", "#6e6be8", "#c46ce8"];
    rainbow.forEach((col, band) => {
      const r = 35 - band * 2.1;
      for (let step = -8; step <= 8; step++) {
        const a = (step / 8) * 1.28;
        vox(boardGroup, 4.2, 2.4, 2.4, Math.sin(a) * r, Math.cos(a) * r - 3, BZ - 1.4, col, { emissive: col, emissiveIntensity: 0.24 });
      }
    });
    // Pearlescent golden sky-gate
    for (const px of [-7, 7]) vox(boardGroup, 2.2, 10.5, 2.2, px, 0, BZ + 1.0, "#ffd85e");
    vox(boardGroup, 19, 1.8, 2.6, 0, 10.5, BZ + 1.0, "#ffe48f");
    // Floating clouds above AND around the stage
    const cloudSpots = [
      [-34, 22, -26, 1.0], [34, 24, -22, 1.05], [-10, 29, -32, 0.9], [16, 27, -28, 0.95],
      [-52, 4, -8, 1.15], [52, 2, 12, 1.1], [-48, -5, 26, 0.95], [48, -4, -24, 0.95],
    ];
    for (const [cx, cy, cz, sc] of cloudSpots) {
      const c = cloudPuff(vox, boardGroup, cx, cy, cz, sc);
      stageClouds.push({ group: c, baseX: cx, baseY: cy, speed: 1.2 + Math.abs(cx % 3) * 0.4, phase: cx * 0.2 });
    }
  } else if (style === "cabin") {
    // 3D notched log cabin with overhanging shake roof, porch, stone chimney, glowing window + pines
    house3D(vox, trackGlow, boardGroup, -10, -0.2, BZ - 3.5, 26, 10.5, 12, {
      wall: "#85522d", roof: "#5c3518", eave: "#4a2a12", trim: "#6e4222", door: "#4a2812", win: "#ffd95e", chimney: true, porch: true,
    });
    // Overlapping corner log ends
    for (let ly = 1.6; ly <= 10.2; ly += 2.1) {
      vox(boardGroup, 28.4, 1.1, 1.1, -10, ly, BZ - 9.2, "#6e4222");
      vox(boardGroup, 28.4, 1.1, 1.1, -10, ly, BZ + 2.2, "#6e4222");
    }
    stageLights.push({ color: "#ffbe55", intensity: 1.55, distance: 38, x: -10, y: 6.5, z: BZ + 5, flicker: true });
    pineTree3D(vox, boardGroup, 20, -0.2, BZ - 1.5, 1.1, false);
    pineTree3D(vox, boardGroup, 31, -0.2, BZ - 2.5, 0.9, false);
    pineTree3D(vox, boardGroup, -31, -0.2, BZ - 1.0, 1.0, false);
  } else if (style === "suburb") {
    // Pointed white picket fence + 3 detailed 3D storybook houses with pitched roofs, shutters & porches + yard trees
    vox(boardGroup, BOARD_W + 2, 0.9, 0.8, 0, 1.6, BZ + 2.4, "#ffffff");
    for (let x = -38; x <= 38; x += 4) {
      vox(boardGroup, 1.5, 3.6, 1.0, x, -0.2, BZ + 2.4, "#ffffff");
      vox(boardGroup, 0.8, 0.7, 1.0, x, 3.4, BZ + 2.4, "#ffffff");
    }
    house3D(vox, trackGlow, boardGroup, -26, -0.2, BZ - 3.5, 16, 8.6, 11, { wall: "#f4e3c3", roof: "#d84c44", eave: "#b53a33", win: "#ffe896" });
    house3D(vox, trackGlow, boardGroup, 0, -0.2, BZ - 4.0, 17, 9.6, 12, { wall: "#dbeeff", roof: "#3c6cb0", eave: "#2c538a", win: "#ffe896" });
    house3D(vox, trackGlow, boardGroup, 26, -0.2, BZ - 3.5, 16, 8.6, 11, { wall: "#ffe4d9", roof: "#d98b26", eave: "#b56f18", win: "#ffe896" });
    sakuraTree3D(vox, boardGroup, -13, -0.2, BZ + 0.2, 0.7);
    pineTree3D(vox, boardGroup, 13, -0.2, BZ + 0.2, 0.72, false);
  } else if (style === "fuji") {
    // True 3D sculpted conical Mount Fuji + curved-eave crimson Torii gate + 3D sakura trees
    mountain3D(vox, boardGroup, 0, -0.2, BZ - 8.5, 62, 22, 29, "#4b6b9e", "#597bb0", 9.5);
    // Curved-eave Crimson Torii Gate
    for (const tx of [-8.0, 8.0]) {
      vox(boardGroup, 2.8, 1.4, 2.8, tx, -0.2, BZ + 2.0, "#373d47");
      vox(boardGroup, 2.0, 12.2, 2.0, tx, 1.2, BZ + 2.0, "#d93535");
    }
    vox(boardGroup, 21.5, 1.5, 1.8, 0, 9.6, BZ + 2.0, "#d93535");
    vox(boardGroup, 1.8, 2.4, 2.0, 0, 11.1, BZ + 2.0, "#242428"); // central tablet
    vox(boardGroup, 24.5, 1.8, 2.6, 0, 13.0, BZ + 2.0, "#d93535");
    vox(boardGroup, 27.5, 1.4, 3.0, 0, 14.8, BZ + 2.0, "#242428");
    // Upturned kasagi tips
    vox(boardGroup, 2.4, 1.4, 3.0, -13.6, 15.6, BZ + 2.0, "#242428");
    vox(boardGroup, 2.4, 1.4, 3.0, 13.6, 15.6, BZ + 2.0, "#242428");
    sakuraTree3D(vox, boardGroup, -28, -0.2, BZ + 0.5, 1.05);
    sakuraTree3D(vox, boardGroup, 28, -0.2, BZ + 0.5, 1.05);
  } else if (style === "islands") {
    // Sculpted 3D tropical volcanic island + curved coconut palms + wooden dock posts
    mountain3D(vox, boardGroup, 0, -0.4, BZ - 5.5, 34, 15, 15, "#3ea354", "#54b868", 0);
    vox(boardGroup, 12, 0.8, 6.5, 0, 14.2, BZ - 5.5, "#6b472b"); // volcanic crater rim
    vox(boardGroup, 40, 0.7, 3.0, 0, -0.2, BZ + 0.5, "#bdf7ff");
    palmTree3D(vox, boardGroup, -29, -0.2, BZ + 1.0, 1);
    palmTree3D(vox, boardGroup, 29, -0.2, BZ + 1.0, -1);
    // Small wooden pier posts in water at right cove
    vox(boardGroup, 1.2, 2.8, 1.2, tileCoord(6) - 2.5, -1.6, tileCoord(1), "#6b4325");
    vox(boardGroup, 1.2, 2.8, 1.2, tileCoord(6) + 2.5, -1.6, tileCoord(1), "#6b4325");
  } else if (style === "theater") {
    // Faithful port of Workshop 2's Puppet Theater proscenium box
    const wallH = 32;
    // Front burgundy apron & 5 brass footlight hoods
    vox(boardGroup, BOARD_W + 5.6, 3.6, 3.2, 0, -1.8, BOARD_W / 2 + 1.6, "#301720");
    for (let fx = -28; fx <= 28; fx += 14) {
      vox(boardGroup, 2.2, 1.1, 1.4, fx, 0.0, BOARD_W / 2 + 1.2, "#d8a84e", { roughness: 0.35, metalness: 0.55 });
      const bulb = vox(boardGroup, 1.2, 0.65, 0.65, fx, 0.25, BOARD_W / 2 + 0.4, "#ffe58f", { emissive: "#ffbf47", emissiveIntensity: 0.85 });
      trackGlow(bulb, "#ffbf47", 1.1);
    }

    // Side wing flats (left & right theater walls)
    vox(boardGroup, 1.8, wallH, BOARD_W + 4, -BOARD_W / 2 - 1.4, -0.4, 0, "#240e17");
    vox(boardGroup, 1.8, wallH, BOARD_W + 4, BOARD_W / 2 + 1.4, -0.4, 0, "#240e17");

    // Carved Gilded Proscenium Pillars & Overhead Header Arch at front (+Z)
    for (const sx of [-BOARD_W / 2 - 1.2, BOARD_W / 2 + 1.2]) {
      vox(boardGroup, 3.6, wallH + 2, 2.8, sx, -0.4, BOARD_W / 2 + 0.8, "#3b1320");
      vox(boardGroup, 1.2, wallH + 2, 3.2, sx, -0.4, BOARD_W / 2 + 0.8, "#d8a84e", { roughness: 0.35, metalness: 0.55 });
    }
    const header = vox(boardGroup, BOARD_W + 6.4, 4.8, 3.0, 0, wallH - 2.6, BOARD_W / 2 + 0.8, "#3b1320");
    const goldTrim = vox(boardGroup, BOARD_W + 2.4, 1.1, 3.2, 0, wallH - 3.4, BOARD_W / 2 + 0.8, "#d8a84e", { roughness: 0.35, metalness: 0.55 });
    autoFadeObjs.push(header, goldTrim);

    // Painted Canvas Theatrical Scenic Backdrop on back wall (-Z)
    const bdCanvas = document.createElement("canvas");
    bdCanvas.width = 1024;
    bdCanvas.height = 512;
    const bdCtx = bdCanvas.getContext("2d");
    drawTheaterBackdrop(bdCtx, bdCanvas.width, bdCanvas.height);
    const bdTex = new THREE.CanvasTexture(bdCanvas);
    bdTex.encoding = THREE.sRGBEncoding;
    const bdMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(BOARD_W + 1, wallH - 1),
      new THREE.MeshBasicMaterial({ map: bdTex })
    );
    bdMesh.position.set(0, (wallH - 1) / 2, -BOARD_W / 2 - 0.5);
    bdMesh.userData.skipStyle = true;
    boardGroup.add(bdMesh);

    // Two small gilded shelves on the back wall, to stand things on (spots.js)
    for (const sx of [-20, 20]) {
      vox(boardGroup, 9, 0.9, 4.4, sx, 16, -BOARD_W / 2 + 1.7, "#d8a84e", { roughness: 0.35, metalness: 0.55 });
      vox(boardGroup, 3, 1.4, 2.2, sx, 14.6, -BOARD_W / 2 + 0.6, "#a87c34", { roughness: 0.35, metalness: 0.55 });
    }

    // Animated Pleated Crimson Velvet Curtains at front proscenium arch
    const curtainL = new THREE.Group();
    const curtainR = new THREE.Group();
    const panels = 8;
    const pw = (BOARD_W / 2 + 1.0) / panels;
    for (let i = 0; i < panels; i++) {
      const hex = i % 2 === 0 ? "#9e1b32" : "#7d1426";
      vox(curtainL, pw, wallH - 3.6, 1.2, (i + 0.5) * pw, -0.2, (i % 2) * 0.4, hex);
      vox(curtainR, pw, wallH - 3.6, 1.2, (i + 0.5) * pw, -0.2, (i % 2) * 0.4, hex);
    }
    curtainL.position.z = BOARD_W / 2 - 1.2;
    curtainR.position.z = BOARD_W / 2 - 1.2;
    boardGroup.add(curtainL, curtainR);

    // 3 Overhead Volumetric Spotlight Cones + practical light anchors
    const cones = [];
    const spotSpecs = [
      { x: -20, tx: -12, col: "#ffbf66", int: 1.65 },
      { x: 0, tx: 0, col: "#fff6e8", int: 2.2 },
      { x: 20, tx: 12, col: "#7ec8ff", int: 1.5 },
    ];
    for (const sp of spotSpecs) {
      const coneGeo = new THREE.ConeGeometry(15, 34, 24, 1, true);
      coneGeo.translate(0, -17, 0);
      const coneMat = new THREE.MeshBasicMaterial({
        color: sp.col,
        transparent: true,
        opacity: 0.085,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(sp.x, wallH - 3.5, 10);
      cone.lookAt(sp.tx, 0, -2);
      cone.rotateX(-Math.PI / 2);
      cone.userData.skipStyle = true;
      boardGroup.add(cone);
      cones.push(cone);
      stageLights.push({ color: sp.col, intensity: sp.int, distance: 62, x: sp.x, y: 20, z: 2, flicker: false });
    }

    // Floating golden dust motes inside the spotlight beams
    const moteCount = 95;
    const motePos = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePos[i * 3] = (Math.random() - 0.5) * (BOARD_W - 8);
      motePos[i * 3 + 1] = 2 + Math.random() * (wallH - 6);
      motePos[i * 3 + 2] = (Math.random() - 0.5) * (BOARD_W - 10);
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
    dustMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        color: 0xffe099,
        size: 0.65,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );
    dustMotes.userData.skipStyle = true;
    boardGroup.add(dustMotes);

    theaterRig = {
      setCurtain(pct) {
        const t = Math.max(0, Math.min(100, pct)) / 100;
        const compress = 1 - t * 0.82;
        const halfSpan = BOARD_W / 2 + 1.0;
        curtainL.scale.x = compress;
        curtainL.position.x = -halfSpan;
        curtainR.scale.x = compress;
        curtainR.position.x = halfSpan - halfSpan * compress;
      },
      setSpotBrightness(mult) {
        const m = Math.max(0, mult);
        for (const c of cones) {
          c.visible = m > 0.03;
          c.material.opacity = Math.min(0.22, 0.08 * m);
        }
      },
    };
    theaterRig.setCurtain(85);
  }

  return { tileHeights, waterDepths, waterTiles, emissiveWindows, theaterRig, stageLights, stageClouds, dustMotes, autoFadeObjs };
}
