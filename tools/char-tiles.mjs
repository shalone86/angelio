// The pictures of the characters you pick on a game's home screen (Mass Porter's porters, Candle Rack's helpers, Convent Kitchen's chefs, Saints Match's helpers, Procession's crew, Bell Tower's ringers).
// Each game keeps its own copy in apps/<app>/public/img/chars/<id>.svg (the games are deployed apart, and trip mode saves them).
// Where the hub already has a baked sticker of that character (hub/public/stickers/vox/), the copy IS that file;
// the others are baked here from his .vox with the same renderer (tools/vox-stickers.mjs renderVoxSvg) and the `look`
// in the game's data (porters.js / helpers.js), so the tile, the preview and the game show the same person.
// Run: node tools/char-tiles.mjs        (rewrites the copies; `npm test` fails if one drifts: apps/*/test/char-tiles.test.js)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderVoxSvg } from "./vox-stickers.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const STICKERS = path.join(ROOT, "hub/public/stickers/vox");
/** His models: his own files, then the variations made from them. */
const voxFile = (name) => [path.join(ROOT, "art/vox", `${name}.vox`), path.join(ROOT, "hub/public/studio/variations", `${name}.vox`)].find((f) => fs.existsSync(f));

/** The pictures a game needs: `sticker` = the hub's baked file (copied as it is); `vox` = baked here from that model. */
export async function charTiles() {
  const { PORTERS } = await import("../apps/porter/public/js/porters.js");
  const { HELPERS } = await import("../apps/candles/public/js/helpers.js");
  // Mass Porter: the hub has only two of the ten (the others, `porter-bell`, are the visitors, not these people)
  const porterVox = { porter: "porter-brother-idle", "sister-porter": "nun-idle", andre: "porter-andre-idle", old: "porter-old-idle", dog: "porter-dog-idle", sister: "porter-sister-idle", bell: "porter-bell-idle", respected: "porter-respected-idle" };
  const porterSticker = { novice: "porter-novice", cat: "porter-cat" };
  const out = [];
  for (const p of PORTERS) {
    const robe = p.robe; // (the game dresses everyone in his robe's color: gate.js `robed`)
    out.push({ app: "porter", id: p.id, name: p.name, ...(porterSticker[p.id] ? { sticker: porterSticker[p.id] } : { vox: porterVox[p.id], look: { ...p.look, shirt: robe, dress: robe, belt: "#e8dcc0", shoes: "#2a1a10" } }) });
  }
  // Candle Rack: the hub has seven of the eight (the altar server is his starter: baked here)
  for (const h of HELPERS) out.push({ app: "candles", id: h.id, name: h.name, ...(h.starter ? { vox: "server-idle", look: h.look } : { sticker: `candle-helper-${h.id}` }) });
  // Convent Kitchen: the hub has a sticker for all thirteen chefs (kitchen-chef-<id>)
  const { CHEFS } = await import("../apps/kitchen/public/js/chefs.js");
  for (const c of CHEFS) out.push({ app: "kitchen", id: c.id, name: c.name, sticker: `kitchen-chef-${c.id}` });
  // Garden Givers: the hub has no sticker of its gardeners, so they are baked here from the model, in the fixed colors of gardeners.js
  const { GARDENERS, gardenerModel, gardenerColors } = await import("../apps/garden/public/js/gardeners.js");
  for (const g of GARDENERS) out.push({ app: "garden", id: g.id, name: g.name, vox: gardenerModel(g), look: gardenerColors(g) });
  // Saints Match: the six patron helpers are saints (their own model, the saint's look); the starter is the altar server
  const { HELPERS: MATCH_HELPERS, helperModel, helperLook } = await import("../apps/match/public/js/helpers.js");
  for (const h of MATCH_HELPERS) out.push({ app: "match", id: h.id, name: h.name, vox: helperModel(h), look: helperLook(h) });
  // Procession: the five advance crew (their own crew-<id> models, each helper's fixed look, in the classic banner's clothes)
  const { CREW: PROC_CREW } = await import("../apps/procession/public/js/crew.js");
  for (const c of PROC_CREW) out.push({ app: "procession", id: c.id, name: c.name, vox: `crew-${c.id}-idle`, look: { ...c.look, shirt: "#2e5fa8", dress: "#c8262f", belt: "#f4efe2" } });
  // Bell Tower: the ten ringers (each one's own model, in the look the game's portrait uses)
  const { RINGERS } = await import("../apps/belltower/public/js/ringers.js");
  for (const r of RINGERS) out.push({ app: "belltower", id: r.id, name: r.name, vox: `${r.slug}-idle`, look: r.look });
  // Mass Usher: the usher cards (each one's model, or the stand-in until it exists, in the fixed look and Parish Classic's coat), and the ten outfits on the man and the woman usher
  const { USHERS, usherLook, outfitMap } = await import("../apps/usher/public/js/ushers.js");
  const { OUTFITS } = await import("../apps/usher/public/js/outfits.js");
  const usherVox = (u) => [`${u.model[0]}-idle`, `${u.model[1]}-idle`, u.woman ? "woman-idle" : "server-idle"].find((n) => voxFile(n));
  for (const u of USHERS) out.push({ app: "usher", id: u.id, name: u.name, vox: usherVox(u), look: usherLook(u, OUTFITS[0]) });
  // the outfits' capes, epaulets, sashes, hats and veils are the very boxes the game draws on the usher (outfit-pieces.js), baked in beside the coat colors
  const { outfitPieces, fitOf } = await import("../apps/usher/public/js/outfit-pieces.js");
  const { readVox, toScene } = await import("../apps/usher/public/js/vox.js");
  const piecesFor = (who, o) => {
    const slug = usherVox(who), vox = readVox(fs.readFileSync(voxFile(slug)));
    const all = vox.frames.flatMap((_, f) => toScene(vox, f)), mid = (k) => (Math.min(...all.map((c) => c[k])) + Math.max(...all.map((c) => c[k]))) / 2, cx = mid(0), cz = mid(2); // (as the game centers its models: nave.js meshFor)
    const fit = fitOf(toScene(vox, 0).map(([x, y, z, c]) => [x - cx, y, z - cz, c]));
    return outfitPieces(o, fit, { woman: !!who.model[3], ownPin: who.pin && slug === `${who.model[0]}-idle` }).filter((p) => !p.halo).map((p) => ({ ...p, x: p.x + cx, z: p.z + cz }));
  };
  for (const o of OUTFITS) for (const who of [USHERS[0], USHERS[1]]) out.push({ app: "usher", id: `outfit-${o.id}${who.woman ? "-w" : ""}`, name: `${o.name}`, vox: usherVox(who), look: usherLook(who, o), map: outfitMap(who, o), boxes: piecesFor(who, o) });
  return out;
}

/** What the file should contain. */
export function tileSvg(t) {
  if (t.sticker) return fs.readFileSync(path.join(STICKERS, `${t.sticker}.svg`), "utf8");
  const f = voxFile(t.vox);
  if (!f) throw new Error(`no model ${t.vox}`);
  return renderVoxSvg(fs.readFileSync(f), { name: t.name, look: t.look, map: t.map, boxes: t.boxes });
}
export const tilePath = (t) => path.join(ROOT, "apps", t.app, "public/img/chars", `${t.id}.svg`);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let n = 0;
  for (const t of await charTiles()) {
    const file = tilePath(t), svg = tileSvg(t);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== svg) { fs.writeFileSync(file, svg); n++; }
  }
  console.log(n ? `char-tiles: wrote ${n} pictures. Add new ones to each sw.js ASSETS and bump its VERSION.` : "char-tiles: every picture is up to date.");
}
