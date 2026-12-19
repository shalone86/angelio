// The 17 newer card backs of Saints Match (apps/match), drawn with plain canvas strokes, plus the one small shader they share.
// Each back is drawn twice by the same code: once in colour (the card's look) and once as a mask (red = shiny gold or foil,
// green = twinkling or glowing bits) that the shader reads. `fx` picks what the shader does with the mask:
//   0 flat (a soft gloss)  1 foil glints  2 moving water + foil  3 twinkle + foil  4 candle flicker  5 mosaic tile glints
//   6 rainbow holo shimmer (red = where it shines most; the rest gets a little).
// The four older backs (Classic, Holo, Silver, Glass) keep their drawing inside card3d.js; here they only get a small tile picture.
// Drawing space is 512 x 610 (the card), same as card3d.js. The drawing runs in a browser (canvas); designs.js and the tests never call it.

const W = 512, H = 610, CX = 256, CY = 305;
const TAU = Math.PI * 2;

/** Everything the card3d.js shader needs from a back: the shader mode, the card's rim colour and how it is drawn. */
export const BACKS = {};
const back = (id, def) => { BACKS[id] = { id, ...def }; };

// ── tiny drawing helpers ──
const rr = (c, x, y, w, h, r) => {
  c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath();
};
const star = (c, cx, cy, R, r, n = 5, rot = -Math.PI / 2) => {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, d = i % 2 ? r : R; c[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
  c.closePath();
};
const grad = (c, k, kind, a, stops) => {
  const g = kind === "lin" ? c.createLinearGradient(...a) : c.createRadialGradient(...a);
  for (const [at, name] of stops) g.addColorStop(at, k[name]);
  return g;
};
const frame = (c, k, name, inset = 11, w = 20) => { c.strokeStyle = k[name]; c.lineWidth = w; rr(c, inset, inset, W - inset * 2, H - inset * 2, 28); c.stroke(); };
const circle = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
const crossAt = (c, x, y, h, w, t) => { c.fillRect(x - t / 2, y - h / 2, t, h); c.fillRect(x - w / 2, y - h / 2 + h * 0.28, w, t); };
const hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };

// ── 1. Dove ── sky blue, silver-white dove and gold olive branch, all catching the light like foil
back("dove", {
  fx: 1, rim: 0xdfe9f7,
  ink: { skyTop: "#6fb8f0", skyLow: "#e4f4ff", cloud: "#ffffff", frame: "#ffe9a0", body: "#ffffff", bodyLow: "#c9d8ea", wingBack: "#c4d3e6", line: "#5d8cb9", feather: "#9db9d6", beak: "#f0a830", eye: "#27456b", olive: "#4f9a43", oliveDark: "#2f7a33", gold: "#ffd45c", sun: "#fff3b0" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "lin", [0, 0, 0, H], [[0, "skyTop"], [1, "skyLow"]]); c.fillRect(0, 0, W, H);
    c.fillStyle = grad(c, k, "rad", [CX, 250, 10, CX, 250, 230], [[0, "sun"], [1, "skyTop"]]); c.globalAlpha = 0.55; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.save(); rr(c, 20, 20, W - 40, H - 40, 20); c.clip();
    c.fillStyle = k.cloud; c.globalAlpha = 0.95;
    for (const [x, y, r] of [[70, 540, 54], [130, 560, 62], [200, 550, 48], [330, 560, 58], [400, 540, 66], [455, 565, 46], [250, 580, 50]]) { circle(c, x, y, r); c.fill(); }
    c.globalAlpha = 1; c.restore();
    frame(c, k, "frame", 11, 18);
    c.lineJoin = "round"; c.lineCap = "round";
    const metal = grad(c, k, "lin", [140, 100, 400, 460], [[0, "body"], [0.55, "bodyLow"], [1, "body"]]);
    const belly = grad(c, k, "lin", [0, 240, 0, 400], [[0, "body"], [1, "bodyLow"]]);
    // a wing: a leaf shape, leading edge up to the tip, then rounded feathers back down the trailing edge
    const wing = (dx, dy, fill) => {
      c.fillStyle = fill; c.strokeStyle = k.line; c.lineWidth = 6;
      c.beginPath(); c.moveTo(318 + dx, 322 + dy); c.bezierCurveTo(372 + dx, 240 + dy, 330 + dx, 120 + dy, 214 + dx, 60 + dy);
      for (const [x, y, qx, qy] of [[190, 124, 186, 90], [188, 186, 170, 156], [208, 246, 182, 222], [244, 292, 214, 280], [284, 330, 254, 330]]) c.quadraticCurveTo(qx + dx, qy + dy, x + dx, y + dy);
      c.closePath(); c.fill(); c.stroke();
    };
    wing(52, -14, k.wingBack);
    // tail: a fan of three feathers
    c.fillStyle = metal; c.strokeStyle = k.line; c.lineWidth = 6;
    for (const a of [2.55, 2.85, 3.15]) { c.save(); c.translate(200, 388); c.rotate(a); c.beginPath(); c.ellipse(70, 0, 76, 16, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    // body, neck and head: outline first, then fill over the inner lines
    const shape = () => { c.beginPath(); c.ellipse(284, 338, 118, 54, -0.42, 0, TAU); c.moveTo(390, 296); c.arc(346, 296, 44, 0, TAU); c.moveTo(408, 264); c.arc(372, 264, 36, 0, TAU); };
    c.fillStyle = belly; c.strokeStyle = k.line; c.lineWidth = 12; shape(); c.stroke(); c.fillStyle = belly; shape(); c.fill("nonzero");
    // beak, eye and the olive branch it carries
    c.fillStyle = k.beak; c.strokeStyle = k.line; c.lineWidth = 4; c.beginPath(); c.moveTo(402, 256); c.lineTo(438, 272); c.lineTo(400, 286); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = k.eye; circle(c, 380, 256, 6); c.fill();
    c.strokeStyle = k.oliveDark; c.lineWidth = 8; c.beginPath(); c.moveTo(434, 274); c.quadraticCurveTo(466, 330, 430, 396); c.stroke();
    c.fillStyle = k.olive; c.strokeStyle = k.oliveDark; c.lineWidth = 3;
    for (const [x, y, a] of [[458, 300, -0.6], [452, 328, 0.9], [454, 354, -0.5], [440, 378, 0.9], [462, 322, 0.2], [428, 398, -0.4]]) { c.beginPath(); c.ellipse(x, y, 26, 10, a, 0, TAU); c.fill(); c.stroke(); }
    // near wing, raised, on top
    wing(0, 0, metal);
    c.strokeStyle = k.feather; c.lineWidth = 4;
    for (const [x0, y0, x1, y1] of [[304, 316, 212, 112], [296, 322, 206, 190], [292, 326, 222, 252]]) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2 + 22, (y0 + y1) / 2 - 10, x1 + 8, y1 - 6); c.stroke(); }
  },
  shiny: ["frame", "body", "bodyLow", "wingBack", "olive", "oliveDark"],
});

