// Real Three.js 3D Collectible Card Engine for Saints Match Workshop.
// Uses ONE shared WebGLRenderer with scissor/viewport clipping to render beveled 3D card slabs
// and custom GLSL shaders (Holographic, Brushed Embossed Silver Foil, Leaded Backlit Stained Glass).

const THREE = window.THREE;

// ────────────────────── GEOMETRY (BEVELED CARD SLAB + FRONT/BACK PLATES) ──────────────────────

function makeRoundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function normalizeFaceUvs(geo, w, h) {
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = pos.getX(i) / w + 0.5;
    uvs[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
}

const CARD_W = 2.0;
const CARD_H = 2.4;
const CARD_R = 0.16;

let sharedGeos = null;
function getGeos() {
  if (sharedGeos) return sharedGeos;
  const shape = makeRoundedRectShape(CARD_W, CARD_H, CARD_R);
  const rimGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.056,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 10,
  });
  rimGeo.center();

  const frontGeo = new THREE.ShapeGeometry(shape, 10);
  normalizeFaceUvs(frontGeo, CARD_W, CARD_H);

  const backGeo = frontGeo.clone();
  backGeo.rotateY(Math.PI);

  sharedGeos = { rimGeo, frontGeo, backGeo };
  return sharedGeos;
}

// ────────────────────── PROCEDURAL CANVAS TEXTURES & RELIEF MAPS ──────────────────────

const TW = 512;
const TH = 614;

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCross(ctx, cx, cy, armH, armW, thick, fill, stroke = null) {
  ctx.fillStyle = fill;
  if (stroke) ctx.strokeStyle = stroke;
  const r = thick / 2;
  ctx.fillRect(cx - r, cy - armH * 0.48, thick, armH);
  ctx.fillRect(cx - armW / 2, cy - armH * 0.18, armW, thick);
  if (stroke) {
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - r, cy - armH * 0.48, thick, armH);
    ctx.strokeRect(cx - armW / 2, cy - armH * 0.18, armW, thick);
  }
}

const backCache = new Map();

