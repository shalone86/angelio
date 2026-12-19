// The picture tiles for "Your church" (church-styles.js gives every look `img`): a small SVG drawn right here (a data URL, nothing
// to download): the sanctuary seen from the back of the church, in that look. Pure: no DOM; the tests read the string.
const f = (n) => Math.round(n * 10) / 10;
const hashOf = (str) => { let h = 2166136261; for (const ch of String(str)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const url = (svg) => `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
const R = (x, y, w, h, c, extra = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"${extra}/>`;
const C = (x, y, r, c, extra = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}"${extra}/>`;
const PG = (pts, c) => `<polygon points="${pts.map((p) => p.map(f).join(",")).join(" ")}" fill="${c}"/>`;

// pieces (on a 96 x 96 tile: the altar at x 36..60, y 30..42; the walls' windows at x 10..26 and 70..86; the floor from y 42)
const T = {
  flowers: (x, y, cols, n = 9, r = 7) => { let s = R(x - 3, y + 1, 6, 5, "#c8b48a"); for (let i = 0; i < n; i++) { const a = i * 2.4, rr = r * Math.sqrt((i + 0.5) / n); s += C(x + Math.cos(a) * rr * 0.9, y - 2 + Math.sin(a) * rr * 0.55 - (1 - rr / r) * 3, 2.4, cols[i % cols.length]); } return s; },
  lily: (x, y) => R(x - 0.5, y, 1.2, 9, "#3d8a3d") + PG([[x - 3.2, y - 2.6], [x + 3.4, y - 2.6], [x + 0.1, y + 3]], "#fff") + C(x, y - 1.4, 1, "#ffd24c"),
  banner: (x, y, w, h, c, trim, mark) => R(x - w / 2 - 1, y - 1.5, w + 2, 2, trim) + PG([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x, y + h - 3], [x - w / 2, y + h]], c) + (mark === "cross" ? R(x - 0.7, y + 3, 1.4, h - 7, trim) + R(x - 2.4, y + 5, 4.8, 1.4, trim) : mark === "star" ? C(x, y + h / 2 - 1, 2, trim) : mark === "sun" ? C(x, y + h / 2 - 1, 2.4, trim) : R(x - 0.7, y + 3, 1.4, h - 7, trim)),
  candle: (x, y, h = 6) => R(x - 1, y - h, 2, h, "#fbf6ea") + `<ellipse cx="${f(x)}" cy="${f(y - h - 1.8)}" rx="1.1" ry="2" fill="#ffb02e"/>`,
  glow: (x, y, r) => C(x, y, r, "#ffb347", ' opacity=".28"'),
  tree: (x, y, h, c = "#2a7a3a") => R(x - 1, y, 2, 3, "#5e3a22") + PG([[x - h * 0.34, y], [x + h * 0.34, y], [x, y - h]], c) + [0.25, 0.5, 0.72].map((t, i) => C(x + (i - 1) * 2.6, y - h * t, 1.1, ["#d62828", "#ffd75e", "#5ad0ff"][i])).join("") + C(x, y - h - 0.5, 1.6, "#fff2b0"),
  bow: (x, y, c, t = c) => PG([[x - 4, y - 2], [x, y], [x - 4, y + 2]], c) + PG([[x + 4, y - 2], [x, y], [x + 4, y + 2]], c) + C(x, y, 1.4, t),
  pumpkin: (x, y, r = 3.2, c = "#e8801e") => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(r * 0.78)}" fill="${c}"/>` + R(x - 0.5, y - r * 0.9, 1.1, 1.6, "#4a7a2a"),
  sheaf: (x, y) => [-3, -1.5, 0, 1.5, 3].map((d) => `<line x1="${f(x)}" y1="${f(y + 8)}" x2="${f(x + d * 1.4)}" y2="${f(y - 2)}" stroke="#d9b04a" stroke-width="1.3"/>`).join("") + R(x - 3, y + 3, 6, 1.4, "#8a5a2a"),
};

/** One look's tile. `tile`: { wall, floor: [a, b], rug, glass?: [a, b], night?, extra?: (T) => svg }. */
export function churchTile(tile, id = "tile") {
  const { wall = "#e9dfcc", floor = ["#cfc4b0", "#b2a690"], rug = "#a8323a", glass = ["#3d6fc4", "#c8262f"], night = false } = tile, n = hashOf(id) % 997;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><clipPath id="c${n}"><rect width="96" height="96" rx="14"/></clipPath></defs><g clip-path="url(#c${n})">`;
  s += R(0, 0, 96, 42, wall);
  for (let y = 42, j = 0; y < 96; y += 9, j++) for (let x = (j % 2) * -6, i = 0; x < 96; x += 12, i++) s += R(x, y, 12, 9, (i + j) % 2 ? floor[0] : floor[1]);
  for (const [x0, k] of [[10, 0], [70, 1]]) s += `<path d="M${x0} 30 V14 Q${x0 + 8} 3 ${x0 + 16} 14 V30 Z" fill="${glass[k]}"/>` + R(x0 + 7.4, 8, 1.2, 22, "#2a2420") + R(x0, 20, 16, 1.2, "#2a2420");
  s += R(36, 36, 24, 6, "#f6f1e6") + R(36, 33, 24, 3, "#d9d2c0") + R(46.6, 24, 2.8, 10, "#c9983e") + R(43, 26.6, 10, 2.4, "#c9983e");
  s += R(33, 31, 2, 5, "#fbf6ea") + R(61, 31, 2, 5, "#fbf6ea") + C(34, 29, 1.2, "#ffb347") + C(62, 29, 1.2, "#ffb347");
  s += PG([[43, 42], [53, 42], [64, 96], [32, 96]], rug);
  for (const [y, x0, x1] of [[56, 4, 36], [72, 0, 30]]) { s += R(x0, y, x1 - x0, 5, "#8a5a2e") + R(x0, y - 3, x1 - x0, 3, "#6a4020") + R(96 - x1, y, x1 - x0, 5, "#8a5a2e") + R(96 - x1, y - 3, x1 - x0, 3, "#6a4020"); }
  s += tile.extra ? tile.extra(T) : "";
  if (night) s += R(0, 0, 96, 96, "#0b0a1a", ' opacity=".32"');
  return url(`${s}</g></svg>`);
}
export { T as churchTileParts, R, C, PG };