// ── 2. Ichthys fish ── sea blue, moving water
back("fish", {
  fx: 2, rim: 0x2b8fcf,
  ink: { seaTop: "#22b2e6", seaLow: "#05437f", wave: "#bfeaff", fish: "#fff4cf", fishEdge: "#0a3a6e", bubble: "#d8f4ff", frame: "#e8f8ff" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "lin", [0, 0, 0, H], [[0, "seaTop"], [1, "seaLow"]]); c.fillRect(0, 0, W, H);
    c.strokeStyle = k.wave; c.lineWidth = 6; c.lineCap = "round"; c.globalAlpha = 0.28;
    for (let j = 0; j < 8; j++) { c.beginPath(); for (let x = -10; x <= W + 10; x += 16) { const y = 70 + j * 74 + Math.sin(x * 0.03 + j * 1.3) * 12; c[x < 0 ? "moveTo" : "lineTo"](x, y); } c.stroke(); }
    c.globalAlpha = 0.6; c.fillStyle = k.bubble;
    for (const [x, y, r] of [[88, 150, 10], [118, 112, 6], [410, 170, 9], [440, 480, 12], [96, 470, 8], [420, 520, 6], [150, 540, 7]]) { circle(c, x, y, r); c.fill(); }
    c.globalAlpha = 1;
    frame(c, k, "frame");
    c.lineCap = "round"; c.lineJoin = "round";
    const fish = () => { c.beginPath(); c.moveTo(94, 305); c.quadraticCurveTo(240, 140, 418, 378); c.moveTo(94, 305); c.quadraticCurveTo(240, 470, 418, 232); };
    c.strokeStyle = k.fishEdge; c.lineWidth = 46; fish(); c.stroke();
    c.strokeStyle = k.fish; c.lineWidth = 30; fish(); c.stroke();
  },
  shiny: ["fish"],
});

// ── 3. Rose ── St. Thérèse, pink with a rainbow holo shimmer over the background, frame and falling petals (the rose itself stays clear)
back("rose", {
  fx: 6, rim: 0xe0457b,
  ink: { bgIn: "#ffe9f1", bgOut: "#f3a0bf", frame: "#c2336b", r3: "#e0457b", r2: "#ee6a98", r1: "#f9a0bf", edge: "#a82856", leaf: "#4c9a52", leafEdge: "#2c6e36", petal: "#ffc4d8" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 420], [[0, "bgIn"], [1, "bgOut"]]); c.fillRect(0, 0, W, H);
    frame(c, k, "frame");
    c.lineJoin = "round";
    c.fillStyle = k.leaf; c.strokeStyle = k.leafEdge; c.lineWidth = 6;
    for (const s of [-1, 1]) { c.save(); c.translate(CX + s * 120, 458); c.rotate(s * -0.7); c.beginPath(); c.ellipse(0, 0, 92, 30, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-70, 0); c.lineTo(70, 0); c.stroke(); c.restore(); }
    c.strokeStyle = k.edge; c.lineWidth = 6;
    const ring = (n, dist, r, off, fill) => { c.fillStyle = k[fill]; for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; circle(c, CX + Math.cos(a) * dist, CY - 10 + Math.sin(a) * dist, r); c.fill(); c.stroke(); } };
    ring(8, 84, 62, 0.2, "r3"); ring(6, 54, 52, 0.5, "r2"); ring(5, 26, 38, 1.1, "r1");
    c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.arc(CX, CY - 10, 30, 0.4, 5.0); c.stroke(); c.beginPath(); c.arc(CX + 4, CY - 6, 14, 3.3, 8.2); c.stroke();
    c.fillStyle = k.petal; c.globalAlpha = 0.9;
    for (const [x, y, a] of [[96, 140, 0.6], [418, 190, -0.5], [400, 520, 0.9], [108, 540, -0.8], [440, 110, 0.2]]) { c.beginPath(); c.ellipse(x, y, 20, 12, a, 0, TAU); c.fill(); }
    c.globalAlpha = 1;
  },
  shiny: ["bgIn", "bgOut", "frame", "petal", "leaf"],
});

// ── 4. Marian blue ── gold M, ring of twinkling stars
back("marian", {
  fx: 3, rim: 0xffd45c,
  ink: { sky: "#4c8be6", deep: "#173a86", gold: "#ffd45c", star: "#fff2a8" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 20, CX, CY, 430], [[0, "sky"], [1, "deep"]]); c.fillRect(0, 0, W, H);
    frame(c, k, "gold");
    c.fillStyle = k.star;
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU - Math.PI / 2; star(c, CX + Math.cos(a) * 192, CY + Math.sin(a) * 192, 25, 10); c.fill(); }
    c.strokeStyle = k.gold; c.lineWidth = 6; circle(c, CX, CY, 140); c.stroke();
    c.lineWidth = 42; c.lineJoin = "round"; c.lineCap = "round";
    c.beginPath(); c.moveTo(180, 398); c.lineTo(180, 228); c.lineTo(CX, 322); c.lineTo(332, 228); c.lineTo(332, 398); c.stroke();
    c.fillStyle = k.gold; crossAt(c, CX, 196, 44, 32, 11);
  },
  shiny: ["gold"], twinkle: ["star"],
});

// ── 5. Night sky ── a guiding star over a hill, twinkling
back("nightstar", {
  fx: 3, rim: 0x2b3f8e,
  ink: { top: "#090e33", mid: "#1c2f7c", low: "#3a64a8", hill: "#0a1330", glow: "#ffe27a", star: "#ffe27a", big: "#fff0a6", core: "#ffffff", dot: "#e8efff", frame: "#9fb4ee" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "lin", [0, 0, 0, H], [[0, "top"], [0.62, "mid"], [1, "low"]]); c.fillRect(0, 0, W, H);
    c.fillStyle = grad(c, k, "rad", [CX, 255, 6, CX, 255, 250], [[0, "glow"], [1, "mid"]]); c.globalAlpha = 0.42; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.fillStyle = k.hill; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(150, 462, 262, 508); c.quadraticCurveTo(390, 556, W, 486); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    frame(c, k, "frame");
    c.fillStyle = k.dot;
    for (const [x, y, r] of [[80, 110, 6], [150, 190, 4], [70, 270, 5], [112, 350, 4], [430, 120, 6], [372, 200, 4], [446, 290, 5], [400, 380, 4], [196, 90, 4], [330, 84, 5], [60, 440, 4], [452, 440, 5]]) { star(c, x, y, r * 1.8, r * 0.6, 4); c.fill(); }
    c.fillStyle = k.star; star(c, CX, 255, 118, 22, 4, Math.PI / 4); c.fill();
    c.fillStyle = k.big; star(c, CX, 255, 188, 26, 4); c.fill();
    c.fillStyle = k.core; circle(c, CX, 255, 20); c.fill();
  },
  shiny: ["big", "star"], twinkle: ["glow", "dot"],
});

