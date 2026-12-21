// The picture tiles for the pickers (tower-styles.js and bell-styles.js give every item `img`): a small SVG drawn right here
// (a data URL, nothing to download), so the picker shows what you will see in play. Pure: no DOM; the tests read the string.

const f = (n) => Math.round(n * 10) / 10;
const seeded = (seed) => { let s = seed >>> 0 || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
const hashOf = (str) => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const url = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

// the tower's parts, on a 96 x 96 tile: the tower stands at x 30..66, the roof's point is at (48, 6)
const T = {
  vines: (greens, roses) => {
    const r = seeded(5); let s = "";
    for (const x0 of [30, 62]) for (let y = 38; y < 80; y += 3) for (let x = x0; x < x0 + 4; x += 2) if (r() < 0.8) s += `<rect x="${x}" y="${y}" width="2.4" height="3" fill="${greens[(x + y) % greens.length]}"/>`;
    for (let k = 0; k < 8; k++) s += `<circle cx="${k % 2 ? 63.5 : 32.5}" cy="${42 + k * 5}" r="2" fill="${roses[k % roses.length]}"/>`;
    for (let x = 4; x < 90; x += 7) s += `<circle cx="${x}" cy="82" r="1.8" fill="${roses[(x >> 2) % roses.length]}"/>`;
    return s;
  },
  pumpkins: () => `<circle cx="38" cy="82" r="4.4" fill="#e8801e"/><circle cx="58" cy="83" r="5.6" fill="#d9701a"/><rect x="57" y="76" width="2" height="3" fill="#4a7a2a"/><rect x="22" y="70" width="5" height="12" fill="#d9b04a"/><rect x="69" y="70" width="5" height="12" fill="#d9b04a"/>`,
  drift: (c) => { const r = seeded(3); return Array.from({ length: 14 }, () => `<rect x="${f(4 + r() * 86)}" y="${f(4 + r() * 60)}" width="3" height="2" fill="${r() < 0.5 ? c : "#c8501e"}"/>`).join(""); },
  snow: () => { const r = seeded(9); return `<polygon points="35,34 48,8 61,34 56,32 48,22 40,32" fill="#f4f8fc"/><rect x="28" y="33" width="40" height="3" fill="#f4f8fc"/><rect y="78" width="96" height="3" fill="#f4f8fc"/>` + Array.from({ length: 22 }, () => `<circle cx="${f(r() * 96)}" cy="${f(r() * 76)}" r="1.4" fill="#fff"/>`).join("") + `<circle cx="80" cy="80" r="4.5" fill="#fff"/><circle cx="80" cy="73" r="3.2" fill="#fff"/><rect x="78" y="68" width="4" height="1.6" fill="#c8262f"/>`; },
  banners: (cloth, trim, star) => [33, 63].map((x) => `<polygon points="${x - 2},40 ${x + 3},40 ${x + 3},62 ${x + 0.5},58 ${x - 2},62" fill="${cloth}" stroke="${trim}" stroke-width="1"/><rect x="${x - 3}" y="38.5" width="7" height="2" fill="${trim}"/>` + (star ? `<circle cx="${x + 0.5}" cy="47" r="1.6" fill="${trim}"/>` : `<rect x="${x}" y="44" width="1.6" height="7" fill="${trim}"/><rect x="${x - 1.6}" y="46" width="4.8" height="1.6" fill="${trim}"/>`)).join(""),
  bunting: () => { const cs = ["#c8262f", "#f0c246", "#2e8a4c", "#2e5fa8", "#f4efe2"]; let s = `<path d="M24 22 Q48 52 72 22" fill="none" stroke="#8a6a3a" stroke-width="1.2"/><path d="M26 18 L47 10 M70 18 L49 10" fill="none" stroke="#8a6a3a" stroke-width="1"/>`; for (let i = 1; i < 11; i++) { const t = i / 11, x = 24 + 48 * t, y = 22 + 30 * Math.sin(Math.PI * t) * 0.5 + 0.1; s += `<polygon points="${f(x - 2.4)},${f(y)} ${f(x + 2.4)},${f(y)} ${f(x)},${f(y + 6)}" fill="${cs[i % 5]}"/>`; } return s; },
  waves: () => `<path d="M0 80 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#2f9fe0" stroke-width="2.4"/><path d="M0 87 q6 -3 12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke="#8fd4f4" stroke-width="2"/><rect x="60" y="68" width="2" height="9" fill="#2a2f3a"/><rect x="57" y="70" width="8" height="1.6" fill="#2a2f3a"/>`,
  sun: (c) => `<circle cx="48" cy="70" r="20" fill="${c}" opacity=".35"/><circle cx="48" cy="70" r="9" fill="${c}"/>` + Array.from({ length: 9 }, (_, i) => { const a = Math.PI + (i + 0.5) * (Math.PI / 9); return `<line x1="${f(48 + Math.cos(a) * 12)}" y1="${f(70 + Math.sin(a) * 12)}" x2="${f(48 + Math.cos(a) * 30)}" y2="${f(70 + Math.sin(a) * 30)}" stroke="${c}" stroke-width="1.4" opacity=".6"/>`; }).join(""),
  stars: () => { const r = seeded(4); return Array.from({ length: 20 }, () => `<circle cx="${f(r() * 96)}" cy="${f(r() * 60)}" r="${r() < 0.2 ? 1.8 : 1}" fill="${r() < 0.25 ? "#ffe27a" : "#fff"}"/>`).join("") + `<circle cx="80" cy="14" r="7" fill="#fff0c0"/><circle cx="83" cy="12" r="6" fill="#16205a"/><path d="M0 14 Q30 4 60 20" fill="none" stroke="rgb(90 230 180 / .5)" stroke-width="5"/>`; },
  cactus: () => `<rect x="76" y="62" width="5" height="20" fill="#3f9a4a"/><rect x="70" y="68" width="6" height="3" fill="#3f9a4a"/><rect x="70" y="62" width="3" height="9" fill="#3f9a4a"/><rect x="81" y="66" width="5" height="3" fill="#3f9a4a"/><rect x="84" y="60" width="3" height="9" fill="#3f9a4a"/><rect x="31" y="40" width="2" height="22" fill="#c8262f"/><rect x="63" y="40" width="2" height="22" fill="#c8262f"/>`,
  wreath: (cs) => `<ellipse cx="48" cy="86" rx="17" ry="6" fill="#3d9a4a"/><ellipse cx="48" cy="86" rx="9" ry="2.6" fill="#7a9a6a"/>` + [[33, 82], [63, 82], [48, 79], [48, 91]].map(([x, y], i) => `<rect x="${x - 1.4}" y="${y - 8}" width="2.8" height="8" fill="${cs[i === 2 ? 1 : 0]}"/><circle cx="${x}" cy="${y - 9.5}" r="1.9" fill="#ffd24c"/>`).join("") + `<polygon points="30,38 42,38 48,52 54,38 66,38 66,44 30,44" fill="#6b3fa0"/>`,
  crib: () => `<polygon points="28,86 48,66 68,86" fill="#c9a24a"/><rect x="30" y="76" width="2.4" height="10" fill="#8a5a2a"/><rect x="64" y="76" width="2.4" height="10" fill="#8a5a2a"/><rect x="36" y="78" width="3" height="8" fill="#2e5fa8"/><rect x="57" y="78" width="3" height="8" fill="#7a4a2a"/><rect x="45" y="82" width="6" height="3" fill="#8a5a2a"/><circle cx="48" cy="81" r="1.8" fill="#fff6c0"/><polygon points="48,2 50,8 56,8 51,12 53,18 48,14 43,18 45,12 40,8 46,8" fill="#ffe27a"/><polygon points="34,36 62,36 58,46 48,43 38,46" fill="#2f7a3c"/>`,
  drape: (c) => `<path d="M28 34 Q48 54 68 34" fill="none" stroke="${c}" stroke-width="5"/><rect x="43" y="2" width="10" height="13" fill="${c}"/>`,
  lilies: () => [30, 40, 56, 66].map((x, i) => `<rect x="${x}" y="${72 + (i % 2) * 2}" width="1.6" height="9" fill="#3d8a3d"/><polygon points="${x - 3},${70 + (i % 2) * 2} ${x + 4.6},${70 + (i % 2) * 2} ${x + 0.8},${77 + (i % 2) * 2}" fill="#fff"/><circle cx="${x + 0.8}" cy="${71 + (i % 2) * 2}" r="1.2" fill="#ffd24c"/>`).join(""),
};

/** One tower look's tile. `tile`: { sky: [top, bottom], wall, roof, roof2?, ground, town: [wall, roof], night?, extra?: (toolbox) => svg }. */
export function towerTile(tile, id = "tile") {
  const { sky, wall, roof, ground, town } = tile, roof2 = tile.roof2 ?? tile.roof, n = hashOf(id) % 997;
  const houses = (x, w) => `<rect x="${x}" y="68" width="${w}" height="12" fill="${town[0]}"/><polygon points="${x - 1},68 ${x + w + 1},68 ${x + w / 2},58" fill="${town[1]}"/><rect x="${x + w / 2 - 1.5}" y="72" width="3" height="4" fill="${tile.night ? "#ffd27a" : "#5a3c26"}"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="s${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`
    + `<rect width="96" height="96" rx="14" fill="url(#s${n})"/><rect y="78" width="96" height="18" fill="${ground}"/>`
    + houses(3, 21) + houses(72, 21)
    + `<rect x="30" y="34" width="36" height="46" fill="${wall}"/><rect x="30" y="34" width="4" height="46" fill="rgb(255 255 255 / .22)"/><rect x="62" y="34" width="4" height="46" fill="rgb(0 0 0 / .14)"/>`
    + `<rect x="35" y="48" width="26" height="24" fill="#3a2d22"/><rect x="35" y="48" width="26" height="2" fill="rgb(255 255 255 / .25)"/>`
    + `<rect x="35" y="35.5" width="26" height="9" fill="#2b2420"/>` + [41, 48, 55].map((x) => `<polygon points="${x - 2.6},37 ${x + 2.6},37 ${x + 3.4},43 ${x - 3.4},43" fill="#c9983e"/>`).join("")
    + `<rect x="28" y="32" width="40" height="3" fill="rgb(255 255 255 / .35)"/>`
    + `<polygon points="35,34 48,8 61,34" fill="${roof}"/><polygon points="${f(41.5)},21 ${f(54.5)},21 ${f(57.9)},27.7 ${f(38.1)},27.7" fill="${roof2}" opacity=".95"/><polygon points="48,8 61,34 54,34" fill="rgb(0 0 0 / .14)"/>`
    + `<rect x="47" y="1" width="2" height="8" fill="#e8b93c"/><rect x="44" y="3.4" width="8" height="2" fill="#e8b93c"/>`
    + `<rect x="46.5" y="73" width="3" height="6" fill="#4a3020"/>`
    + (tile.extra ? tile.extra(T) : "") + `</svg>`;
  return url(svg);
}

// ───────── bells ─────────
/** A bell tile: three bells (their note colors in the band) hanging from a beam on a sky, in the look's colors. `spec`: { body, hi, lip, tile: { sky, beam }, mark?: (cx, cy) => svg }. */
export function bellTile(spec, id = "bell") {
  const sky = spec.tile?.sky ?? ["#cfe5f2", "#f6f1e4"], cols = ["#d8333b", "#e8a020", "#2f7de1"], n = hashOf(id) % 997;
  const bell = (cx, y, s, band) => {
    const w = 15 * s, h = 17 * s;
    return `<rect x="${f(cx - 1)}" y="${f(y - 5)}" width="2" height="5" fill="#6b5a3a"/>`
      + `<path d="M${f(cx - w * 0.36)} ${f(y)} Q${f(cx - w * 0.4)} ${f(y + h * 0.55)} ${f(cx - w * 0.55)} ${f(y + h * 0.82)} L${f(cx - w * 0.7)} ${f(y + h)} L${f(cx + w * 0.7)} ${f(y + h)} L${f(cx + w * 0.55)} ${f(y + h * 0.82)} Q${f(cx + w * 0.4)} ${f(y + h * 0.55)} ${f(cx + w * 0.36)} ${f(y)} Z" fill="${spec.body}"/>`
      + `<path d="M${f(cx - w * 0.36)} ${f(y)} Q${f(cx - w * 0.4)} ${f(y + h * 0.55)} ${f(cx - w * 0.55)} ${f(y + h * 0.82)} L${f(cx - w * 0.7)} ${f(y + h)} L${f(cx - w * 0.5)} ${f(y + h)} Q${f(cx - w * 0.3)} ${f(y + h * 0.6)} ${f(cx - w * 0.2)} ${f(y)} Z" fill="${spec.hi}" opacity=".8"/>`
      + `<rect x="${f(cx - w * 0.52)}" y="${f(y + h * 0.5)}" width="${f(w * 1.04)}" height="${f(h * 0.15)}" fill="${band}"/>`
      + `<rect x="${f(cx - w * 0.7)}" y="${f(y + h * 0.93)}" width="${f(w * 1.4)}" height="${f(h * 0.07)}" fill="${spec.lip}"/>`
      + (spec.mark ? spec.mark(cx, y, w, h) : "") + `<circle cx="${cx}" cy="${f(y + h + 2)}" r="1.8" fill="#3b3530"/>`;
  };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="b${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`
    + `<rect width="96" height="96" rx="14" fill="url(#b${n})"/><rect x="6" y="14" width="84" height="6" fill="${spec.tile?.beam ?? "#6b4a2b"}"/><rect x="6" y="20" width="84" height="1.6" fill="rgb(0 0 0 / .2)"/>`
    + bell(24, 26, 1.0, cols[0]) + bell(48, 26, 1.18, cols[1]) + bell(72, 26, 1.0, cols[2])
    + (spec.tile?.extra ?? "") + `</svg>`;
  return url(svg);
}