function getBackMaps(designKey) {
  if (backCache.has(designKey)) return backCache.get(designKey);

  const baseCan = document.createElement("canvas");
  baseCan.width = TW;
  baseCan.height = TH;
  const ctx = baseCan.getContext("2d");

  const relCan = document.createElement("canvas");
  relCan.width = TW;
  relCan.height = TH;
  const rctx = relCan.getContext("2d");

  const maskCan = document.createElement("canvas");
  maskCan.width = TW;
  maskCan.height = TH;
  const mctx = maskCan.getContext("2d");

  // Default masks
  rctx.fillStyle = "rgb(128,128,0)";
  rctx.fillRect(0, 0, TW, TH);
  mctx.fillStyle = "rgb(0,255,0)"; // G = foil/glass active area
  mctx.fillRect(0, 0, TW, TH);

  if (designKey === "classic" || designKey === "holo") {
    const g = ctx.createLinearGradient(0, 0, TW, TH);
    if (designKey === "holo") {
      g.addColorStop(0, "#2f4e9c");
      g.addColorStop(0.5, "#3b3f91");
      g.addColorStop(1, "#1e3268");
    } else {
      g.addColorStop(0, "#35549e");
      g.addColorStop(1, "#213668");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, TW, TH);

    ctx.strokeStyle = "#f7f1e3";
    ctx.lineWidth = 20;
    roundRectPath(ctx, 10, 10, TW - 20, TH - 20, 28);
    ctx.stroke();

    if (designKey === "holo") {
      ctx.strokeStyle = "rgba(255,212,92,0.4)";
      ctx.lineWidth = 4;
      roundRectPath(ctx, 38, 38, TW - 76, TH - 76, 18);
      ctx.stroke();
    }
    drawCross(ctx, TW / 2, TH / 2, 210, 142, 34, "#ffd45c");
  } else if (designKey === "silver") {
    // Rich brushed pewter-silver metallic background + fine brushed lines + embossed relief
    const bg = ctx.createLinearGradient(0, 0, TW, TH);
    bg.addColorStop(0, "#b8c5d4");
    bg.addColorStop(0.35, "#7c8b9e");
    bg.addColorStop(0.65, "#aebbc9");
    bg.addColorStop(1, "#5d6b7d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, TW, TH);

    // Subtle horizontal brushed-metal striations in base & relief G channel
    rctx.fillStyle = "rgb(30,128,0)";
    rctx.fillRect(0, 0, TW, TH);
    for (let y = 0; y < TH; y += 2) {
      const a = 0.04 + ((y * 37) % 11) * 0.008;
      ctx.fillStyle = y % 4 === 0 ? `rgba(255,255,255,${a})` : `rgba(22,32,48,${a})`;
      ctx.fillRect(0, y, TW, 1);
      const gv = 90 + ((y * 53) % 75);
      rctx.fillStyle = `rgb(30,${gv},0)`;
      rctx.fillRect(0, y, TW, 1);
    }

    // Filigree border + corner studs in base & high emboss in R channel
    ctx.strokeStyle = "#e8eff7";
    ctx.lineWidth = 18;
    roundRectPath(ctx, 18, 18, TW - 36, TH - 36, 26);
    ctx.stroke();

    ctx.strokeStyle = "#5c6a7d";
    ctx.lineWidth = 5;
    roundRectPath(ctx, 44, 44, TW - 88, TH - 88, 18);
    ctx.stroke();

    ctx.strokeStyle = "#dbe6f2";
    ctx.lineWidth = 3;
    roundRectPath(ctx, 54, 54, TW - 108, TH - 108, 14);
    ctx.stroke();

    // Raised relief height map (R channel) for 3D embossed border, circle & cross
    rctx.strokeStyle = "rgb(235,130,0)";
    rctx.lineWidth = 16;
    roundRectPath(rctx, 22, 22, TW - 44, TH - 44, 24);
    rctx.stroke();
    rctx.lineWidth = 8;
    roundRectPath(rctx, 48, 48, TW - 96, TH - 96, 16);
    rctx.stroke();

    // Central raised medallion ring + gothic cross
    ctx.strokeStyle = "#eef4fb";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(TW / 2, TH / 2, 128, 0, Math.PI * 2);
    ctx.stroke();

    rctx.strokeStyle = "rgb(245,135,0)";
    rctx.lineWidth = 14;
    rctx.beginPath();
    ctx.arc(TW / 2, TH / 2, 128, 0, Math.PI * 2);
    rctx.stroke();

    drawCross(ctx, TW / 2, TH / 2, 200, 138, 32, "#f3f7fc", "#68778c");
    rctx.fillStyle = "rgb(255,140,0)";
    drawCross(rctx, TW / 2, TH / 2, 198, 136, 32, "rgb(255,140,0)");
  } else if (designKey === "glass") {
    // Rich cathedral rose window + gothic lancet stained glass panes + lead cames + wave glass relief
    const cx = TW / 2;
    const cy = TH / 2;
    const jewels = ["#d4223e", "#1b55c4", "#eba31c", "#198c58", "#8732b5", "#e26820"];

    // Outer radial stained glass wedges
    const wedges = 16;
    for (let i = 0; i < wedges; i++) {
      const a0 = (i / wedges) * Math.PI * 2 - Math.PI / 2;
      const a1 = ((i + 1) / wedges) * Math.PI * 2 - Math.PI / 2;
      ctx.fillStyle = jewels[i % jewels.length];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 460, a0, a1);
      ctx.closePath();
      ctx.fill();
    }

    // Mid jewel ring petals (alternating vibrant hues)
    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      const a1 = ((i + 1) / 8) * Math.PI * 2;
      ctx.fillStyle = jewels[(i * 2 + 1) % jewels.length];
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, 192, a0, a1);
      ctx.closePath();
      ctx.fill();
    }

    // Center radiant gold-amber glass halo
    const rad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 114);
    rad.addColorStop(0, "#fff8cf");
    rad.addColorStop(0.55, "#ffcf4d");
    rad.addColorStop(1, "#e89216");
    ctx.fillStyle = rad;
    ctx.beginPath();
    ctx.arc(cx, cy, 114, 0, Math.PI * 2);
    ctx.fill();

    // Subtle wavy antique glass mottling in relief G channel
    rctx.fillStyle = "rgb(0,128,0)";
    rctx.fillRect(0, 0, TW, TH);
    for (let i = 0; i < 180; i++) {
      const gx = ((i * 197) % TW);
      const gy = ((i * 271) % TH);
      const gr = 18 + (i % 24);
      const g = rctx.createRadialGradient(gx, gy, 2, gx, gy, gr);
      g.addColorStop(0, "rgba(0,220,0,0.22)");
      g.addColorStop(1, "rgba(0,128,0,0)");
      rctx.fillStyle = g;
      rctx.beginPath();
      rctx.arc(gx, gy, gr, 0, Math.PI * 2);
      rctx.fill();
    }

    // Draw dark hammered lead cames in BOTH color canvas & R channel of relief map!
    const drawCames = (c, strokeStyle, widthScale = 1) => {
      c.strokeStyle = strokeStyle;
      c.lineCap = "round";

      // Outer border lead frame + corner diamond mullions
      c.lineWidth = 22 * widthScale;
      roundRectPath(c, 11, 11, TW - 22, TH - 22, 26);
      c.stroke();

      c.lineWidth = 10 * widthScale;
      roundRectPath(c, 42, 42, TW - 84, TH - 84, 18);
      c.stroke();

      // Radial spoke lead cames
      for (let i = 0; i < wedges; i++) {
        const a = (i / wedges) * Math.PI * 2 - Math.PI / 2;
        const innerR = i % 2 === 0 ? 114 : 192;
        c.lineWidth = (i % 2 === 0 ? 9 : 7) * widthScale;
        c.beginPath();
        c.moveTo(cx + Math.cos(a) * innerR, cy + Math.sin(a) * innerR);
        c.lineTo(cx + Math.cos(a) * 440, cy + Math.sin(a) * 440);
        c.stroke();
      }

      // Concentric cathedral rings
      c.lineWidth = 12 * widthScale;
      c.beginPath();
      c.arc(cx, cy, 192, 0, Math.PI * 2);
      c.stroke();

      c.lineWidth = 11 * widthScale;
      c.beginPath();
      c.arc(cx, cy, 114, 0, Math.PI * 2);
      c.stroke();
    };

    drawCames(ctx, "#181920", 1);
    drawCames(rctx, "rgb(255,128,0)", 1.15);

    // Bold lead-trimmed cross at center
    drawCross(ctx, cx, cy, 166, 114, 24, "#1e1c24");
    drawCross(ctx, cx, cy, 156, 104, 12, "#ffe88e");
    drawCross(rctx, cx, cy, 168, 116, 26, "rgb(255,128,0)");
  }

  const baseTex = new THREE.CanvasTexture(baseCan);
  const relTex = new THREE.CanvasTexture(relCan);
  const maskTex = new THREE.CanvasTexture(maskCan);
  [baseTex, relTex, maskTex].forEach((t) => {
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
  });

  const maps = { baseTex, relTex, maskTex };
  backCache.set(designKey, maps);
  return maps;
}