// ── 6. Sacred Heart ── deep red, gold rays and a flame
back("heart", {
  fx: 1, rim: 0xc8323c,
  ink: { mid: "#c42a38", deep: "#650d19", ray: "#ffc94f", frame: "#ffc94f", heart: "#ea3f4d", heartDark: "#7b0f1c", shine: "#ffffff", flame: "#ffb83a", flameIn: "#fff1a8", cross: "#ffe08a", thorn: "#3f7a3a" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 440], [[0, "mid"], [1, "deep"]]); c.fillRect(0, 0, W, H);
    c.fillStyle = k.ray; c.globalAlpha = 0.55;
    for (let i = 0; i < 20; i++) { const a = (i / 20) * TAU, w = 0.055; c.beginPath(); c.moveTo(CX, CY); c.lineTo(CX + Math.cos(a - w) * 520, CY + Math.sin(a - w) * 520); c.lineTo(CX + Math.cos(a + w) * 520, CY + Math.sin(a + w) * 520); c.closePath(); c.fill(); }
    c.globalAlpha = 1;
    frame(c, k, "frame");
    c.strokeStyle = k.thorn; c.lineWidth = 9; c.lineCap = "round"; c.setLineDash([12, 14]);
    c.beginPath(); c.ellipse(CX, CY + 18, 168, 188, 0, 0, TAU); c.stroke(); c.setLineDash([]);
    c.fillStyle = k.heart; c.strokeStyle = k.heartDark; c.lineWidth = 9; c.lineJoin = "round";
    c.beginPath(); c.moveTo(CX, 452); c.bezierCurveTo(112, 350, 116, 214, 198, 204); c.bezierCurveTo(234, 199, 250, 226, CX, 248);
    c.bezierCurveTo(262, 226, 278, 199, 314, 204); c.bezierCurveTo(396, 214, 400, 350, CX, 452); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = k.shine; c.globalAlpha = 0.28; c.beginPath(); c.ellipse(196, 268, 22, 46, 0.5, 0, TAU); c.fill(); c.globalAlpha = 1;
    c.fillStyle = k.flame; c.beginPath(); c.moveTo(CX, 96); c.bezierCurveTo(308, 150, 316, 196, CX, 232); c.bezierCurveTo(196, 196, 204, 150, CX, 96); c.closePath(); c.fill();
    c.fillStyle = k.flameIn; c.beginPath(); c.moveTo(CX, 150); c.bezierCurveTo(284, 180, 284, 202, CX, 222); c.bezierCurveTo(228, 202, 228, 180, CX, 150); c.closePath(); c.fill();
    c.fillStyle = k.cross; crossAt(c, CX, 340, 108, 74, 22);
  },
  shiny: ["ray", "frame", "flame", "cross"],
});

// ── 7. Chi-Rho ── purple and gold, foil
back("chirho", {
  fx: 1, rim: 0xd9ad3a,
  ink: { mid: "#8b49cc", deep: "#2f1259", gold: "#ffd45c", goldIn: "#fff0a0" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 440], [[0, "mid"], [1, "deep"]]); c.fillRect(0, 0, W, H);
    frame(c, k, "gold");
    c.strokeStyle = k.gold; c.lineWidth = 11; circle(c, CX, CY, 170); c.stroke(); c.lineWidth = 4; circle(c, CX, CY, 186); c.stroke();
    c.lineCap = "round"; c.lineJoin = "round"; c.lineWidth = 32;
    c.beginPath(); c.moveTo(170, 215); c.lineTo(342, 395); c.moveTo(342, 215); c.lineTo(170, 395); c.stroke();
    c.beginPath(); c.moveTo(CX, 180); c.lineTo(CX, 430); c.stroke();
    c.beginPath(); c.moveTo(CX, 186); c.lineTo(286, 186); c.arc(286, 232, 46, -Math.PI / 2, Math.PI / 2); c.lineTo(CX, 278); c.stroke();
    c.fillStyle = k.goldIn; c.font = '800 68px Georgia, "Times New Roman", serif'; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("α", 180, 540); c.fillText("ω", 332, 540);
  },
  shiny: ["gold", "goldIn"],
});

// ── 8. IHS sunburst ── gold foil rays
back("ihs", {
  fx: 1, rim: 0xe0a526,
  ink: { g1: "#ffe27a", g2: "#f0b43a", g3: "#a8700f", disc: "#5b1220", discIn: "#7d1d2e", letters: "#ffe9a8", frame: "#fff0b0" },
  draw(c, k) {
    c.fillStyle = k.g1; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 28; i += 2) { const a0 = (i / 28) * TAU, a1 = ((i + 1) / 28) * TAU; c.fillStyle = k.g2; c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, 520, a0, a1); c.closePath(); c.fill(); }
    c.fillStyle = k.g3; c.globalAlpha = 0.5; circle(c, CX, CY, 176); c.fill(); c.globalAlpha = 1;
    c.fillStyle = grad(c, k, "rad", [CX, CY - 20, 10, CX, CY, 160], [[0, "discIn"], [1, "disc"]]); circle(c, CX, CY, 156); c.fill();
    c.strokeStyle = k.letters; c.lineWidth = 8; circle(c, CX, CY, 156); c.stroke();
    frame(c, k, "frame", 11, 18);
    c.fillStyle = k.letters; c.font = '800 112px Georgia, "Times New Roman", serif'; c.textAlign = "center"; c.textBaseline = "middle";
    c.fillText("IHS", CX, CY + 20);
    crossAt(c, CX, 232, 60, 44, 13);
  },
  shiny: ["g1", "g2", "letters", "frame"],
});

