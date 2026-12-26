#!/usr/bin/env node
// Draws the pictures on the learning apps' front pages from the voxel library:
//   PLAYWRIGHT=<path to playwright> node tools/front-pics/draw.mjs [app …] [--only id,id]
// tools/front-pics/scenes/<app>.mjs gives { id: "line" }: things side by side, a word each. A word is
//   cat            a prop, animal, dish or person of the library (library.mjs)
//   3*chick        three of them
//   "sh"  "cat"/red   letter tiles (one a letter); 'cat'/red one long tile
//   +  -  =  →       a sign (also :word for a big plain word)
//   pie(4,3,red)     anything in shapes.mjs, called with these values; block(blue,3) tower, row(blue,3) lying down
// and after it: @1.4 size, ~30 turned (degrees), %200 repainted (hue 0 to 360), ^ put on top of the thing before.
// A scene can also be a function (lib) => ({ items, cam, look, … }) for one placed by hand, such as each app's hero.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { piece } from "./library.mjs";
import * as Sh from "./shapes.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, "../..");
const val = (s) => s === "" ? undefined : /^-?[\d.]+$/.test(s) ? Number(s) : s;
const FN = {
  block: (t, n) => Sh.block(t, n), row: (t, n) => Sh.lay(Sh.block(t, n)), pie: Sh.pie, parts: Sh.parts, cubes: Sh.cubes, clock: Sh.clock, ruler: Sh.ruler, bars: Sh.bars, coin: Sh.coin, bill: Sh.bill,
  shape: (k, t) => Sh.slab(k, t), grid: (r, c, t = "blue", k = 0, t2 = "gold") => Sh.grid(r, c, (_, x) => (k && x >= k ? t2 : t)), page: (n, hot, t) => Sh.page(n, { hot: hot == null ? [] : [hot], t }), // his basket, empty, with its weave in one color
  "color-basket": (t) => piece("basket").map(([x, y, z, c]) => [x, y, z, c === "#8a5a2e" ? Sh.T[t][0] : c === "#a8763e" ? Sh.T[t][1] : Sh.T[t][2]]),
  pencil: Sh.pencil, "long-pencil": Sh.longPencil, "long-snake": Sh.longSnake, bubble: Sh.bubble,
  // drawings on a card
  angle: (deg, t = "blue") => { const a = deg / 57.2958, x = deg > 90 ? 0 : -0.6; return Sh.card([[x, -0.45, 0.7, -0.45, "#183153"], [x, -0.45, x + Math.cos(a) * 1.1, -0.45 + Math.sin(a) * 1.1, "#183153"], [x, -0.45, x, -0.45, "#e0453c", 0.11]], { t }); },
  lines: (k, t = "blue") => Sh.card({ cross: [[-0.7, -0.6, 0.7, 0.6, "#e0453c"], [-0.7, 0.6, 0.7, -0.6, "#1d7fe0"]], parallel: [[-0.7, 0.3, 0.7, 0.3, "#e0453c"], [-0.7, -0.3, 0.7, -0.3, "#1d7fe0"]], ray: [[-0.6, -0.4, 0.6, 0.4, "#1d7fe0"], [-0.6, -0.4, -0.6, -0.4, "#e0453c", 0.13], [0.6, 0.4, 0.25, 0.42, "#1d7fe0"], [0.6, 0.4, 0.48, 0.08, "#1d7fe0"]] }[k], { t }),
  plane: (...pts) => Sh.card([[-0.8, -0.86, -0.8, 0.86, "#183153", 0.04], [-0.86, -0.8, 0.86, -0.8, "#183153", 0.04], ...pts.map((p, i) => [p, pts[i + 1]]).filter((_, i) => i % 2 === 0).map(([x, y]) => [-0.8 + x * 0.32, -0.8 + y * 0.32, -0.8 + x * 0.32, -0.8 + y * 0.32, "#e0453c", 0.11])], { squares: 10, N: 50 }),
  plot: (...ns) => Sh.card([[-0.8, -0.6, 0.8, -0.6, "#183153", 0.04], ...ns.flatMap((n, i) => Array.from({ length: n }, (_, k) => { const x = -0.7 + i * 1.4 / (ns.length - 1), y = -0.4 + k * 0.28; return [[x - 0.08, y - 0.08, x + 0.08, y + 0.08, "#e0453c", 0.04], [x - 0.08, y + 0.08, x + 0.08, y - 0.08, "#e0453c", 0.04]]; }).flat())]),
  numberline: (n, k) => Sh.card([[-0.8, 0, 0.8, 0, "#183153"], ...Array.from({ length: n + 1 }, (_, i) => [-0.75 + i * 1.5 / n, -0.18, -0.75 + i * 1.5 / n, 0.18, "#183153", 0.035]), [-0.75 + k * 1.5 / n, 0, -0.75 + k * 1.5 / n, 0, "#e0453c", 0.14]]),
  spinner: (a, b) => Sh.slab("circle", "gray", { N: 40, fill: (x, y, rim) => rim ? null : Math.abs(x * 0.5 - y * 0.8) < 0.09 && x > 0 && x < 0.7 ? "#183153" : Math.hypot(x, y) < 0.13 ? "#183153" : ((Math.atan2(x, y) / 6.28318 + 1) % 1) * (a + b) < a ? Sh.T.red[0] : Sh.T.blue[0] }),
  mirror: (k = "heart", t = "red") => Sh.slab(k, t, { N: 34, fill: (x) => Math.abs(x) < 0.05 ? "#183153" : x > 0 ? Sh.T[t][1] : Sh.T[t][0] }),
  wheel: () => Sh.slab("circle", "gray", { N: 40, fill: (x, y) => { const r = Math.hypot(x, y), a = Math.atan2(x, y) * 4 / 3.14159; return r > 0.8 || r < 0.14 ? "#3a4654" : Math.abs(a - Math.round(a)) * r < 0.09 ? "#8a97a5" : "#dff1ff"; } }),
  calendar: (d = 12) => Sh.card([[-0.9, 0.7, 0.9, 0.7, "#e0453c", 0.2]], { t: "red", squares: 7, N: 50, fill: (x, y) => { const c = Math.floor((x + 1) * 3.5), r = Math.floor((1 - y) * 3.5) - 2; return r * 7 + c === d ? "#ffc93c" : null; } }),
  area: (a, b, h = 4) => Sh.grid(h, a + b, (_, c) => (c < a ? "blue" : "gold"), 4),
};
function word(w) {
  const m = w.match(/^(?:(\d+)\*)?(\^)?("[^"]+"|'[^']+'|:[^@~%/\s]+|[\w-]+\([^)]*\)|[\w-]+|[^\w\s@~%])(?:\/(\w+))?((?:[@~%]-?[\d.]+)*)$/u);
  if (!m) throw new Error(`front-pics: can't read "${w}"`);
  const [, n = 1, up, what, color, mods] = m, get = (c) => { const k = mods.match(new RegExp(`\\${c}(-?[\\d.]+)`)); return k && Number(k[1]); };
  let cells, h = 1, kind = "thing", real = null; // real = one size for every cube, so 3 blocks are three times as tall as 1
  if (/^["']/.test(what)) { cells = Sh.tiles(what.slice(1, -1), color ?? "blue", { join: what[0] === "'" }); h = 0.8; kind = "flat"; }
  else if (what[0] === ":" || (what.length === 1 && !/\w/.test(what))) { cells = Sh.sign(what.length > 1 ? what.slice(1) : what, color ?? "orange"); h = what[0] === ":" ? 0.9 : 0.5; kind = "sign"; }
  else if (what.includes("(")) { const [, f, args] = what.match(/^([\w-]+)\((.*)\)$/); if (!FN[f]) throw new Error(`front-pics: no shape "${f}"`); cells = FN[f](...args.split(",").map(val)); kind = /block|cubes|row|pencil|bars/.test(f) ? "solid" : "flat"; h = null; real = { block: 0.04, row: 0.04, grid: 0.04, area: 0.05, cubes: 1 / 60 }[f]; }
  else cells = piece(what);
  const box = [0, 1, 2].map((i) => { const v = cells.map((c) => c[i]); return Math.max(...v) - Math.min(...v) + 1; });
  // Things come out about as big as each other: the longer of height and width (a little less) is 1, before @size.
  const v = (real ? real : kind === "sign" ? h / 21 : h && kind !== "thing" ? h / box[1] : 1 / Math.max(box[1], box[0] * 0.8, box[2] * 0.62)) * (get("@") ?? 1);
  const turn = get("~") ?? (kind === "thing" ? -24 : kind === "solid" ? -20 : -8), a = Math.abs(turn) / 57.2958;
  return Array.from({ length: Number(n) }, () => ({ cells, v, up: Boolean(up), eyes: /^((boy|girl)(2|-think|-walk|-kneel)?|woman|man|angel(-pray)?)$/.test(what) ? "#2a1a10" : null, hue: get("%") == null ? null : get("%") / 360, ry: turn / 57.2958, lift: kind === "sign" ? Math.min(...cells.map((c) => c[1])) * v : 0, high: box[1] * v, wide: (box[0] * Math.abs(Math.cos(a)) + box[2] * Math.abs(Math.sin(a))) * v }));
}
/** "a b c" → things standing side by side, a little in front of and behind each other. */
export function scene(line) {
  const things = line.match(/(?:"[^"]*"|'[^']*'|\([^)]*\)|[^\s"'(])+/gu).flatMap(word), items = [];
  let x = 0;
  things.forEach((t, i) => {
    const last = items.at(-1);
    if (t.up && last) { items.push({ ...t, at: [last.at[0], last.at[1] + last.high, last.at[2]] }); return; }
    items.push({ ...t, at: [x + t.wide / 2, t.lift, things.length > 2 && t.v ? (i % 2 ? 0.16 : -0.1) : 0] });
    x += t.wide + (i < things.length - 1 ? Math.min(0.13, 0.05 + Math.min(t.wide, things[i + 1].wide) * 0.4) : 0);
  });
  items.forEach((t) => { t.at[0] -= x / 2; });
  const high = Math.max(...items.map((t) => t.at[1] + t.high));
  return { items: items.map(({ cells, v, hue, ry, at, eyes }) => ({ cells, v, hue, ry, at, eyes })), cam: [0, high * 0.5 + 1.15, 5.4], look: [0, high * 0.45, 0] };
}

export { word };

const main = async () => {
  const args = process.argv.slice(2), only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
  const apps = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--only");
  const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
  const b = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal"] });
  for (const app of apps.length ? apps : fs.readdirSync(path.join(HERE, "scenes")).map((f) => f.replace(".mjs", ""))) {
    const { default: list } = await import(`./scenes/${app}.mjs`), out = path.join(ROOT, `apps/${app}/public/pics`);
    fs.mkdirSync(out, { recursive: true });
    const p = await b.newPage(); p.on("pageerror", (e) => console.error("draw.html:", e.message));
    await p.goto(`file://${path.join(HERE, "draw.html")}`);
    let bytes = 0, n = 0; const bad = [];
    for (const [id, s] of Object.entries(list)) {
      if (only && !only.includes(id)) continue;
      try {
        const sc = typeof s === "function" ? s({ piece, word, ...Sh }) : scene(s), [w, h] = [sc.w ?? 480, sc.h ?? 320];
        const u = await p.evaluate(([x, w, h]) => window.draw(x, w, h), [sc, w, h]), buf = Buffer.from(u.split(",")[1], "base64");
        fs.writeFileSync(path.join(out, `${id}.webp`), buf); bytes += buf.length; n++;
      } catch (e) { bad.push(`${id}: ${e.message}`); }
    }
    await p.close();
    console.log(`${app}: ${n} pictures, ${Math.round(bytes / 1024)} KB${bad.length ? `\n  not drawn: ${bad.join("\n  ")}` : ""}`);
  }
  await b.close();
};
if (process.argv[1]?.endsWith("draw.mjs")) await main();