const frontCache = new Map();

function darkenColor(hex, factor, slateBlend = 0.25) {
  const clean = (hex || "#e8dec8").replace("#", "");
  const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16) || 0xe8dec8;
  const r = Math.round((((n >> 16) & 255) * factor) * (1 - slateBlend) + 46 * slateBlend);
  const g = Math.round((((n >> 8) & 255) * factor) * (1 - slateBlend) + 60 * slateBlend);
  const b = Math.round(((n & 255) * factor) * (1 - slateBlend) + 90 * slateBlend);
  return `rgb(${r},${g},${b})`;
}

function buildFrontMaps(item, { artMode, thumbImg, designKey, stateKey, showLabels = true }) {
  const key = `${item.id}:${artMode}:${designKey}:${stateKey}:${showLabels ? 1 : 0}:${thumbImg ? 1 : 0}`;
  if (frontCache.has(key)) return frontCache.get(key);

  const baseCan = document.createElement("canvas");
  baseCan.width = TW;
  baseCan.height = TH;
  const ctx = baseCan.getContext("2d");

  const relCan = document.createElement("canvas");
  relCan.width = TW;
  relCan.height = TH;
  const rctx = relCan.getContext("2d");

  const maskCan = document.createElement("canvas");
  maskCan.width = TW;
  maskCan.height = TH;
  const mctx = maskCan.getContext("2d");

  rctx.fillStyle = "rgb(40,128,0)";
  rctx.fillRect(0, 0, TW, TH);
  mctx.fillStyle = "rgb(0,255,0)";
  mctx.fillRect(0, 0, TW, TH);

  // Base card field
  if (designKey === "silver") {
    const bg = ctx.createLinearGradient(0, 0, TW, TH);
    bg.addColorStop(0, "#cad4e0");
    bg.addColorStop(0.5, "#aebbd0");
    bg.addColorStop(1, "#8e9eb3");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, TW, TH);
    for (let y = 0; y < TH; y += 2) {
      ctx.fillStyle = y % 4 === 0 ? "rgba(255,255,255,0.08)" : "rgba(28,40,58,0.06)";
      ctx.fillRect(0, y, TW, 1);
      rctx.fillStyle = `rgb(30,${96 + ((y * 31) % 60)},0)`;
      rctx.fillRect(0, y, TW, 1);
    }
    ctx.strokeStyle = "#e2ebf4";
    ctx.lineWidth = 22;
    roundRectPath(ctx, 11, 11, TW - 22, TH - 22, 24);
    ctx.stroke();
    rctx.strokeStyle = "rgb(230,130,0)";
    rctx.lineWidth = 20;
    roundRectPath(rctx, 14, 14, TW - 28, TH - 28, 22);
    rctx.stroke();
  } else if (designKey === "glass") {
    // Leaded stained glass bezel around crisp bright inner parchment window!
    const segs = [
      [0, 0, TW / 2, TH / 2, "#cf2440"],
      [TW / 2, 0, TW, TH / 2, "#1f54bc"],
      [0, TH / 2, TW / 2, TH, "#1b8958"],
      [TW / 2, TH / 2, TW, TH, "#e49d1a"],
    ];
    for (const [x0, y0, x1, y1, col] of segs) {
      ctx.fillStyle = col;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
    // Corner diagonal stained panes
    ctx.fillStyle = "#8a32b6";
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150, 0); ctx.lineTo(0, 160); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#eba31c";
    ctx.beginPath(); ctx.moveTo(TW, 0); ctx.lineTo(TW - 150, 0); ctx.lineTo(TW, 160); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#1f54bc";
    ctx.beginPath(); ctx.moveTo(0, TH); ctx.lineTo(150, TH); ctx.lineTo(0, TH - 160); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#cf2440";
    ctx.beginPath(); ctx.moveTo(TW, TH); ctx.lineTo(TW - 150, TH); ctx.lineTo(TW, TH - 160); ctx.closePath(); ctx.fill();

    // Lead cames on glass bezel
    ctx.strokeStyle = "#191a22";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(TW / 2, 0); ctx.lineTo(TW / 2, TH);
    ctx.moveTo(0, TH / 2); ctx.lineTo(TW, TH / 2);
    ctx.stroke();

    rctx.strokeStyle = "rgb(255,128,0)";
    rctx.lineWidth = 14;
    rctx.beginPath();
    rctx.moveTo(TW / 2, 0); rctx.lineTo(TW / 2, TH);
    rctx.moveTo(0, TH / 2); rctx.lineTo(TW, TH / 2);
    rctx.stroke();

    // Crisp inner parchment window (G=0 in mask so parchment isn't darkened by stained glass glow)
    const pad = 34;
    const wg = ctx.createRadialGradient(TW / 2, TH * 0.42, 20, TW / 2, TH * 0.5, 340);
    wg.addColorStop(0, "#ffffff");
    wg.addColorStop(1, item.cardBg || "#fff7e2");
    ctx.fillStyle = wg;
    roundRectPath(ctx, pad, pad, TW - pad * 2, TH - pad * 2, 20);
    ctx.fill();

    ctx.strokeStyle = "#1c1c24";
    ctx.lineWidth = 10;
    roundRectPath(ctx, pad, pad, TW - pad * 2, TH - pad * 2, 20);
    ctx.stroke();

    mctx.fillStyle = "rgb(0,0,0)";
    roundRectPath(mctx, pad + 4, pad + 4, TW - (pad + 4) * 2, TH - (pad + 4) * 2, 18);
    mctx.fill();

    rctx.strokeStyle = "rgb(255,128,0)";
    rctx.lineWidth = 12;
    roundRectPath(rctx, pad, pad, TW - pad * 2, TH - pad * 2, 20);
    rctx.stroke();
  } else {
    ctx.fillStyle = item.cardBg || "#fff7e2";
    ctx.fillRect(0, 0, TW, TH);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 18;
    roundRectPath(ctx, 9, 9, TW - 18, TH - 18, 24);
    ctx.stroke();
  }

  // State highlight borders (Feast Rush gold / Matched green) stay boldest
  if (stateKey === "golden") {
    ctx.strokeStyle = "#ffd45c";
    ctx.lineWidth = 22;
    roundRectPath(ctx, 11, 11, TW - 22, TH - 22, 24);
    ctx.stroke();
  } else if (stateKey === "matched") {
    ctx.strokeStyle = "#2fa866";
    ctx.lineWidth = 22;
    roundRectPath(ctx, 11, 11, TW - 22, TH - 22, 24);
    ctx.stroke();
  }

  // Harmonious contrast medallion behind artwork so light items (Shell, Lamb, Sword, Dove) never blend into cream/pastel
  const medCy = showLabels ? 248 : 304;
  const medR = showLabels ? 168 : 196;
  const isLightPaper = designKey === "classic" || designKey === "glass";
  const medColor = isLightPaper
    ? darkenColor(item.cardBg || "#e6dec8", 0.80, 0.14)
    : darkenColor(item.cardBg || "#e6dec8", 0.54, 0.36);
  const medEdge = isLightPaper
    ? darkenColor(item.cardBg || "#e6dec8", 0.90, 0.08)
    : darkenColor(item.cardBg || "#e6dec8", 0.72, 0.24);
  const mg = ctx.createRadialGradient(TW / 2, medCy, medR * 0.15, TW / 2, medCy, medR);
  mg.addColorStop(0, medColor);
  mg.addColorStop(0.66, medEdge);
  mg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = mg;
  ctx.beginPath();
  ctx.arc(TW / 2, medCy, medR, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = isLightPaper ? "rgba(54, 52, 68, 0.14)" : "rgba(38, 46, 70, 0.28)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(TW / 2, medCy, medR * 0.78, 0, Math.PI * 2);
  ctx.stroke();

  // Render artwork + optional text onto a transparent temporary canvas so we can build a pixel-accurate silhouette mask
  const artCan = document.createElement("canvas");
  artCan.width = TW;
  artCan.height = TH;
  const actx = artCan.getContext("2d");

  if (artMode === "voxel" && thumbImg && thumbImg.complete && thumbImg.naturalWidth > 0) {
    const s = showLabels ? 338 : 408;
    const ax = (TW - s) / 2;
    const ay = showLabels ? 62 : 100;
    actx.drawImage(thumbImg, ax, ay, s, s);
  } else {
    actx.font = `${showLabels ? 196 : 238}px "Apple Color Emoji", "Segoe UI Emoji", system-ui, sans-serif`;
    actx.textAlign = "center";
    actx.textBaseline = "middle";
    actx.fillText(item.symbol, TW / 2, showLabels ? 248 : 308);
  }

  if (showLabels) {
    actx.fillStyle = "#1f1810";
    actx.font = '800 54px system-ui, -apple-system, "Segoe UI", sans-serif';
    actx.textAlign = "center";
    actx.textBaseline = "alphabetic";
    actx.fillText(item.label, TW / 2, TH - 64);
  }

  const badge = stateKey === "golden" ? "✨" : showLabels ? "Sign" : "";
  if (badge) {
    actx.fillStyle = "rgba(30,24,18,0.78)";
    actx.font = '800 32px system-ui, -apple-system, "Segoe UI", sans-serif';
    actx.textAlign = "right";
    actx.textBaseline = "alphabetic";
    actx.fillText(badge, TW - (designKey === "glass" ? 54 : 36), designKey === "glass" ? 78 : 56);
  }

  // Stamp artCan onto baseCan with crisp contact drop-shadow for readability
  ctx.save();
  ctx.shadowColor = "rgba(18, 14, 10, 0.36)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;
  ctx.drawImage(artCan, 0, 0);
  ctx.restore();

  // Build exact silhouette mask in R channel (no boxy rectangular cutout on foil!)
  const silCan = document.createElement("canvas");
  silCan.width = TW;
  silCan.height = TH;
  const sctx = silCan.getContext("2d");
  sctx.drawImage(artCan, 0, 0);
  sctx.globalCompositeOperation = "source-in";
  sctx.fillStyle = "#ff0000";
  sctx.fillRect(0, 0, TW, TH);

  mctx.save();
  mctx.globalCompositeOperation = "lighter";
  mctx.shadowColor = "#ff0000";
  mctx.shadowBlur = 6;
  mctx.drawImage(silCan, 0, 0);
  mctx.restore();

  const baseTex = new THREE.CanvasTexture(baseCan);
  const relTex = new THREE.CanvasTexture(relCan);
  const maskTex = new THREE.CanvasTexture(maskCan);
  [baseTex, relTex, maskTex].forEach((t) => {
    t.minFilter = THREE.LinearFilter;
    t.magFilter = THREE.LinearFilter;
  });

  const out = { baseTex, relTex, maskTex };
  frontCache.set(key, out);
  return out;
}