// ── 9. Byzantine gold mosaic ── pattern of tiles, each with its own glint
back("mosaic", {
  fx: 5, rim: 0xb98a22,
  ink: { grout: "#6f4e0e", g1: "#f4cd5a", g2: "#e2ab2f", g3: "#fbe08a", b1: "#1f4592", b2: "#2c5db6", edge: "#7f1d2a", cross: "#fff0b4" },
  draw(c, k) {
    c.fillStyle = k.grout; c.fillRect(0, 0, W, H);
    const COLS = 17, ROWS = 21, cw = W / COLS, ch = H / ROWS;
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const dx = x - 8, dy = y - 10, h = hash(x, y), d = Math.hypot(dx, dy);
      let name = h < 0.34 ? "g1" : h < 0.68 ? "g2" : "g3";
      if (x === 0 || y === 0 || x === COLS - 1 || y === ROWS - 1) name = "edge";
      else if (d <= 6.3) name = h < 0.5 ? "b1" : "b2";
      else if (d <= 7.4) name = "g3";
      if ((dx === 0 && dy >= -4 && dy <= 4) || (dy === -1 && Math.abs(dx) <= 3)) name = "cross";
      c.fillStyle = k[name]; c.fillRect(x * cw + 1.6, y * ch + 1.6, cw - 3.2, ch - 3.2);
    }
  },
  shiny: ["g1", "g2", "g3", "cross"],
});

// ── 10. Christmas star ── green wreath, golden star, snow (opens in Christmas season)
back("christmas", {
  fx: 3, rim: 0xc8323c,
  ink: { mid: "#2c8a56", deep: "#0b3520", snow: "#ffffff", holly1: "#1d6b3a", holly2: "#36a15c", berry: "#e03a45", ribbon: "#d12f3d", ribbonDark: "#8f1b27", gold: "#ffd45c", goldEdge: "#b87a12", frame: "#e8c860" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 430], [[0, "mid"], [1, "deep"]]); c.fillRect(0, 0, W, H);
    c.fillStyle = k.snow;
    for (let i = 0; i < 30; i++) { const x = 30 + ((i * 157) % 452), y = 30 + ((i * 263) % 550); if (Math.hypot(x - CX, y - CY) < 205) continue; circle(c, x, y, 3 + (i % 3)); c.fill(); }
    frame(c, k, "frame", 11, 16);
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * TAU, r = 158 + (i % 2 ? 9 : -9); c.save(); c.translate(CX + Math.cos(a) * r, CY + Math.sin(a) * r); c.rotate(a + Math.PI / 2 + (i % 2 ? 0.75 : -0.75));
      c.fillStyle = k[i % 2 ? "holly1" : "holly2"]; c.beginPath(); c.ellipse(0, 0, 46, 18, 0, 0, TAU); c.fill(); c.restore();
    }
    c.fillStyle = k.berry; for (const deg of [30, 150, 270]) for (const [ox, oy] of [[0, 0], [14, 8], [-12, 10]]) { const a = (deg * Math.PI) / 180; circle(c, CX + Math.cos(a) * 158 + ox, CY + Math.sin(a) * 158 + oy, 11); c.fill(); }
    c.fillStyle = k.ribbon; c.strokeStyle = k.ribbonDark; c.lineWidth = 4;
    const bow = (s) => { c.beginPath(); c.moveTo(CX, 466); c.quadraticCurveTo(CX + s * 96, 410, CX + s * 100, 486); c.quadraticCurveTo(CX + s * 50, 500, CX, 466); c.closePath(); c.fill(); c.stroke(); };
    bow(1); bow(-1); circle(c, CX, 468, 15); c.fill(); c.stroke();
    c.fillStyle = k.gold; c.strokeStyle = k.goldEdge; c.lineWidth = 7; c.lineJoin = "round"; star(c, CX, CY - 8, 96, 42, 5); c.fill(); c.stroke();
  },
  shiny: ["gold", "frame"], twinkle: ["snow"],
});

// ── 11. Easter lily ── lavender dawn, white lily (opens in Easter season)
back("easter", {
  fx: 1, rim: 0xb9a0e0,
  ink: { glow: "#ffeaa4", dawn: "#b49be0", frame: "#ffd45c", leaf: "#58a35a", leafEdge: "#2f7336", petal: "#ffffff", petalBack: "#ece5f6", edge: "#9d8fbd", gold: "#ffcf3a", anther: "#d98a1f" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, 280, 10, CX, 300, 430], [[0, "glow"], [1, "dawn"]]); c.fillRect(0, 0, W, H);
    frame(c, k, "frame");
    c.lineJoin = "round"; c.lineWidth = 5; c.lineCap = "round";
    c.strokeStyle = k.leafEdge; c.lineWidth = 14; c.beginPath(); c.moveTo(CX, 330); c.lineTo(CX, 540); c.stroke(); c.strokeStyle = k.leaf; c.lineWidth = 8; c.stroke(); c.lineWidth = 5;
    c.fillStyle = k.leaf; c.strokeStyle = k.leafEdge;
    for (const s of [-1, 1]) { c.save(); c.translate(CX + s * 116, 468); c.rotate(s * -0.85); c.beginPath(); c.ellipse(0, 0, 102, 24, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    const petal = (a, fill) => {
      c.save(); c.translate(CX, 288); c.rotate(a); c.fillStyle = k[fill]; c.strokeStyle = k.edge;
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(46, -34, 44, -104, 0, -146); c.bezierCurveTo(-44, -104, -46, -34, 0, 0); c.closePath(); c.fill(); c.stroke(); c.restore();
    };
    for (let i = 0; i < 3; i++) petal(((i * 120 + 60) * Math.PI) / 180, "petalBack");
    for (let i = 0; i < 3; i++) petal((i * 120 * Math.PI) / 180, "petal");
    c.strokeStyle = k.anther; c.lineWidth = 5; c.lineCap = "round"; c.fillStyle = k.anther;
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; c.beginPath(); c.moveTo(CX, 288); c.lineTo(CX + Math.cos(a) * 58, 288 + Math.sin(a) * 58); c.stroke(); circle(c, CX + Math.cos(a) * 62, 288 + Math.sin(a) * 62, 7); c.fill(); }
    c.fillStyle = k.gold; circle(c, CX, 288, 17); c.fill();
  },
  shiny: ["frame", "gold"],
});

