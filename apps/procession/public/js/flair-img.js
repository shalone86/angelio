// The picture tile for each banner in the picker (flair.js gives every item `img`): two banners of the real style on a bit of road,
// with the little things that banner brings falling around them. A small SVG made right here (a data URL, nothing to download),
// so the picker shows what you will see in play. Pure: no DOM; the tests read the string (test/flair.test.js).
import { BANNER_DECOR } from "./decor-banners.js";
import { seeded } from "./decor-kit.js";

const star = (cx, cy, r, fill) => {
  const pts = [];
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.42 : r; pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`); }
  return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
};
function emblem(kind, cx, cy, fill) {
  if (kind === "star") return star(cx, cy, 7.5, fill);
  if (kind === "diamond") return `<polygon points="${cx},${cy - 8} ${cx + 6},${cy} ${cx},${cy + 8} ${cx - 6},${cy}" fill="${fill}"/>`;
  if (kind === "chevron") return `<polygon points="${cx - 8},${cy - 5} ${cx},${cy + 1} ${cx + 8},${cy - 5} ${cx + 8},${cy - 1} ${cx},${cy + 5} ${cx - 8},${cy - 1}" fill="${fill}"/>`;
  if (kind === "cross3") return `<rect x="${cx - 1.5}" y="${cy - 9}" width="3" height="18" fill="${fill}"/><rect x="${cx - 5}" y="${cy - 5}" width="10" height="2.6" fill="${fill}"/><rect x="${cx - 7}" y="${cy - 0.5}" width="14" height="2.6" fill="${fill}"/>`;
  return `<rect x="${cx - 1.8}" y="${cy - 9}" width="3.6" height="18" fill="${fill}"/><rect x="${cx - 6}" y="${cy - 4}" width="12" height="3.6" fill="${fill}"/>`;
}
function panel(b, cx) {
  const top = 24, w = 24, h = 38, x0 = cx - w / 2;
  let cloth;
  if (b.style === "pennant") cloth = `<polygon points="${x0},${top} ${x0 + w},${top} ${x0 + w * 0.8},${top + h * 0.45} ${x0 + w * 0.6},${top + h * 0.45} ${cx},${top + h * 0.95} ${x0 + w * 0.4},${top + h * 0.45} ${x0 + w * 0.2},${top + h * 0.45}" fill="${b.cloth}"/>`;
  else if (b.style === "swallowtail") cloth = `<polygon points="${x0},${top} ${x0 + w},${top} ${x0 + w},${top + h} ${cx + 4},${top + h - 9} ${cx},${top + h} ${cx - 4},${top + h - 9} ${x0},${top + h}" fill="${b.cloth}"/>`;
  else cloth = `<rect x="${x0}" y="${top}" width="${w}" height="${h}" fill="${b.cloth}"/>` + [0, 1, 2].map((i) => `<rect x="${x0 + 1.5 + i * 8.3}" y="${top + h}" width="5.4" height="4.5" fill="${b.fringe}"/>`).join("") + (b.style === "labarum" ? `<rect x="${x0 + 3}" y="${top + 3}" width="${w - 6}" height="3" fill="${b.accent}"/><rect x="${x0 + 3}" y="${top + h - 7}" width="${w - 6}" height="3" fill="${b.accent}"/>` : "");
  const edge = b.style === "pennant" ? "" : `<rect x="${x0}" y="${top - 3}" width="${w}" height="3.4" fill="${b.trim}"/><rect x="${x0}" y="${top}" width="2.2" height="${h}" fill="${b.trim}"/><rect x="${x0 + w - 2.2}" y="${top}" width="2.2" height="${h}" fill="${b.trim}"/>`;
  return `<rect x="${cx - 1.4}" y="12" width="2.8" height="76" fill="${b.pole}"/>${cloth}${edge}<rect x="${cx - 13}" y="20.4" width="26" height="2.2" fill="${b.pole}"/>`
    + `<rect x="${cx - 2.2}" y="7" width="4.4" height="7" fill="${b.trim}"/><rect x="${cx - 4.6}" y="9" width="9.2" height="2.6" fill="${b.trim}"/>`
    + emblem(b.emblem, cx, top + h * (b.style === "pennant" ? 0.28 : 0.46), b.accent) + `<rect x="${cx - 13.8}" y="21.5" width="2.2" height="9" fill="${b.ribbon}"/><rect x="${cx + 11.6}" y="21.5" width="2.2" height="9" fill="${b.ribbon}"/>`;
}

/** The picker's picture for a banner (`fl` is a FLAIR item with its `scene`). A `data:image/svg+xml` URL. */
export function bannerImg(fl) {
  const b = fl.scene.banner, rnd = seeded(fl.id), fx = BANNER_DECOR[fl.id]?.fx;
  const dots = fx ? Array.from({ length: 16 }, (_, i) => { const c = fx.colors[i % fx.colors.length], s = fx.kind === "streak" ? [7, 1.4] : fx.kind === "confetti" ? [2.6, 1.4] : [2.8, 2.8]; return `<rect x="${(4 + rnd() * 84).toFixed(1)}" y="${(4 + rnd() * 78).toFixed(1)}" width="${s[0]}" height="${s[1]}" fill="${c}" opacity="0.9"/>`; }).join("") : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff0ff"/><stop offset="1" stop-color="#f6f1e4"/></linearGradient></defs>`
    + `<rect width="96" height="96" rx="14" fill="url(#g)"/><rect y="78" width="96" height="18" fill="#5a6372"/><rect x="44" y="82" width="8" height="2.4" fill="${fl.scene.laneColor}"/><rect x="0" y="78" width="96" height="1.6" fill="${fl.scene.laneTrim ?? "#d8cfb9"}"/>`
    + panel(b, 27) + panel(b, 69) + dots + `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