// ────────────────────── CUSTOM GLSL SHADERS (WebGL1 COMPATIBLE) ──────────────────────

const VERT_SHADER = `
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const HOLO_FRAG = `
  precision highp float;
  uniform sampler2D uBase;
  uniform sampler2D uMask;
  uniform vec3 uLightDir;
  uniform float uTime;
  uniform float uIsFront;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  vec3 rainbow(float t) {
    return 0.52 + 0.48 * cos(6.28318 * (t + vec3(0.0, 0.33, 0.67)));
  }

  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec4 base = texture2D(uBase, vUv);
    vec4 mask = texture2D(uMask, vUv);
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);

    float ndv = max(dot(N, V), 0.0);
    float fresnel = pow(1.0 - ndv, 2.5);
    float tiltBias = N.x * 1.45 + N.y * 1.15;

    float phase = vUv.x * 1.55 + vUv.y * 1.15 + tiltBias + uTime * 0.08;
    vec3 prism = rainbow(phase);

    // Holographic sparkle micro-facets
    vec2 cell = floor(vUv * 88.0);
    float rnd = hash21(cell);
    float glint = pow(max(0.0, sin(rnd * 24.0 + tiltBias * 6.5 + uTime * 1.2)), 14.0) * step(0.62, rnd);

    float spec = pow(max(dot(N, H), 0.0), 28.0);
    float sil = smoothstep(0.08, 0.45, mask.r);
    float artProtect = uIsFront > 0.5 ? (1.0 - sil) : 1.0;

    float holoAmt = (uIsFront > 0.5 ? (0.24 + 0.26 * fresnel + 0.14 * spec) : (0.36 + 0.38 * fresnel + 0.35 * spec)) * artProtect;
    vec3 frontTint = base.rgb * (0.76 + prism * 0.62) + prism * 0.14;
    vec3 backTint = base.rgb * (0.68 + prism * 1.18) + prism * 0.22;
    vec3 col = mix(base.rgb, uIsFront > 0.5 ? frontTint : backTint, holoAmt);
    col += prism * glint * (uIsFront > 0.5 ? 0.38 : 0.65) * artProtect;
    col += vec3(1.0, 0.99, 0.96) * spec * (uIsFront > 0.5 ? (0.03 + 0.18 * artProtect) : 0.58);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const SILVER_FRAG = `
  precision highp float;
  uniform sampler2D uBase;
  uniform sampler2D uRelief;
  uniform sampler2D uMask;
  uniform vec3 uLightDir;
  uniform float uTime;
  uniform float uIsFront;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 base = texture2D(uBase, vUv);
    vec4 rel = texture2D(uRelief, vUv);
    vec4 mask = texture2D(uMask, vUv);

    // 4-tap finite difference for real 3D embossed foil relief normals
    float eps = 1.0 / 256.0;
    float hL = texture2D(uRelief, vUv - vec2(eps, 0.0)).r;
    float hR = texture2D(uRelief, vUv + vec2(eps, 0.0)).r;
    float hD = texture2D(uRelief, vUv - vec2(0.0, eps)).r;
    float hU = texture2D(uRelief, vUv + vec2(0.0, eps)).r;

    float brush = (rel.g - 0.5) * 0.22;
    vec3 N0 = normalize(vWorldNormal);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N0));
    if (length(cross(vec3(0.0, 1.0, 0.0), N0)) < 0.01) T = vec3(1.0, 0.0, 0.0);
    vec3 B = normalize(cross(N0, T));

    float reliefScale = uIsFront > 0.5 ? 2.4 : 3.2;
    vec3 N = normalize(N0 + T * ((hL - hR) * reliefScale) + B * ((hD - hU) * reliefScale + brush));

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 R = reflect(-V, N);

    // High-contrast studio environment reflection stretched anisotropically across silver foil
    float envCoord = R.x * 2.1 + R.y * 1.15 + vUv.y * 0.14;
    float band1 = smoothstep(0.05, 0.92, cos(envCoord * 3.14159));
    float band2 = pow(max(0.0, cos(envCoord * 5.2 + 0.9)), 8.0);
    vec3 envCol = mix(vec3(0.36, 0.42, 0.50), vec3(0.95, 0.97, 1.0), band1);
    envCol += vec3(1.0) * band2 * (uIsFront > 0.5 ? 0.48 : 0.95);

    // Sharp anisotropic key specular sweep
    vec3 H = normalize(L + V);
    float aniso = pow(max(0.0, 1.0 - abs(dot(T, H)) * 0.72) * max(dot(N, H), 0.0), 18.0);
    float razorSpec = pow(max(dot(N, H), 0.0), 48.0);
    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);

    float sil = smoothstep(0.08, 0.45, mask.r);
    float metalMask = uIsFront > 0.5 ? (1.0 - sil) : 1.0;
    vec3 foil = mix(base.rgb * 0.58 + envCol * 0.50, envCol, uIsFront > 0.5 ? 0.26 : 0.38);
    foil += vec3(0.92, 0.96, 1.0) * aniso * (uIsFront > 0.5 ? 0.35 : 0.65);
    foil += vec3(1.0) * razorSpec * (uIsFront > 0.5 ? 0.34 : 0.9);
    foil += vec3(0.88, 0.94, 1.0) * fresnel * (uIsFront > 0.5 ? 0.22 : 0.32);

    // Ink / artwork printed on metallic card keeps matte clarity without glaring washout
    vec3 inkCol = base.rgb * (0.95 + 0.06 * max(dot(N, L), 0.0)) + vec3(0.025) * razorSpec;
    vec3 col = mix(inkCol, foil, metalMask);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const GLASS_FRAG = `
  precision highp float;
  uniform sampler2D uBase;
  uniform sampler2D uRelief;
  uniform sampler2D uMask;
  uniform vec3 uLightDir;
  uniform vec3 uBackLight;
  uniform float uTime;
  uniform float uIsFront;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  void main() {
    vec4 base = texture2D(uBase, vUv);
    vec4 rel = texture2D(uRelief, vUv);
    vec4 mask = texture2D(uMask, vUv);

    float glassArea = uIsFront > 0.5 ? mask.g : 1.0;
    float lead = rel.r;

    float eps = 1.0 / 256.0;
    float lL = texture2D(uRelief, vUv - vec2(eps, 0.0)).r;
    float lR = texture2D(uRelief, vUv + vec2(eps, 0.0)).r;
    float lD = texture2D(uRelief, vUv - vec2(0.0, eps)).r;
    float lU = texture2D(uRelief, vUv + vec2(0.0, eps)).r;

    // Procedural multi-octave antique cathedral glass ripple
    float waveX = sin(vUv.x * 46.0 + vUv.y * 19.0) * 0.12 + (rel.g - 0.5) * 0.45;
    float waveY = cos(vUv.y * 42.0 - vUv.x * 23.0) * 0.12 + (rel.g - 0.5) * 0.45;

    vec3 N0 = normalize(vWorldNormal);
    vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N0));
    if (length(cross(vec3(0.0, 1.0, 0.0), N0)) < 0.01) T = vec3(1.0, 0.0, 0.0);
    vec3 B = normalize(cross(N0, T));

    vec3 leadN = normalize(N0 + T * ((lL - lR) * 3.8) + B * ((lD - lU) * 3.8));
    vec3 glassN = normalize(N0 + T * waveX + B * waveY);

    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);

    // Translucent glass backlit cathedral sunbeam shining THROUGH jewel colors
    vec2 lightSpot = vec2(0.5 + uBackLight.x * 0.42, 0.5 + uBackLight.y * 0.42);
    float dLight = length(vUv - lightSpot + vec2(waveX, waveY) * 0.08);
    float sunGlow = exp(-dLight * 2.55);

    vec3 refracted = normalize(V + glassN * 0.48);
    float transmit = pow(max(dot(refracted, normalize(uBackLight)), 0.0), 2.4);

    // Boost jewel saturation & luminous transmission in glass panes
    vec3 richJewel = pow(max(base.rgb, vec3(0.01)), vec3(0.84)) * (0.68 + sunGlow * 1.15 + transmit * 0.72);
    // Warm sunlit caustic core inside glass
    richJewel += base.rgb * vec3(1.05, 0.94, 0.65) * pow(sunGlow, 2.2) * 0.85;
    // Glossy glass surface Fresnel & specular
    float glassSpec = pow(max(dot(glassN, H), 0.0), 72.0);
    float glassFresnel = pow(1.0 - max(dot(glassN, V), 0.0), 3.4);
    richJewel += vec3(1.0, 0.98, 0.94) * (glassSpec * 0.85 + glassFresnel * 0.34);

    // Hammered dark lead came shading
    float leadSpec = pow(max(dot(leadN, H), 0.0), 22.0);
    vec3 leadCol = vec3(0.09, 0.095, 0.12) * (0.75 + 0.55 * max(dot(leadN, L), 0.0)) + vec3(0.52, 0.54, 0.62) * leadSpec;

    vec3 glassComposite = mix(richJewel, leadCol, smoothstep(0.32, 0.68, lead));

    // Inner parchment window on front card (when glassArea == 0) stays clean and crisp
    vec3 frontPaper = base.rgb * (0.94 + 0.1 * max(dot(N0, L), 0.0));
    vec3 col = mix(frontPaper, glassComposite, glassArea);
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ────────────────────── SHARED WEBGL RENDERER & CARD INSTANCE POOL ──────────────────────