// ── 12. Candlelight ── a candle in the dark, its glow flickers
back("candle", {
  fx: 4, rim: 0xc9962c,
  ink: { glowIn: "#7a3d12", night: "#160b07", halo: "#ff9d3e", wax: "#fff1d0", waxShade: "#dcc89c", drip: "#fff8e4", wick: "#2a1a10", flame: "#ffb53a", flameIn: "#fff6c8", brass: "#d4a637", brassDark: "#8a6414", frame: "#c9962c" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, 250, 10, CX, 300, 420], [[0, "glowIn"], [1, "night"]]); c.fillRect(0, 0, W, H);
    c.fillStyle = grad(c, k, "rad", [CX, 255, 6, CX, 255, 250], [[0, "halo"], [1, "night"]]); c.globalAlpha = 0.5; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    frame(c, k, "frame", 11, 16);
    c.fillStyle = k.wax; rr(c, 200, 332, 112, 160, 12); c.fill();
    c.fillStyle = k.waxShade; c.fillRect(272, 336, 36, 154);
    c.fillStyle = k.drip; for (const [x, w, h] of [[214, 22, 46], [262, 18, 30], [290, 20, 52]]) { rr(c, x, 326, w, h, 9); c.fill(); }
    c.fillStyle = k.brass; crossAt(c, CX, 420, 54, 40, 11);
    c.fillStyle = k.brass; c.beginPath(); c.ellipse(CX, 496, 118, 24, 0, 0, TAU); c.fill();
    c.fillStyle = k.brassDark; c.beginPath(); c.ellipse(CX, 502, 100, 15, 0, 0, TAU); c.fill();
    c.strokeStyle = k.wick; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(CX, 334); c.lineTo(CX, 306); c.stroke();
    c.fillStyle = k.flame; c.beginPath(); c.moveTo(CX, 180); c.bezierCurveTo(308, 240, 308, 300, CX, 314); c.bezierCurveTo(204, 300, 204, 240, CX, 180); c.closePath(); c.fill();
    c.fillStyle = k.flameIn; c.beginPath(); c.moveTo(CX, 236); c.bezierCurveTo(284, 268, 282, 296, CX, 308); c.bezierCurveTo(230, 296, 228, 268, CX, 236); c.closePath(); c.fill();
  },
  shiny: ["flame"], twinkle: ["halo"],
});

// ── 13. Immaculate Heart of Mary ── Sacred Heart's pair: Marian blue, gold rays, a heart ringed with roses, a sword and a flame
back("maryheart", {
  fx: 1, rim: 0xe8b84a,
  ink: { mid: "#4f93ec", deep: "#143786", ray: "#ffd978", frame: "#ffd45c", heart: "#f0607e", heartDark: "#80173f", shine: "#ffffff", flame: "#ffb83a", flameIn: "#fff1a8", rose: "#ff9fba", roseWhite: "#ffffff", roseEdge: "#b8335e", leaf: "#3f8a4a", blade: "#e9eef5", bladeEdge: "#7d8aa0", hilt: "#ffd45c" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 440], [[0, "mid"], [1, "deep"]]); c.fillRect(0, 0, W, H);
    c.fillStyle = k.ray;
    for (let i = 0; i < 24; i++) { const a = (i / 24) * TAU + TAU / 48, w = 0.03; c.beginPath(); c.moveTo(CX, 322); c.lineTo(CX + Math.cos(a - w) * 520, 322 + Math.sin(a - w) * 520); c.lineTo(CX + Math.cos(a + w) * 520, 322 + Math.sin(a + w) * 520); c.closePath(); c.fill(); }
    frame(c, k, "frame");
    c.lineJoin = "round"; c.lineCap = "round";
    // a wreath of roses round the heart, with a gap at the top for the flame
    const ringPt = (a, rx = 176, ry = 196) => [CX + Math.cos(a) * rx, 322 + Math.sin(a) * ry];
    const ang = (i) => -Math.PI / 2 + 0.42 + (i / 14) * (TAU - 0.84);
    c.fillStyle = k.leaf;
    for (let i = 0; i < 14; i++) { const a = ang(i) + 0.2, [x, y] = ringPt(a, 176, 196); c.save(); c.translate(x, y); c.rotate(a + Math.PI / 2); c.beginPath(); c.ellipse(0, 0, 34, 11, 0, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = k.roseEdge; c.lineWidth = 4; c.lineCap = "round";
    for (let i = 0; i <= 14; i++) {
      const [x, y] = ringPt(ang(i)), r = 28;
      c.fillStyle = k[i % 2 ? "roseWhite" : "rose"]; circle(c, x, y, r); c.fill(); c.stroke();
      c.beginPath(); c.arc(x, y, 17, 0.4, 5.3); c.stroke(); c.beginPath(); c.arc(x + 1, y + 1, 8, 3.4, 8.3); c.stroke();
    }
    // the heart (a little smaller, so the wreath fits round it)
    c.save(); c.translate(CX, 330); c.scale(0.8, 0.8); c.translate(-CX, -328);
    c.fillStyle = k.heart; c.strokeStyle = k.heartDark; c.lineWidth = 11;
    c.beginPath(); c.moveTo(CX, 452); c.bezierCurveTo(112, 350, 116, 214, 198, 204); c.bezierCurveTo(234, 199, 250, 226, CX, 248);
    c.bezierCurveTo(262, 226, 278, 199, 314, 204); c.bezierCurveTo(396, 214, 400, 350, CX, 452); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = k.shine; c.globalAlpha = 0.3; c.beginPath(); c.ellipse(196, 270, 22, 46, 0.5, 0, TAU); c.fill(); c.globalAlpha = 1;
    // the sword, point deep in the heart
    c.translate(CX, 340); c.rotate(-0.62);
    c.fillStyle = k.blade; c.strokeStyle = k.bladeEdge; c.lineWidth = 5;
    c.beginPath(); c.moveTo(-96, 0); c.lineTo(-72, -13); c.lineTo(130, -13); c.lineTo(130, 13); c.lineTo(-72, 13); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = k.hilt; c.strokeStyle = k.heartDark; c.lineWidth = 4;
    rr(c, 128, -46, 22, 92, 8); c.fill(); c.stroke(); rr(c, 150, -11, 46, 22, 9); c.fill(); c.stroke(); circle(c, 204, 0, 15); c.fill(); c.stroke();
    c.restore();
    // flame on top, in the wreath's gap
    c.fillStyle = k.flame; c.beginPath(); c.moveTo(CX, 66); c.bezierCurveTo(312, 122, 316, 176, CX, 214); c.bezierCurveTo(196, 176, 200, 122, CX, 66); c.closePath(); c.fill();
    c.fillStyle = k.flameIn; c.beginPath(); c.moveTo(CX, 124); c.bezierCurveTo(284, 154, 284, 178, CX, 200); c.bezierCurveTo(228, 178, 228, 154, CX, 124); c.closePath(); c.fill();
  },
  shiny: ["ray", "frame", "flame", "blade", "hilt"],
});

