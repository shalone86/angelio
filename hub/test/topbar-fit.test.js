// Phones: every quiz's top bar (✕, progress dots, 📖, 💬, 💡, 🔊…) fits on one line, with the 📖 "How it works"
// button showing, standing up and lying down. Measured from the apps' own stylesheets (plus the kit's 📖 styles)
// with a small CSS cascade, since there's no browser here: the buttons never run off the edge, and each progress
// dot keeps at least MIN_DOT px. FIT_PRINT=1 prints the numbers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { styler, px, sidePadding } from "./css-cascade.js";

const root = new URL("../../", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const AGAIN_CSS = read("kit/lesson.js").match(/const AGAIN_CSS = `([\s\S]*?)`;/)[1];
const MIN_DOT = 6;

const PORTRAIT = [[320, 568], [360, 740], [375, 667], [390, 844], [412, 915], [430, 932]];
const LANDSCAPE = [[568, 320], [640, 360], [667, 375], [740, 360], [844, 390], [932, 430]];

// Each quiz's top bar, worst case (Measure's ✏️ showing). `icons` counts ✕ and 📖; the dots are the most a round has.
const BARS = [
  { app: "fractions", file: "js/app.js", dots: 8, icons: 5 },
  { app: "letters", file: "js/app.js", dots: 8, icons: 5 },
  { app: "read", file: "js/app.js", dots: 8, icons: 5 },
  { app: "spell", file: "js/app.js", dots: 8, icons: 5 },
  { app: "write", file: "js/app.js", dots: 6, icons: 5 },
  { app: "grammar", file: "js/app.js", dots: 5, icons: 5 },
  { app: "snap", file: "js/app.js", dots: 5, icons: 3 },
  { app: "measure", file: "js/app.js", dots: 6, icons: 6 },
  { app: "maps", file: "js/app.js", dots: 6, icons: 5 },
  { app: "regroup", file: "js/app.js", dots: 8, icons: 4 },
  { app: "regroup", file: "js/senseview.js", dots: 8, icons: 3 },
  { app: "regroup", file: "js/estview.js", dots: 6, icons: 3 },
];

const sheetsOf = (app) => [...read(`apps/${app}/public/index.html`).matchAll(/<link rel="stylesheet" href="(css\/[\w.-]+)">/g)]
  .map((m) => read(`apps/${app}/public/${m[1]}`));

/** The play-top block of a view's markup: from class="play-top" to the </div> that closes it. */
function playTopOf(src) {
  const start = src.indexOf('class="play-top"');
  if (start === -1) return null;
  let end = start;
  for (let k = 0; k < 2; k++) end = src.indexOf("</div>", end + 1);
  return src.slice(start, end);
}

/** Measure one top bar at w × h: the room inside it, the room the buttons and gaps take, and each dot's width. */
function measure(app, { dots, icons, again = true }, w, h) {
  const get = styler([...sheetsOf(app), ...(again ? [AGAIN_CSS] : [])]);
  const html = { tag: "html", classes: [] }, body = { tag: "body", classes: ["in-game"] }, main = { tag: "main", id: "app", classes: [] };
  const play = { tag: "section", classes: ["play"] };
  const top = { tag: "div", classes: again ? ["play-top", "has-again"] : ["play-top"] };
  const chain = [html, body, main, play, top];
  const iconChain = [...chain, { tag: "button", classes: ["icon-btn"] }];
  const dotsChain = [...chain, { tag: "div", classes: ["dots"] }];
  const dotChain = [...dotsChain, { tag: "i", classes: [] }];
  const n = (v, what) => { const x = px(v); if (Number.isNaN(x)) throw new Error(`${app} ${w}x${h}: can't read ${what} "${v}"`); return x; };
  const gapOf = (c) => n(get(c, "column-gap", w, h) ?? (get(c, "gap", w, h) ?? "0").split(/\s+/).at(-1), "gap");

  let width;
  if (get(chain, "position", w, h) === "fixed") width = n(get(chain, "width", w, h), "play-top width");
  else {
    const mp = sidePadding(get, [html, body, main], w, h), pp = sidePadding(get, [html, body, main, play], w, h);
    const max = px(get([html, body, main], "max-width", w, h));
    width = Math.min(w, Number.isNaN(max) ? w : max) - mp.left - mp.right - pp.left - pp.right;
  }
  const tp = sidePadding(get, chain, w, h);
  const inner = width - tp.left - tp.right;
  const iw = n(get(iconChain, "width", w, h), "icon width");
  const gap = gapOf(chain);
  const dw = n(get(dotChain, "width", w, h), "dot width");
  const dg = gapOf(dotsChain);
  const squeeze = get(dotsChain, "min-width", w, h) === "0";
  const forDots = inner - icons * iw - icons * gap - (dots - 1) * dg; // what's left for the dots themselves
  const perDot = Math.min(dw, forDots / dots);
  const overflow = squeeze ? Math.max(0, -forDots) : Math.max(0, dots * dw - forDots);
  return { inner, iw, gap, dw, dg, perDot: squeeze ? perDot : dw, overflow, wraps: get(chain, "flex-wrap", w, h) === "wrap" };
}

const where = (b) => `${b.app}/${b.file}`;

// Doubles' top bar is pills with words (← Back, 🎬 Watch), so their widths are estimated from the text: Nunito
// ExtraBold's letters run about .56em, capitals .65em (W .95em), a space .26em, an arrow 1em and an emoji 1.3em.
const textEm = (t) => [...t].reduce((n, c) => n + (/\p{Extended_Pictographic}/u.test(c) ? 1.3 : c === " " ? 0.26 : c === "W" ? 0.95
  : /[A-Z]/.test(c) ? 0.65 : /[a-z]/.test(c) ? 0.56 : 1), 0);
const DOUBLES = { pills: ["← Back", "🎬 Watch", "📖", "🔊"], dots: 5 };

function measureDoubles({ again = true }, w, h) {
  const get = styler([...sheetsOf("doubles"), ...(again ? [AGAIN_CSS] : [])]);
  const chain = [{ tag: "html", classes: [] }, { tag: "body", classes: ["in-game"] }, { tag: "main", id: "app", classes: [] },
    { tag: "div", classes: again ? ["play-top", "has-again"] : ["play-top"] }];
  const pill = [...chain, { tag: "button", classes: ["btn", "small", "pill"] }];
  const dotsChain = [...chain, { tag: "div", classes: ["dots"] }], dotChain = [...dotsChain, { tag: "i", classes: [] }];
  const gapOf = (c) => px(get(c, "column-gap", w, h) ?? (get(c, "gap", w, h) ?? "0").split(/\s+/).at(-1));
  const width = get(chain, "position", w, h) === "fixed" ? px(get(chain, "width", w, h))
    : Math.min(w, px(get(chain.slice(0, 3), "max-width", w, h))) - Object.values(sidePadding(get, chain.slice(0, 3), w, h)).reduce((a, b) => a + b, 0);
  const tp = sidePadding(get, chain, w, h);
  const inner = width - tp.left - tp.right;
  const font = px(get(pill, "font-size", w, h), 17);
  const pp = sidePadding(get, pill, w, h);
  const pills = (again ? DOUBLES.pills : DOUBLES.pills.filter((p) => p !== "📖")).reduce((n, t) => n + textEm(t) * font + pp.left + pp.right + 4, 0);
  const items = (again ? 4 : 3) + 1, gap = gapOf(chain), dw = px(get(dotChain, "width", w, h)), dg = gapOf(dotsChain);
  const forDots = inner - pills - (items - 1) * gap - (DOUBLES.dots - 1) * dg;
  const squeeze = get(dotsChain, "min-width", w, h) === "0";
  return { inner, perDot: squeeze ? Math.min(dw, forDots / DOUBLES.dots) : dw,
    overflow: squeeze ? Math.max(0, -forDots) : Math.max(0, DOUBLES.dots * dw - forDots) };
}

test("every quiz with an intro has 📖 in its top bar, hidden until the questions start", () => {
  for (const b of BARS) {
    const block = playTopOf(read(`apps/${b.app}/public/${b.file}`));
    assert.ok(block, `${where(b)} has a play-top`);
    assert.match(block, /AGAIN_BUTTON/, `${where(b)}: 📖 in the top bar`);
    const view = read(`apps/${b.app}/public/${b.file}`);
    assert.match(view, /wireAgain\(/, `${where(b)}: 📖 opens the intro (wireAgain)`);
    assert.match(view, /again\.on\(\)/, `${where(b)}: 📖 shows once the questions start`);
    const count = (block.match(/class="icon-btn/g) ?? []).length + 1;
    assert.equal(count, b.icons, `${where(b)}: ${b.icons} top-bar buttons (update BARS if the bar changed)`);
  }
});

test("the top bars fit on phones with 📖 showing, standing up and lying down", () => {
  const rows = [];
  for (const b of BARS) {
    for (const [w, h] of [...PORTRAIT, ...LANDSCAPE]) {
      const after = measure(b.app, b, w, h), before = measure(b.app, { ...b, icons: b.icons - 1, again: false }, w, h);
      rows.push(`${where(b).padEnd(24)} ${`${w}x${h}`.padEnd(8)} room ${after.inner.toFixed(0).padStart(3)}  btn ${after.iw}  dot ${before.perDot.toFixed(1)} → ${after.perDot.toFixed(1)}${before.overflow ? `  was over ${before.overflow.toFixed(0)}` : ""}${after.overflow ? `  OVER ${after.overflow.toFixed(0)}` : ""}`);
      if (process.env.FIT_PRINT) continue;
      assert.equal(after.wraps, false, `${where(b)} ${w}x${h}: one line`);
      assert.equal(after.overflow, 0, `${where(b)} ${w}x${h}: the buttons run ${after.overflow}px off the edge`);
      assert.ok(after.perDot >= Math.min(MIN_DOT, before.perDot), `${where(b)} ${w}x${h}: dots ${after.perDot.toFixed(1)}px (were ${before.perDot.toFixed(1)}px)`);
    }
  }
  if (process.env.FIT_PRINT) console.log(rows.join("\n"));
});

test("Doubles' top bar (pills with words) fits too, with 📖 showing", () => {
  const src = read("apps/doubles/public/js/game.js");
  assert.match(src, /data-intro-again/, "Doubles has 📖");
  for (const label of ["← Back", "🎬 Watch", "📖", "🔊"]) assert.ok(src.includes(label), `Doubles' top bar has ${label} (update DOUBLES)`);
  for (const [w, h] of [...PORTRAIT, ...LANDSCAPE]) {
    const after = measureDoubles({}, w, h), before = measureDoubles({ again: false }, w, h);
    if (process.env.FIT_PRINT) console.log(`doubles ${w}x${h} room ${after.inner.toFixed(0)} dot ${before.perDot.toFixed(1)}${before.overflow ? ` (over ${before.overflow.toFixed(0)})` : ""} → ${after.perDot.toFixed(1)}${after.overflow ? ` OVER ${after.overflow.toFixed(0)}` : ""}`);
    if (process.env.FIT_PRINT) continue;
    assert.equal(after.overflow, 0, `Doubles ${w}x${h}: the buttons run ${after.overflow}px off the edge`);
    assert.ok(after.perDot >= MIN_DOT, `Doubles ${w}x${h}: dots ${after.perDot.toFixed(1)}px`);
  }
});