export class CardStage3D {
  constructor() {
    this.canvas = document.createElement("canvas");
    this.canvas.className = "card3d-overlay";
    document.body.appendChild(this.canvas);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.setScissorTest(true);

    this.scene = new THREE.Scene();
    this.scene.add(new THREE.HemisphereLight("#fff9ef", "#46526a", 0.56));
    this.keyLight = new THREE.DirectionalLight("#fff5e2", 0.54);
    this.keyLight.position.set(2.8, 3.6, 5.5);
    this.scene.add(this.keyLight);
    this.rimLight = new THREE.DirectionalLight("#c8dcff", 0.26);
    this.rimLight.position.set(-3.2, -2.0, 3.5);
    this.scene.add(this.rimLight);

    this.cam = new THREE.PerspectiveCamera(32, 2.0 / 2.4, 0.1, 30);
    this.cam.position.set(0, 0, 5.35);
    this.cam.lookAt(0, 0, 0);

    this.slots = new Map(); // id -> entry
    this.images = new Map(); // signId -> Image
    this.sharedUniforms = {
      uLightDir: new THREE.Vector3(0.45, 0.55, 0.85).normalize(),
      uBackLight: new THREE.Vector3(0.25, 0.2, 1.0).normalize(),
      uTime: 0,
    };
    this.studioOrbit = true;
    this.swayEnabled = true;

    this._onResize = () => this.resize();
    window.addEventListener("resize", this._onResize);
    this.resize();
    this._startLoop();
  }