// ── 14. Fleur-de-lis ── cream with a gold lily lattice, a royal blue lily (flat, a soft gloss)
const fleurPath = (c, x, y, s, band = true) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath();
  c.moveTo(0, -60); c.bezierCurveTo(20, -38, 20, -8, 0, 20); c.bezierCurveTo(-20, -8, -20, -38, 0, -60); c.closePath(); // centre petal
  for (const m of [1, -1]) {
    c.moveTo(m * 5, 18); c.bezierCurveTo(m * 8, -2, m * 26, -34, m * 52, -34); c.bezierCurveTo(m * 70, -34, m * 76, -12, m * 66, 4); // side petal, curling down
    c.bezierCurveTo(m * 64, -6, m * 56, -12, m * 46, -8); c.bezierCurveTo(m * 34, -2, m * 30, 10, m * 34, 20); c.closePath();
    c.moveTo(m * 12, 30); c.bezierCurveTo(m * 34, 28, m * 54, 36, m * 46, 56); c.bezierCurveTo(m * 42, 46, m * 28, 44, m * 12, 44); c.closePath(); // lower curl
  }
  c.moveTo(-9, 28); c.lineTo(9, 28); c.lineTo(9, 40); c.lineTo(0, 66); c.lineTo(-9, 40); c.closePath(); // tail
  if (!band) c.rect(-24, 14, 48, 14);
  c.restore();
};
back("fleur", {
  fx: 0, rim: 0x2a4aa0,
  ink: { cream: "#f8f1dc", cream2: "#eadcb4", lattice: "#e2cf98", mini: "#d9b550", blue: "#243f94", blueEdge: "#12255f", gold: "#e0b13c", frameOut: "#243f94", frameIn: "#e0b13c" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 430], [[0, "cream"], [1, "cream2"]]); c.fillRect(0, 0, W, H);
    c.strokeStyle = k.lattice; c.lineWidth = 3;
    for (let i = -8; i < 14; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64 + 640, 640); c.moveTo(i * 64 + 640, 0); c.lineTo(i * 64, 640); c.stroke(); }
    c.fillStyle = k.mini;
    for (let r = 0; r < 10; r++) for (let q = 0; q < 9; q++) { const x = q * 64 + (r % 2 ? 32 : 0), y = r * 64 + 32; if (Math.hypot(x - CX, y - CY) < 150) continue; fleurPath(c, x, y, 0.2, false); c.fill(); }
    frame(c, k, "frameOut", 11, 22); frame(c, k, "frameIn", 25, 6);
    c.fillStyle = k.gold; c.globalAlpha = 0.28; circle(c, CX, CY, 150); c.fill(); c.globalAlpha = 1;
    c.strokeStyle = k.gold; c.lineWidth = 6; circle(c, CX, CY, 150); c.stroke();
    c.fillStyle = k.blue; c.strokeStyle = k.blueEdge; c.lineWidth = 10; c.lineJoin = "round";
    fleurPath(c, CX, CY - 8, 1.95); c.fill("nonzero"); c.stroke();
    c.fillStyle = k.gold; c.save(); c.translate(CX, CY - 8); c.scale(1.95, 1.95); rr(c, -27, 12, 54, 18, 5); c.restore(); c.fill(); c.stroke();
  },
});

// ── 15. Jerusalem cross ── pilgrim red crosses on white-gold, thin gold foil edges
const potent = (c, x, y, len, t, bar, barT) => { // a cross with a T at each arm end
  c.fillRect(x - len, y - t / 2, len * 2, t); c.fillRect(x - t / 2, y - len, t, len * 2);
  for (const m of [-1, 1]) { c.fillRect(x + m * len - barT / 2, y - bar / 2, barT, bar); c.fillRect(x - bar / 2, y + m * len - barT / 2, bar, barT); }
};
back("jerusalem", {
  fx: 1, rim: 0xc0282f,
  ink: { cream: "#fcf8ec", cream2: "#e9dcba", red: "#c0282f", gold: "#f0b83a", goldIn: "#fff0a8", frame: "#c0282f", frameGold: "#f0b83a" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 430], [[0, "cream"], [1, "cream2"]]); c.fillRect(0, 0, W, H);
    frame(c, k, "frame", 11, 22); frame(c, k, "frameGold", 26, 6);
    const draw = () => {
      c.fillStyle = k.red; c.strokeStyle = k.gold; c.lineWidth = 7; c.lineJoin = "miter";
      // the gold edge: draw it fatter first, then the red on top
      for (const pass of [0, 1]) {
        const grow = pass ? 0 : 7;
        c.fillStyle = pass ? k.red : k.gold;
        potent(c, CX, CY, 150 + grow, 60 + grow * 2, 112 + grow * 2, 30 + grow * 2);
        for (const [dx, dy] of [[-92, -92], [92, -92], [-92, 92], [92, 92]]) { c.fillRect(CX + dx - 11 - grow, CY + dy - 31 - grow, 22 + grow * 2, 62 + grow * 2); c.fillRect(CX + dx - 31 - grow, CY + dy - 11 - grow, 62 + grow * 2, 22 + grow * 2); }
      }
    };
    draw();
    c.fillStyle = k.goldIn; circle(c, CX, CY, 9); c.fill();
  },
  shiny: ["gold", "goldIn", "frameGold"],
});

// ── 16. St. Peter's keys ── a gold key and a silver key crossed on deep teal
const keyAt = (c, x, y, rot, fill, edge, shade) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineJoin = "round"; c.lineCap = "round";
  c.fillStyle = fill; c.strokeStyle = edge; c.lineWidth = 6;
  rr(c, -13, -118, 26, 262, 8); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-13, 66); c.lineTo(-62, 66); c.lineTo(-62, 100); c.lineTo(-38, 100); c.lineTo(-38, 144); c.lineTo(-13, 144); c.closePath(); c.fill(); c.stroke();
  c.lineWidth = 26; c.strokeStyle = fill; circle(c, 0, -150, 36); c.stroke();
  c.lineWidth = 5; c.strokeStyle = edge; circle(c, 0, -150, 49); c.stroke(); circle(c, 0, -150, 23); c.stroke();
  c.fillStyle = shade; c.fillRect(2, -112, 7, 250);
  c.restore();
};
back("keys", {
  fx: 1, rim: 0x2f9aa3,
  ink: { mid: "#17909a", deep: "#06303a", frame: "#ffd45c", gold: "#ffd45c", goldEdge: "#8a5f0e", goldShade: "#c99a2c", silver: "#f1f5fa", silverEdge: "#5e6c7e", silverShade: "#aab6c6", cord: "#ffd45c" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "rad", [CX, CY, 10, CX, CY, 440], [[0, "mid"], [1, "deep"]]); c.fillRect(0, 0, W, H);
    frame(c, k, "frame", 11, 18);
    c.strokeStyle = k.frame; c.lineWidth = 4; circle(c, CX, CY + 6, 218); c.stroke();
    keyAt(c, CX, CY + 20, 0.72, k.gold, k.goldEdge, k.goldShade);
    keyAt(c, CX, CY + 20, -0.72, k.silver, k.silverEdge, k.silverShade);
    c.fillStyle = k.cord; c.strokeStyle = k.goldEdge; c.lineWidth = 4; circle(c, CX, CY + 38, 17); c.fill(); c.stroke();
  },
  shiny: ["frame", "gold", "goldShade", "silver", "silverShade", "cord"],
});

