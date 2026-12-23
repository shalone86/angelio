// What an usher's outfit adds on top of the model: capes, epaulets, sashes, collars, a hat or a veil for women, a lantern...
// ONE list of boxes, made from the outfit and where the body is on a frame (`fit`). The game (nave.js) draws these on every frame
// of the usher, and the outfit pictures (tools/char-tiles.mjs) bake the very same boxes, so a picture can't drift from play.
// Pure: no THREE, no DOM (apps/usher/test/ushers.test.js checks the pictures against it).

/** His eye marker colors (looks.js recolors them): the head is found from the eyes, so a hat on top doesn't count. */
export const EYE_MARKERS = ["#0066ff", "#0b346e"];
/** Where things sit on one frame of his person (cells: [x, y, z, color] as meshFor centers them; his heads are 4 voxels tall):
 * the top of the head, the shoulder line S, the chest (front, width), the yoke just under the head, the back, the head. */
export function fitOf(cells) {
  if (!cells?.length) return null;
  const span = (list, k) => { const v = list.map((c) => c[k]); return [Math.min(...v) - 0.5, Math.max(...v) + 0.5]; };
  // the top of the head: two rows above his eye marker (a hat he wears, like the respected woman's Sunday hat, sits above
  // it and isn't head: counting it put the shoulders at her eyes, so a collar crossed her face; his photo, Dec 23)
  const eyes = cells.filter((c) => EYE_MARKERS.includes(String(c[3]).toLowerCase())).map((c) => c[1]);
  const highest = Math.max(...cells.map((c) => c[1])) + 0.5;
  const top = eyes.length ? Math.min(highest, Math.max(...eyes) + 2.5) : highest, S = top - 4;
  const pick = (f) => { const l = cells.filter(f); return l.length ? l : cells; };
  const chest = pick((c) => c[1] > S - 2 && c[1] < S - 1), yoke = pick((c) => c[1] > S - 1 && c[1] < S);
  const body = pick((c) => c[1] < S), head = pick((c) => c[1] > S && c[1] < top);
  const [x0, x1] = span(chest, 0), [z0, z1] = span(chest, 2), [yx0, yx1] = span(yoke, 0), [yzb, yzf] = span(yoke, 2);
  const [hx0, hx1] = span(head, 0), [hzb, hzf] = span(head, 2), crown = pick((c) => c[1] > top - 2.5 && c[1] < top);
  const [cx0, cx1] = span(crown, 0), [czb, czf] = span(crown, 2);
  return { cxc: (cx0 + cx1) / 2, chw: (cx1 - cx0) / 2, czc: (czb + czf) / 2, cd: czf - czb, top, S, xc: (x0 + x1) / 2, hw: (x1 - x0) / 2, zf: z1, zc: (z0 + z1) / 2, back: span(body, 2)[0],
    yxc: (yx0 + yx1) / 2, yhw: (yx1 - yx0) / 2, yzf, yzb, hxc: (hx0 + hx1) / 2, hhw: (hx1 - hx0) / 2, hzf, hzb };
}
/** The stand-in's body (a 3×5×2 block with a 2.4 head), until his model is made. */
export const STANDIN_FIT = { cxc: 0, chw: 1.2, czc: 0, cd: 2.2, top: 7.4, S: 5, xc: 0, hw: 1.5, zf: 1, zc: 0, back: -1, yxc: 0, yhw: 1.5, yzf: 1, yzb: -1, hxc: 0, hhw: 1.2, hzf: 1.1, hzb: -1.1 };

/**
 * The boxes an outfit adds on ONE frame: `{ w, h, d, x, y, z, color, basic?, halo? }` (a box of that size standing on y, centered on x and z, in
 * the model's own units; `basic`: unlit, glows; `held`: in his hand; `halo`: the lantern's glow, drawn only in play).
 * `outfit`: the outfit (outfits.js); `a`: where this frame's shoulders, chest, back and head are (fitOf). `woman`: she may wear a Sunday hat or a chapel veil (men never).
 * `ownPin`: the model has its own brass pin (the ushers' jackets do), so the outfits add no second plain badge.
 */