  resize() {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.viewW = w;
    this.viewH = h;
  }

  registerImage(signId, dataUrl, onLoad) {
    const img = new Image();
    img.onload = () => {
      this.images.set(signId, img);
      if (onLoad) onLoad(signId);
    };
    img.src = dataUrl;
  }

  _makeRimMaterial(designKey, stateKey) {
    let color = 0xf0e8d4;
    let metalness = 0.18;
    let roughness = 0.55;
    let emissive = 0x000000;
    if (stateKey === "golden") {
      color = 0xffd252;
      metalness = 0.85;
      roughness = 0.22;
      emissive = 0x3b2600;
    } else if (stateKey === "matched") {
      color = 0x2fa866;
      metalness = 0.45;
      roughness = 0.32;
    } else if (designKey === "silver") {
      color = 0xdbe5f0;
      metalness = 0.92;
      roughness = 0.18;
    } else if (designKey === "glass") {
      color = 0x282a34;
      metalness = 0.65;
      roughness = 0.38;
    } else if (designKey === "holo") {
      color = 0xbecbf2;
      metalness = 0.72;
      roughness = 0.25;
    }
    return new THREE.MeshStandardMaterial({ color, metalness, roughness, emissive });
  }

  _makeFaceMaterial(designKey, maps, isFront) {
    if (designKey === "classic") {
      return new THREE.MeshStandardMaterial({
        map: maps.baseTex,
        roughness: isFront ? 0.84 : 0.58,
        metalness: isFront ? 0.02 : 0.05,
      });
    }
    const frag = designKey === "holo" ? HOLO_FRAG : designKey === "silver" ? SILVER_FRAG : GLASS_FRAG;
    return new THREE.ShaderMaterial({
      vertexShader: VERT_SHADER,
      fragmentShader: frag,
      uniforms: {
        uBase: { value: maps.baseTex },
        uRelief: { value: maps.relTex },
        uMask: { value: maps.maskTex },
        uLightDir: { value: this.sharedUniforms.uLightDir },
        uBackLight: { value: this.sharedUniforms.uBackLight },
        uTime: { value: 0 },
        uIsFront: { value: isFront ? 1.0 : 0.0 },
      },
    });
  }