// ── 17. Lamb with banner ── Agnus Dei on a sunrise hill, its halo twinkles
back("lamb", {
  fx: 3, rim: 0xf2c75c,
  ink: { skyTop: "#ffe9b8", skyLow: "#ffc9a0", sun: "#fff6d0", hill: "#6bb36a", hill2: "#8ccb78", wool: "#ffffff", woolEdge: "#b9a98e", face: "#f4e8d6", dark: "#4a3d38", halo: "#ffd45c", pole: "#c99a2c", flag: "#ffffff", cross: "#d12f3d", frame: "#ffd45c", spark: "#fff6b0", flower: "#ffffff" },
  draw(c, k) {
    c.fillStyle = grad(c, k, "lin", [0, 0, 0, H], [[0, "skyTop"], [1, "skyLow"]]); c.fillRect(0, 0, W, H);
    c.fillStyle = grad(c, k, "rad", [CX, 300, 10, CX, 300, 300], [[0, "sun"], [1, "skyTop"]]); c.globalAlpha = 0.6; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.fillStyle = k.hill2; c.beginPath(); c.moveTo(0, 470); c.quadraticCurveTo(160, 420, 300, 470); c.quadraticCurveTo(420, 510, W, 450); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = k.hill; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(200, 480, W, 530); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
    c.fillStyle = k.flower; for (const [x, y] of [[70, 560], [150, 580], [380, 570], [450, 555], [300, 590]]) { circle(c, x, y, 6); c.fill(); }
    frame(c, k, "frame", 11, 18);
    c.lineJoin = "round"; c.lineCap = "round";
    // legs and tail
    c.save(); c.translate(256, 500); c.scale(1.2, 1.2); c.translate(-290, -500);
    c.fillStyle = k.dark; c.strokeStyle = k.dark; c.lineWidth = 3;
    for (const x of [176, 216, 286, 326]) rr(c, x - 9, 420, 18, 82, 7), c.fill();
    // wool
    c.fillStyle = k.wool; c.strokeStyle = k.woolEdge; c.lineWidth = 5;
    for (const [x, y, r] of [[170, 390, 42], [214, 358, 48], [270, 350, 50], [322, 370, 46], [344, 410, 36], [196, 424, 40], [250, 432, 42], [304, 424, 40], [150, 430, 30]]) { circle(c, x, y, r); c.fill(); c.stroke(); }
    c.fillStyle = k.wool; for (const [x, y, r] of [[214, 362, 40], [270, 356, 44], [322, 374, 40], [196, 420, 34], [250, 428, 36], [304, 420, 34], [170, 392, 36]]) { circle(c, x, y, r); c.fill(); }
    c.strokeStyle = k.woolEdge; c.lineWidth = 4;
    for (const [x, y, r] of [[200, 372, 14], [250, 350, 16], [300, 366, 14], [330, 398, 12], [230, 410, 14], [280, 414, 15], [175, 410, 11]]) { c.beginPath(); c.arc(x, y, r, 3.4, 5.9); c.stroke(); }
    // head, ears, halo
    c.strokeStyle = k.halo; c.lineWidth = 10; circle(c, 384, 318, 50); c.stroke();
    c.fillStyle = k.dark; c.beginPath(); c.ellipse(350, 306, 26, 11, -0.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(418, 296, 24, 10, 0.5, 0, TAU); c.fill();
    c.fillStyle = k.face; c.strokeStyle = k.dark; c.lineWidth = 4; c.beginPath(); c.ellipse(384, 330, 30, 38, 0.1, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = k.dark; circle(c, 394, 322, 5); c.fill(); c.beginPath(); c.ellipse(388, 350, 8, 5, 0, 0, TAU); c.fill();
    c.fillStyle = k.wool; circle(c, 372, 292, 20); c.fill(); circle(c, 396, 288, 18); c.fill();
    c.restore();
    // staff and banner
    c.save(); c.translate(-28, 0);
    c.strokeStyle = k.pole; c.lineWidth = 8; c.beginPath(); c.moveTo(318, 440); c.lineTo(318, 96); c.stroke();
    c.fillStyle = k.pole; crossAt(c, 318, 86, 38, 26, 8);
    c.fillStyle = k.flag; c.strokeStyle = k.pole; c.lineWidth = 5;
    c.beginPath(); c.moveTo(322, 120); c.lineTo(456, 120); c.lineTo(430, 156); c.lineTo(456, 192); c.lineTo(322, 192); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = k.cross; crossAt(c, 372, 156, 54, 54, 14);
    c.fillStyle = k.wool; circle(c, 318, 440, 18); c.fill(); c.restore();
    c.fillStyle = k.spark;
    for (const [x, y, r] of [[96, 130, 7], [140, 220, 5], [84, 300, 6], [440, 420, 5], [90, 440, 5], [200, 110, 5]]) { star(c, x, y, r * 2, r * 0.7, 4); c.fill(); }
  },
  shiny: ["halo", "pole", "frame"], twinkle: ["spark"],
});

// ── drawing entry points ──
const inks = (def, mask) => new Proxy({}, {
  get: (_, name) => (!mask ? def.ink[name] ?? "#f0f" : def.shiny?.includes(name) ? "#f00" : def.twinkle?.includes(name) ? "#0f0" : "#000"),
});

/** Draws the back `id` into `ctx` in 512 x 610 card space: its colours, or (mask) its shiny and twinkling bits as red and green. */
export function drawBack(ctx, id, mask = false) {
  const def = BACKS[id];
  if (!def) return false;
  ctx.save();
  def.draw(ctx, inks(def, mask));
  ctx.restore();
  return true;
}

/** The one shader the newer backs share (the vertex shader is card3d.js's). `uFx` picks the effect (see the top of this file); the mask is the `uRelief` texture. */
export const BACK_FX_FRAG = `
  precision highp float;
  uniform sampler2D uBase;
  uniform sampler2D uRelief;
  uniform vec3 uLightDir;
  uniform float uTime;
  uniform float uFx;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;

  float h21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  void main() {
    vec2 uv = vUv;
    if (uFx > 1.5 && uFx < 2.5) {
      uv += vec2(sin(uv.y * 24.0 + uTime * 1.5), cos(uv.x * 20.0 + uTime * 1.2)) * 0.005;
    }
    vec3 N = normalize(vWorldNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    vec3 L = normalize(uLightDir);
    vec3 H = normalize(L + V);
    float tilt = N.x * 1.3 + N.y;
    float spec = pow(max(dot(N, H), 0.0), 36.0);
    vec3 col = texture2D(uBase, uv).rgb;
    vec4 m = texture2D(uRelief, uv);
    col += vec3(1.0, 0.98, 0.94) * spec * 0.10 + pow(1.0 - max(dot(N, V), 0.0), 3.0) * 0.06;

    if (uFx > 0.5 && uFx < 4.5) {
      float band = pow(max(sin((uv.x * 0.9 + uv.y * 0.7 + tilt * 0.8) * 8.0 + uTime * 0.6), 0.0), 7.0);
      float gh = h21(floor(uv * 56.0));
      float glint = step(0.9, gh) * pow(max(sin(uTime * 2.0 + gh * 60.0 + tilt * 5.0), 0.0), 8.0);
      col += m.r * (vec3(1.0, 0.92, 0.7) * band * 0.42 + vec3(1.0, 0.96, 0.8) * (glint * 0.6 + spec * 0.5));
    }
    if (uFx > 1.5 && uFx < 2.5) {
      float caustic = pow(max(sin(uv.x * 30.0 + sin(uv.y * 18.0 + uTime * 1.2) * 2.0 + uTime * 0.8), 0.0), 8.0);
      col += (1.0 - m.r) * vec3(0.55, 0.85, 1.0) * caustic * 0.20;
    }
    if (uFx > 2.5 && uFx < 3.5) {
      float tw = 0.5 + 0.5 * sin(uTime * 2.4 + uv.x * 19.0 + uv.y * 27.0);
      col *= 1.0 + m.g * (tw - 0.2) * 0.8;
      col += m.g * tw * 0.12;
    }
    if (uFx > 3.5 && uFx < 4.5) {
      float fl = 1.0 + 0.10 * sin(uTime * 7.1) + 0.07 * sin(uTime * 12.3 + 1.0);
      col += m.g * vec3(0.45, 0.25, 0.07) * (fl - 0.45);
      col += m.r * vec3(0.5, 0.3, 0.05) * (fl - 1.0) * 3.0;
    }
    if (uFx > 4.5 && uFx < 5.5) {
      vec2 cell = floor(uv * vec2(17.0, 21.0));
      float h = h21(cell);
      float g = pow(max(sin(uTime * 1.2 + h * 40.0 + tilt * 7.0), 0.0), 10.0);
      col += m.r * (vec3(1.0, 0.9, 0.55) * g * 0.55 + spec * 0.3);
    }
    if (uFx > 5.5) {
      float ph = uv.x * 1.55 + uv.y * 1.15 + tilt * 1.2 + uTime * 0.08;
      vec3 prism = 0.52 + 0.48 * cos(6.28318 * (ph + vec3(0.0, 0.33, 0.67)));
      float fres = pow(1.0 - max(dot(N, V), 0.0), 2.5);
      float amt = (0.30 + 0.30 * fres + 0.26 * spec) * mix(0.30, 1.0, m.r);
      col = mix(col, col * (0.76 + prism * 0.96) + prism * 0.16, amt);
      float gh = h21(floor(uv * 84.0));
      float gl = step(0.62, gh) * pow(max(sin(gh * 24.0 + tilt * 6.5 + uTime * 1.2), 0.0), 14.0);
      col += prism * gl * 0.42 * mix(0.25, 1.0, m.r);
    }
    gl_FragColor = vec4(col, 1.0);
  }
`;

// ── small tile pictures (for the card-back grid and the home row) ──
const OLD_TILES = {
  classic(c) { const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#35549e"); g.addColorStop(1, "#213668"); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "#f7f1e3"; c.lineWidth = 22; rr(c, 11, 11, W - 22, H - 22, 28); c.stroke(); c.fillStyle = "#ffd45c"; crossAt(c, CX, CY, 230, 150, 36); },
  holo(c) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#ff9ad5"); g.addColorStop(0.35, "#9ad7ff"); g.addColorStop(0.65, "#b6ffb0"); g.addColorStop(1, "#ffe27a");
    c.fillStyle = "#2f4e9c"; c.fillRect(0, 0, W, H); c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    c.strokeStyle = "#f7f1e3"; c.lineWidth = 22; rr(c, 11, 11, W - 22, H - 22, 28); c.stroke(); c.fillStyle = "#ffd45c"; crossAt(c, CX, CY, 230, 150, 36);
  },
  silver(c) {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, "#d6dee8"); g.addColorStop(0.4, "#8b99ab"); g.addColorStop(0.7, "#c4cfdb"); g.addColorStop(1, "#6a788a");
    c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = "#eef4fb"; c.lineWidth = 22; rr(c, 14, 14, W - 28, H - 28, 26); c.stroke();
    c.lineWidth = 9; circle(c, CX, CY, 140); c.stroke(); c.fillStyle = "#f3f7fc"; crossAt(c, CX, CY, 220, 150, 34);
  },
  glass(c) {
    const jewels = ["#d4223e", "#1b55c4", "#eba31c", "#198c58", "#8732b5", "#e26820"];
    for (let i = 0; i < 16; i++) { c.fillStyle = jewels[i % 6]; c.beginPath(); c.moveTo(CX, CY); c.arc(CX, CY, 460, (i / 16) * TAU - Math.PI / 2, ((i + 1) / 16) * TAU - Math.PI / 2); c.closePath(); c.fill(); }
    c.fillStyle = "#ffcf4d"; circle(c, CX, CY, 124); c.fill(); c.strokeStyle = "#181920"; c.lineWidth = 22; rr(c, 11, 11, W - 22, H - 22, 26); c.stroke(); circle(c, CX, CY, 124); c.stroke();
    c.fillStyle = "#1e1c24"; crossAt(c, CX, CY, 180, 124, 30);
  },
};

/** A small picture of the back `id` as a data URL (the grid's tile), or "" outside a browser. The same drawing the card uses, without its shine. */
export function backTileUrl(id, width = 72) {
  if (typeof document === "undefined") return "";
  try {
    const cv = document.createElement("canvas"), s = width / W;
    cv.width = width; cv.height = Math.round(H * s);
    const c = cv.getContext("2d");
    c.scale(s, s);
    rr(c, 0, 0, W, H, 40); c.clip();
    if (!drawBack(c, id)) (OLD_TILES[id] ?? OLD_TILES.classic)(c);
    return cv.toDataURL("image/png");
  } catch { return ""; }
}