export function outfitPieces(outfit, a = STANDIN_FIT, { woman = false, ownPin = false } = {}) {
  const out = [];
  const fit = outfit, id = fit.id, S = a.S, top = a.top, yw = a.yhw * 2, yd = a.yzf - a.yzb, yz = (a.yzf + a.yzb) / 2;
  const chestX = a.xc + a.hw * 0.42, front = a.zf + 0.12, back = a.back - 0.2, bw = Math.max(2.4, a.hw * 2 + 0.2);
  const block = (w, h, d, x, y, z, color, basic = false, held = false) => { out.push({ w, h, d, x, y, z, color, ...(basic ? { basic: true } : {}), ...(held ? { held: true } : {}) }); }; // held: in his hand, hangs from there, not from the shoulders
  const badge = (hex, s = 0.55, always = false) => { if (!ownPin || always) block(s, s, 0.3, chestX, S - 1.5, front, hex); }; // (his jacket's own brass pin does it; a rosette is its own thing)
  const epaulets = (hex) => { for (const sx of [-1, 1]) block(0.75, 0.4, yd + 0.3, a.yxc + sx * (a.yhw + 0.3), S - 0.75, yz, hex); };
  const band = (hex, h, y, grow = 0.5) => block(yw + grow, h, yd + grow, a.yxc, y, yz, hex); // wraps the top of the body, under the head
  const cape = (hex, w = bw, z = back) => block(w, S - 0.9, 0.35, a.xc, 0.7, z, hex);
  const backCross = (hex, z) => { block(0.6, Math.max(1.2, S - 1.9), 0.3, a.xc, 0.9, z, hex); block(1.7, 0.5, 0.3, a.xc, S - 1.75, z, hex); };
  if (id === "classic") {
    if (!ownPin) badge(fit.trim); // brass lapel badge
  } else if (id === "navy") {
    epaulets(fit.trim); badge(fit.trim, 0.6); // gold epaulets
    block(0.45, 1.6, 1.3, a.xc - a.hw - 0.35, 0.9, a.zc, fit.vest, false, true); // parish welcome folder, at his side
    block(0.5, 0.3, 1.35, a.xc - a.hw - 0.35, 2.5, a.zc, fit.trim, false, true);
  } else if (id === "crimson") {
    block(0.9, S - 1.4, 0.3, chestX, 0.9, front, fit.accent); // ceremonial front stole
    block(0.75, 0.4, yd + 0.3, a.yxc + a.yhw + 0.3, S - 0.75, yz, fit.trim); // gold shoulder trim
    block(0.9, S - 1.4, 0.3, chestX, 0.9, a.back - 0.15, fit.accent); // back ribbon
    badge(fit.trim, 0.65, true); // gold rosette
  } else if (id === "emerald") {
    band(fit.accent, 0.55, S - 0.6); // emerald collar mantle
    band(fit.trim, 0.22, S - 0.85, 0.7); // gold piping
    badge(fit.trim, 0.6);
  } else if (id === "swift") {
    band(fit.vest, 0.4, S - 0.45); // crisp white collar trim
    epaulets(fit.trim); // silver shoulder stripes
    block(0.85, S - 1.6, 0.3, a.xc, 0.8, a.back - 0.15, fit.vest); // white runner stripe on the back
    block(0.4, S - 1.6, 0.32, a.xc, 0.8, a.back - 0.3, fit.trim);
  } else if (id === "knights") {
    cape(fit.coat); // outer dark cape
    block(bw - 0.6, S - 1.3, 0.3, a.xc, 0.9, back - 0.25, fit.accent); // crimson back panel
    block(bw + 0.1, 0.3, 0.45, a.xc, 0.6, back, fit.trim); // gold cape hem
    band(fit.trim, 0.35, S - 0.5, 0.6); // gold collar-of-office chain
    for (const sx of [-1, 1]) block(0.6, 0.5, 0.3, a.xc + sx * a.hw * 0.6, S - 0.9, front, fit.trim); // gold clasps
  } else if (id === "byzantine") {
    band(fit.vest, 0.9, S - 0.95, 0.5); // burgundy shoulder mantle
    band(fit.trim, 0.28, S - 1.1, 0.7); // gold brocade hem
    backCross(fit.trim, a.back - 0.15); // woven gold cross on back
  } else if (id === "christmas") {
    band(fit.vest, 1.5, S - 1.55, 0.5); // crimson velvet capelet
    band(fit.trim, 0.38, S - 0.45, 0.75); // white fur collar
    band(fit.trim, 0.32, S - 1.75, 0.75); // white fur hem
    block(0.7, 0.5, 0.3, chestX, S - 2.3, a.zf + 0.4, "#2e8540"); // holly sprig
    block(0.32, 0.32, 0.32, chestX, S - 2.0, a.zf + 0.5, "#e02424");
  } else if (id === "pascha") {
    cape(fit.coat); // white Paschal cape
    band(fit.vest, 0.45, S - 0.55, 0.6); // gold yoke
    backCross(fit.trim, back - 0.25); // crimson cross on back
    epaulets(fit.vest);
  } else if (id === "vigil") {
    cape(fit.coat); // indigo night cloak
    band(fit.vest, 0.38, S - 0.45, 0.6); // silver collar trim
    const lx = a.xc + a.hw + 0.55, lz = a.zc + 0.4; // a lantern in his hand
    block(0.85, 0.3, 0.85, lx, 2.1, lz, "#2a2e3b", false, true);
    block(0.72, 0.9, 0.72, lx, 1.2, lz, "#ffd27a", true, true);
    block(0.85, 0.25, 0.85, lx, 0.95, lz, "#2a2e3b", false, true);
    out.push({ halo: true, x: lx, y: 1.65, z: lz });
  }
  // Women & girls can wear Sunday hats or chapel veils in church (men & boys stay bare-headed), on the head of this frame
  if (woman) {
    const hw = a.hhw * 2;
    const cw = a.chw * 2; // a hat sits on the crown of the head (her hair can be wider lower down)
    const brimHat = (hatHex, bandHex, pinHex) => {
      block(cw + 1.4, 0.28, a.cd + 1.4, a.cxc, top - 0.1, a.czc, hatHex);
      block(cw, 0.75, a.cd, a.cxc, top + 0.15, a.czc, hatHex);
      block(cw + 0.15, 0.26, a.cd + 0.15, a.cxc, top + 0.2, a.czc, bandHex);
      if (pinHex) block(0.6, 0.55, 0.6, a.cxc + cw * 0.4, top + 0.3, a.czc - a.cd * 0.2, pinHex);
    };
    const chapelVeil = (veilHex, trimHex) => {
      block(cw + 0.3, 0.3, a.cd + 0.2, a.cxc, top - 0.1, a.czc, veilHex);
      block(hw + 0.2, 2.6, 0.3, a.hxc, top - 2.6, a.hzb - 0.15, veilHex);
      block(hw + 0.35, 0.24, 0.34, a.hxc, top - 2.7, a.hzb - 0.16, trimHex);
    };
    if (id === "classic") chapelVeil("#f7f3ea", fit.trim);
    else if (id === "byzantine") chapelVeil(fit.vest, fit.trim);
    else if (id === "vigil") chapelVeil(fit.coat, fit.vest);
    else if (id === "christmas") brimHat(fit.vest, fit.trim, "#2e8540");
    else if (id === "pascha") brimHat(fit.coat, fit.vest, fit.trim);
    else if (id === "knights") brimHat(fit.coat, fit.trim, fit.accent);
    else if (id === "swift") brimHat(fit.coat, fit.trim, fit.vest);
    else brimHat(fit.coat, fit.trim, fit.accent);
  }
  return out;
}