  /** Create or update a 3D card bound to DOM element `el`. */
  mountCard(key, el, item, { designKey, artMode, faceUp = true, stateKey = "", maxTilt = 12, freeOrbit = false, showLabels = true }) {
    const geos = getGeos();
    let entry = this.slots.get(key);
    if (!entry) {
      const group = new THREE.Group();
      const rimMesh = new THREE.Mesh(geos.rimGeo, this._makeRimMaterial(designKey, stateKey));
      const frontMesh = new THREE.Mesh(geos.frontGeo, new THREE.MeshBasicMaterial());
      frontMesh.position.z = 0.044;
      const backMesh = new THREE.Mesh(geos.backGeo, new THREE.MeshBasicMaterial());
      backMesh.position.z = -0.044;
      group.add(rimMesh, frontMesh, backMesh);

      entry = {
        key,
        el,
        designKey,
        group,
        rimMesh,
        frontMesh,
        backMesh,
        faceUp,
        flipAngle: faceUp ? 0 : Math.PI, // 0 shows frontMesh (+Z), PI shows backMesh
        targetFlip: faceUp ? 0 : Math.PI,
        rx: 0,
        ry: 0,
        targetRx: 0,
        targetRy: 0,
        maxTilt,
        freeOrbit,
        hovering: false,
        held: false,
        phase: this.slots.size * 1.15,
        spec: "",
      };
      this.slots.set(key, entry);
      this._wireDom(entry);
    } else {
      entry.el = el;
      entry.designKey = designKey;
      entry.maxTilt = maxTilt;
      entry.freeOrbit = freeOrbit;
      if (entry.lastFaceUpProp !== faceUp) {
        entry.faceUp = faceUp;
        entry.targetFlip = faceUp ? 0 : Math.PI;
      }
      this._wireDom(entry);
    }
    entry.lastFaceUpProp = faceUp;

    const thumbImg = this.images.get(item.id) || null;
    const spec = `${item.id}:${designKey}:${artMode}:${stateKey}:${showLabels ? 1 : 0}:${thumbImg ? 1 : 0}`;
    if (entry.spec !== spec) {
      entry.spec = spec;
      const frontMaps = buildFrontMaps(item, { artMode, thumbImg, designKey, stateKey, showLabels });
      const backMaps = getBackMaps(designKey);

      entry.rimMesh.material.dispose();
      entry.rimMesh.material = this._makeRimMaterial(designKey, stateKey);

      entry.frontMesh.material.dispose();
      entry.frontMesh.material = this._makeFaceMaterial(designKey, frontMaps, true);

      entry.backMesh.material.dispose();
      entry.backMesh.material = this._makeFaceMaterial(designKey, backMaps, false);
    }

    return entry;
  }

  setFlipped(key, faceUp) {
    const entry = this.slots.get(key);
    if (!entry) return;
    entry.faceUp = faceUp;
    entry.targetFlip = faceUp ? 0 : Math.PI;
  }

  toggleFlip(key) {
    const entry = this.slots.get(key);
    if (!entry) return false;
    entry.faceUp = !entry.faceUp;
    entry.targetFlip = entry.faceUp ? 0 : Math.PI;
    return entry.faceUp;
  }

  pruneExcept(validKeys) {
    for (const [key, entry] of this.slots) {
      if (!validKeys.has(key)) {
        entry.rimMesh.material.dispose();
        entry.frontMesh.material.dispose();
        entry.backMesh.material.dispose();
        this.slots.delete(key);
      }
    }
  }

  _wireDom(entry) {
    const el = entry.el;
    if (!el || el.dataset.card3dWired) return;
    el.dataset.card3dWired = "1";

    let downX = 0;
    let downY = 0;
    let moved = false;

    const updateFromPointer = (e) => {
      if (entry.designKey === "classic" && !entry.freeOrbit) return;
      const r = el.getBoundingClientRect();
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / Math.max(1, r.width)));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / Math.max(1, r.height)));
      const radMax = (entry.maxTilt * Math.PI) / 180;
      entry.targetRy = (px - 0.5) * 2 * radMax;
      entry.targetRx = (py - 0.5) * 2 * radMax;
    };

    el.addEventListener("pointerdown", (e) => {
      entry.held = true;
      downX = e.clientX;
      downY = e.clientY;
      moved = false;
      updateFromPointer(e);
    });
    el.addEventListener("pointermove", (e) => {
      if (entry.held && Math.hypot(e.clientX - downX, e.clientY - downY) > 6) moved = true;
      if (e.pointerType !== "mouse" && !entry.held) return;
      entry.hovering = true;
      updateFromPointer(e);
    });
    const release = () => {
      entry.held = false;
      entry.hovering = false;
      entry.targetRx = 0;
      entry.targetRy = 0;
    };
    el.addEventListener("pointerup", () => {
      const wasHeld = entry.held;
      release();
      if (wasHeld && !moved && !entry.freeOrbit) {
        this.toggleFlip(entry.key);
      }
    });
    el.addEventListener("pointercancel", release);
    el.addEventListener("pointerleave", release);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        this.toggleFlip(entry.key);
      }
    });
  }

  _startLoop() {
    let prev = performance.now();
    const t0 = prev;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const t = (now - t0) / 1000;
      this.sharedUniforms.uTime = t;

      if (this.studioOrbit) {
        this.sharedUniforms.uLightDir.set(
          Math.sin(t * 0.95) * 0.65,
          0.42 + Math.cos(t * 0.7) * 0.25,
          0.95,
        ).normalize();
        this.sharedUniforms.uBackLight.set(
          Math.sin(t * 0.8) * 0.45,
          Math.cos(t * 0.6) * 0.35,
          0.85,
        ).normalize();
        this.keyLight.position.copy(this.sharedUniforms.uLightDir).multiplyScalar(6);
      } else {
        this.sharedUniforms.uLightDir.set(0.45, 0.55, 0.85).normalize();
        this.sharedUniforms.uBackLight.set(0.0, 0.08, 1.0).normalize();
        this.keyLight.position.set(2.8, 3.6, 5.5);
      }

      this.renderer.setScissorTest(false);
      this.renderer.clear();
      this.renderer.setScissorTest(true);

      const lerpF = 1 - Math.exp(-12 * dt);

      for (const entry of this.slots.values()) {
        const el = entry.el;
        if (!el || !el.isConnected) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 12 || rect.height < 12) continue;
        if (rect.bottom < 0 || rect.top > this.viewH || rect.right < 0 || rect.left > this.viewW) continue;

        // Ambient gentle sway when idle
        const isClassic = entry.spec.includes(":classic:");
        if (!entry.held && !entry.hovering && this.swayEnabled && !isClassic) {
          const amp = (entry.maxTilt * 0.55 * Math.PI) / 180;
          entry.targetRy = Math.sin(t * 0.9 + entry.phase) * amp;
          entry.targetRx = Math.cos(t * 0.68 + entry.phase * 0.8) * amp * 0.65;
        } else if (isClassic && !entry.freeOrbit) {
          entry.targetRx = 0;
          entry.targetRy = 0;
        }

        entry.flipAngle += (entry.targetFlip - entry.flipAngle) * lerpF;
        entry.rx += (entry.targetRx - entry.rx) * lerpF;
        entry.ry += (entry.targetRy - entry.ry) * lerpF;

        entry.group.rotation.set(entry.rx, entry.ry + entry.flipAngle, 0);

        for (const face of [entry.frontMesh, entry.backMesh]) {
          if (face.material.uniforms?.uTime) {
            face.material.uniforms.uTime.value = t;
          }
        }

        this.scene.add(entry.group);

        const vx = Math.floor(rect.left);
        const vy = Math.floor(this.viewH - rect.bottom);
        const vw = Math.floor(rect.width);
        const vh = Math.floor(rect.height);

        const sx = Math.max(0, vx);
        const sy = Math.max(0, vy);
        const sw = Math.min(this.viewW, vx + vw) - sx;
        const sh = Math.min(this.viewH, vy + vh) - sy;

        if (sw > 1 && sh > 1) {
          this.cam.aspect = vw / vh;
          this.cam.updateProjectionMatrix();
          this.renderer.setViewport(vx, vy, vw, vh);
          this.renderer.setScissor(sx, sy, sw, sh);
          this.renderer.clearDepth();
          this.renderer.render(this.scene, this.cam);
        }

        this.scene.remove(entry.group);
      }

      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
