// The Studio's Drawings page: a checklist of what each game needs, with his MagicaVoxel models (.vox, uploaded
// here) and the Lesson Studio's Pixel art editor (pixels.js, a copy) for pixel drawings. Everything is saved online
// (R2, through the Worker's /api/admin/studio/art routes); anyone can read it at /api/art and /api/art/vox?slug=…,
// so Claude sees each one as soon as it's saved.
import { CHECKLISTS } from "/js/art-content.js";
import { readVox } from "/js/vox.js";
import { readVoxMaterials, usedMaterials } from "./voxmat.js";
import { voxThumb, voxViewer } from "./voxview.js";
import { pewVox, dioramaBackdropVox, boxesToVox, writeVox, ANIMAL_VOX_SCALE } from "/js/voxwrite.js";
import { ANIMAL_VARIANTS } from "/games/diorama/animals.js"; // (the hub's own copy of Monastery Porter's and Voxel Diorama's animals)
import { GARDEN_CRITTERS } from "/js/critters.js";
import { buildScene, SCENES, SCENE_PEOPLE } from "/js/course-scenes.js";
import { buildJesse } from "/js/jesse-models.js";
import { buildFood } from "/js/food-voxels.js";
import { SIGN_BY_ID, buildSign } from "/js/sign-voxels.js";
import { itemVox } from "/games/diorama/items.js";
import { carryVox } from "/js/carry-props.js";
import { towerVox, propVox, TOWERS } from "/js/belfry.js";
import { gardenVox } from "/games/diorama/garden-props.js";
import { churchVox } from "/games/diorama/church-props.js";
import { kitchenVox } from "/games/diorama/kitchen-props.js";
import { matchVox } from "/games/diorama/match-props.js";
import { processionVox } from "/games/diorama/procession-props.js";
import { belltowerVox } from "/games/diorama/belltower-props.js";
import { usherVox } from "/games/diorama/usher-props.js";

// Pieces the games already draw themselves, ready to download as .vox (to try his people beside them in MagicaVoxel)
const GAME_PIECES = {
  pew: { make: pewVox, file: "game-pew.vox", label: "Download the game's pew (.vox)", note: "The game's own pew, until you upload yours." },
  backdrop: { make: dioramaBackdropVox, file: "diorama-backdrop-80x12x28.vox", label: "Download starter backdrop (80 × 12 × 28 .vox)", note: "Starter 80 × 12 × 28 guide (each 10 voxels = 1 diorama tile), until you upload yours." },
};
/** What an item can hand out: one piece (GAME_PIECES), or every variant of an animal (download: "animal:goat" / "critter:bug"). */
function gamePieces(it) {
  const [what, kind] = String(it.download ?? "").split(":");
  if (what === "course" && SCENES[kind]) { // a Watch & Sing course scene: the props the course page builds
    const who = (SCENE_PEOPLE[kind] ?? []).map((p) => `${p.want}${p.fallback.length ? ` (until then ${p.fallback.join(" or ")})` : ""}`);
    return [{ make: () => { const m = buildScene(kind); return writeVox(m.size, m.voxels); }, file: `course-${kind}.vox`, label: "Download my version of this scene (.vox)",
      note: `The course page builds this from props until you upload yours.${who.length ? ` Your characters in it: ${who.join(", ")}. They are added by the page, so they are not in this file.` : " No characters in this one."}` }];
  }
  if (what === "jesse" && kind) { // a Jesse Tree piece: the prop the home page builds until he uploads his
    const m = buildJesse(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Jesse Tree builds this ${m.size.join(" × ")} prop until you upload yours. No people in it.` }];
  }
  if (what === "food" && kind) {
    const m = buildFood(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `Convent Kitchen uses this ${m.size.join(" × ")} food voxel until you upload yours.` }];
  }
  if (what === "item" && kind) { // a prop to carry in the Voxel Diorama: the one the diorama makes until he uploads his
    const m = itemVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download the Voxel Diorama's version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop until you upload yours. No people in it.` }];
  }
  if (what === "carry" && kind) { // a prop someone carries in Monastery Porter: the one the game makes until he uploads his
    const m = carryVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download the game's version (.vox)",
      note: `Monastery Porter makes this ${m.size.join(" × ")} prop until you upload yours. No people in it.` }];
  }
  if (what === "belltower" && kind) { // Bell Tower's towers and props: what the game builds until he uploads his
    const m = TOWERS[kind] ? towerVox(kind) : propVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: TOWERS[kind] ? `The game builds this tower to fit each screen; this one is ${m.size.join(" × ")}, as on a phone, with three bells' arches. No people or bells in it.`
        : `The game makes this ${m.size.join(" × ")} prop until you upload yours.` }];
  }
  if (what === "gardenprop" && kind) { // a Garden Givers prop or animal on its own: what the diorama makes until he uploads his
    const m = gardenVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop from the game's blocks until you upload yours. No people in it.` }];
  }
  if (what === "churchprop" && kind) { // a Candle Rack church prop (crib, Mary's statue, the grotto): what the diorama makes until he uploads his
    const m = churchVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop from the game's blocks until you upload yours. No people in it.` }];
  }
  if (what === "kitchenprop" && kind) { // a Convent Kitchen prop (hearth, dome oven, pot rack, gingerbread house, St. Joseph's table): what the diorama makes until he uploads his
    const m = kitchenVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop from the game's blocks until you upload yours. No people in it.` }];
  }
  if (what === "matchprop" && kind) { // a Saints Match table thing (lighthouse, sailboat, icon lamp...): what the diorama makes until he uploads his
    const m = matchVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop from blocks until you upload yours. No people in it.` }];
  }
  if (what === "procprop" && kind) { // a Procession! road thing (market stall, gate, canopy, float...): what the diorama makes until he uploads his
    const m = processionVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop from blocks until you upload yours. No people in it.` }];
  }
  if (what === "btprop" && kind) { // a Bell Tower tower thing (bunting, anchor, cactus, ivy wall, banners, bells on a beam): what the diorama makes until he uploads his
    const m = belltowerVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop from blocks until you upload yours. No people in it.` }];
  }
  if (what === "usprop" && kind) { // a Mass Usher church thing (candles, pew bows, banner poles, crosses, tetrapod, roses): what the diorama makes until he uploads his
    const m = usherVox(kind);
    if (m) return [{ make: () => writeVox(m.size, m.voxels), file: `${it.slug}.vox`, label: "Download my version (.vox)",
      note: `The Voxel Diorama makes this ${m.size.join(" × ")} prop from blocks until you upload yours. No people in it.` }];
  }
  if (what === "lesson3d" && kind) { // a 3D lesson's code-made prop (tools/lesson3d-props.mjs): the lesson uses his upload instead
    return [{ make: async () => { const r = await fetch(`/studio/lesson3d/${kind}.vox`); if (!r.ok) throw new Error("it isn't there"); return new Uint8Array(await r.arrayBuffer()); },
      file: `${it.slug}.vox`, label: "Download the lesson's version (.vox)",
      note: "The 3D lessons build this from code until you upload yours. No people in it." }];
  }
  if (what === "garden" && kind) { // a garden style (tools/garden-vox.mjs): its scenery and its hat on his monk, two files
    const get = (file) => async () => { const r = await fetch(`/studio/garden/${file}.vox`); if (!r.ok) throw new Error("it isn't there"); return new Uint8Array(await r.arrayBuffer()); };
    return [{ make: get(`garden-style-${kind}`), file: `garden-style-${kind}.vox`, label: "Download the scenery (.vox)",
      note: "Garden Givers builds this from plain blocks, a block is 4 voxels here. No people in it." },
      { make: get(`garden-hat-${kind}`), file: `garden-hat-${kind}.vox`, label: "Download the hat on my monk (.vox)",
        note: "Your monk (standing) with the style's hat or outfit added by the game, in the game's colors." }];
  }
  if (what === "variation" && kind) { // a variation of his own characters (tools/char-variation.py, docs/character-rules.md)
    return [{ make: async () => { const r = await fetch(`/studio/variations/${kind}.vox`); if (!r.ok) throw new Error("it isn't there"); return new Uint8Array(await r.arrayBuffer()); },
      file: `${it.slug}.vox`, label: "Download my variation (.vox)",
      note: "Made from your own characters by your rules. Change anything in MagicaVoxel, then upload it here: once uploaded, it's yours." }];
  }
  if (!kind) return GAME_PIECES[it.download] ? [GAME_PIECES[it.download]] : [];
  let list = what === "animal" ? ANIMAL_VARIANTS.filter((a) => a.kind === kind) : what === "critter" ? GARDEN_CRITTERS.filter((c) => c.species === kind) : [];
  const one = /^[a-z]+-([a-z])$/.exec(it.slug)?.[1]; // an item named for one look (goose-b) hands out only that look
  if (one && list.some((a) => String(a.variant ?? "").toLowerCase() === one)) list = list.filter((a) => String(a.variant ?? "").toLowerCase() === one);
  return list.map((a) => {
    const letter = (a.variant ?? a.option ?? "").toString(), scale = ANIMAL_VOX_SCALE[kind] ?? 2;
    return { make: () => boxesToVox(a.boxes, { scale }), file: `${kind}-${letter.toLowerCase()}.vox`, letter, name: a.name,
      label: `Download the game's ${a.name} (${kind} ${letter}) .vox`,
      note: `The game's ${kind}${list.length > 1 ? "s" : ""}, until you upload yours. Each game unit is ${scale} voxels here.` };
  });
}
function download(bytes, name) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
  const a = h("a", { href: url, download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const $ = (id) => document.getElementById(id);
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* fine */ } } };
let key = store.get("angelio:admin") || "";
let art = { drawings: {}, voxels: {}, favorites: [], done: {} };
let detail = null; // the item open in the detail view
let viewer = null; // its turning preview
let refViewer = null; // matching sign reference preview for Saints Match characters
const voxCache = new Map(); // slug → {saved, vox, materials, matInfo, thumb}
let tab = null; // the open editor
let listId = store.get("draw:list") || CHECKLISTS[0].id;
let previewMatl = true;
let previewDark = false;

// ── talking to the Worker ──
async function studio(path, body) {
  const r = await fetch(`/api/admin/studio${path}`, body === undefined ? { headers: { "x-admin-key": key } }
    : { method: "POST", headers: { "x-admin-key": key, "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) { askKey("That key didn't work."); throw new Error("Wrong key"); }
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  if (j.drawings || j.art) art = j.art ?? { drawings: j.drawings, voxels: j.voxels ?? {}, favorites: j.favorites, done: j.done };
  art.voxels ??= {};
  return j;
}
const sprites = () => Object.entries(art.drawings).map(([slug, d]) => ({ slug, favorite: art.favorites.includes(slug), at: Date.parse(d.saved) || 0, ...d }))
  .sort((a, b) => a.slug.localeCompare(b.slug));

// The reference picture's search and pass-through (worker/images.js) are Studio routes, so they send the key.
window.DrawReference.useWeb((address) => fetch(address.replace(/^\/api\//, "/api/admin/studio/"), { headers: { "x-admin-key": key } }));

// The editor asks for the Lesson Studio's addresses; these answer them from angelio.org.
const MAC_ONLY = "That only works in the Lesson Studio on your Mac.";
async function api(path) {
  if (path === "/api/sprites") { await studio("/art"); return sprites(); }
  if (path === "/api/puppet-bases") return { bases: [], versions: {}, cast: [] };
  throw new Error(MAC_ONLY);
}
async function post(path, data) {
  if (path === "/api/sprite") { const j = await studio("/art/save", data); return { slug: j.slug, sprites: sprites() }; }
  if (path === "/api/sprite/delete") { await studio("/art/delete", data); return { sprites: sprites() }; }
  if (path === "/api/sprite/favorite") { await studio("/art/favorite", data); return { sprites: sprites() }; }
  throw new Error(MAC_ONLY);
}

// ── voxel models ──
/** His model for a slug, read once per save. */
async function model(slug) {
  const v = art.voxels[slug];
  if (!v) return null;
  const c = voxCache.get(slug);
  if (c?.saved === v.saved) return c;
  const r = await fetch(`/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(v.saved)}`);
  if (!r.ok) return null;
  const bytes = await r.arrayBuffer();
  const vox = readVox(bytes);
  const materials = readVoxMaterials(bytes);
  const matInfo = usedMaterials(vox, materials);
  const got = { saved: v.saved, vox, materials, matInfo, thumb: voxThumb(vox, 128, materials) };
  voxCache.set(slug, got);
  return got;
}
async function uploadVox(slug, file) {
  const bytes = await file.arrayBuffer();
  try { readVox(bytes); } catch (e) { alert(e.message); return; } // say what's wrong before sending it
  const r = await fetch(`/api/admin/studio/art/vox?slug=${encodeURIComponent(slug)}`, { method: "POST", headers: { "x-admin-key": key, "content-type": "application/octet-stream" }, body: bytes });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) return askKey("That key didn't work.");
  if (!r.ok) return alert("Couldn't upload it: " + (j.error || r.status));
  art = j.art;
  voxCache.delete(slug);
}

// ── the key ──
function askKey(msg = "") { $("key").hidden = false; $("keyErr").textContent = msg; $("keyIn").focus(); }
$("keyGo").onclick = () => { key = $("keyIn").value.trim(); store.set("angelio:admin", key); $("key").hidden = true; load(); };
$("keyIn").onkeydown = (e) => { if (e.key === "Enter") $("keyGo").click(); };

// ── the editor ──
function openEditor(start) {
  stopViewer();
  $("list").hidden = true;
  tab = window.PixelTab.open($("editor"), api, post, window.DrawReference, { start });
  history.pushState({ editor: true }, "");
}
async function closeEditor(fromBack) {
  if (tab?.dirty() && !(await window.ask("Leave this drawing without saving?"))) { if (fromBack) history.pushState({ editor: true }, ""); return; }
  tab = null; $("editor").replaceChildren(); $("list").hidden = false;
  if (!fromBack && history.state?.editor) history.back();
  try { await studio("/art"); } catch { /* keep what we have */ }
  detail ? renderDetail() : render();
}
$("go-home").onclick = () => closeEditor(false);
function stopViewer() { viewer?.stop(); viewer = null; refViewer?.stop(); refViewer = null; }
addEventListener("popstate", () => { if (tab) closeEditor(true); });
// (the detail view's back is handled after renderDetail)
addEventListener("beforeunload", (e) => { if (tab?.dirty()) { e.preventDefault(); e.returnValue = ""; } });

// ── the checklist ──
const h = (tag, attrs = {}, kids = []) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs)) { if (v == null || v === false) continue; if (k === "text") e.textContent = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v); } e.append(...[].concat(kids).filter(Boolean)); return e; };
const CODES = "0123456789abcdefghijklmnopqrstuvwxyz";
function thumb(d) {
  const c = h("canvas", { class: "cl-thumb drawn", width: d.width, height: d.height, "aria-hidden": "true" });
  const g = c.getContext("2d");
  d.frames[d.frames.length > 1 ? 1 : 0].forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== ".") { g.fillStyle = d.palette[CODES.indexOf(ch)]; g.fillRect(x, y, 1, 1); } }));
  c.style.objectFit = "contain";
  return c;
}
const made = (slug) => !!(art.voxels[slug] || art.drawings[slug]);
function status(it) {
  const v = art.voxels[it.slug], d = art.drawings[it.slug];
  if (v) {
    const c = voxCache.get(it.slug);
    const matl = c?.saved === v.saved && c.matInfo?.totalSpecial ? ` · ✨ MATL: ${c.matInfo.summary}` : "";
    return `Model · ${v.frames} frame${v.frames === 1 ? "" : "s"}, ${v.size.join(" × ")}${matl}`;
  }
  if (d) return `Pixel drawing · ${d.width} × ${d.height}`;
  return "Not made yet";
}
function picture(it) {
  const c = voxCache.get(it.slug);
  if (art.voxels[it.slug] && c?.saved === art.voxels[it.slug].saved && c.thumb) return h("img", { class: "cl-thumb drawn", src: c.thumb, alt: "" });
  if (art.voxels[it.slug]) { model(it.slug).then((m) => { if (m && !detail && !tab) render(); }).catch(() => {}); return h("span", { class: "cl-thumb drawn", text: "…" }); }
  if (art.drawings[it.slug]) return thumb(art.drawings[it.slug]);
  return h("span", { class: "cl-thumb", text: it.size ? `${it.size[0]}×${it.size[1]}` : "" });
}
const tick = (it) => h("button", { class: "cl-check", type: "button", "aria-pressed": String(!!art.done[it.slug]), "aria-label": `${it.label}: done`, text: art.done[it.slug] ? "✓" : "",
  disabled: !made(it.slug) || null, title: made(it.slug) ? "Tick when it's finished" : "Make it first",
  onclick: async () => { try { await studio("/art/done", { slug: it.slug, on: !art.done[it.slug] }); detail ? renderDetail() : render(); } catch (e) { if (e.message !== "Wrong key") alert("Couldn't tick it: " + e.message); } } });

const saintSignFor = (slug) => {
  const id = /^saint-([a-z0-9-]+)-idle$/.exec(String(slug ?? ""))?.[1];
  const item = id ? SIGN_BY_ID[id] : null;
  return item ? { id, item } : null;
};
const signPalette = (model) => {
  const counts = new Map();
  for (const [, , , hex] of model.voxels) {
    const c = String(hex).toLowerCase();
    counts.set(c, (counts.get(c) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([hex, count]) => ({ hex, count }));
};
function matchingSignRef(it) {
  const sign = saintSignFor(it.slug);
  if (!sign) return null;
  const m = buildSign(sign.id);
  const colors = signPalette(m);
  const stageEl = h("div", { class: "dt-stage ref-sign-stage" });
  const copyMsg = h("p", { class: "ref-copy-msg", text: "Click any color swatch to copy its #hex code." });
  const copyHex = async (hex) => {
    try { await navigator.clipboard?.writeText(hex); } catch { /* clipboard may be blocked in non-HTTPS contexts */ }
    copyMsg.textContent = `Copied ${hex}`;
  };
  const swatches = h("div", { class: "ref-swatches" }, colors.map(({ hex, count }) =>
    h("button", { class: "ref-swatch", type: "button", title: `${hex} (${count} voxels)`, onclick: () => copyHex(hex) }, [
      h("i", { style: `background:${hex}` }),
      hex,
    ])
  ));
  const dlBtn = h("button", {
    class: "btn",
    type: "button",
    text: `Download matching sign (${sign.item.label}) .vox`,
    onclick: () => { try { download(writeVox(m.size, m.voxels), `sign-${sign.id}.vox`); } catch (e) { alert("Couldn't make it: " + e.message); } },
  });
  const section = h("section", { class: "ref-sign", "aria-label": `Matching sign reference: ${sign.item.label}` }, [
    h("div", { class: "ref-sign-head" }, [
      h("strong", { text: `Matching sign reference: ${sign.item.label}` }),
      h("span", { class: "small muted", text: `${m.size.join(" × ")} voxels · ${colors.length} colors` }),
    ]),
    sign.item.note ? h("p", { class: "cl-note", text: sign.item.note }) : null,
    h("div", { class: "ref-sign-body" }, [
      stageEl,
      h("div", { class: "ref-sign-meta" }, [swatches, copyMsg, dlBtn]),
    ]),
  ]);
  const mount = () => {
    try {
      refViewer = voxViewer(stageEl, readVox(writeVox(m.size, m.voxels)), { fps: 1, angle: sign.item.camYaw ?? 0.5 });
    } catch (e) {
      stageEl.textContent = "Couldn't show sign: " + e.message;
    }
  };
  return { section, mount };
}

function render() {
  stopViewer(); detail = null;
  const list = CHECKLISTS.find((l) => l.id === listId) ?? CHECKLISTS[0];
  const done = list.items.filter((i) => art.done[i.slug]).length;
  const tabs = h("div", { class: "cl-tabs", role: "group", "aria-label": "Checklists" }, CHECKLISTS.map((l) =>
    h("button", { type: "button", "aria-pressed": String(l.id === list.id), text: l.title.replace(/^Candle Rack: (.)/, (_, c) => c.toUpperCase()), onclick: () => { listId = l.id; store.set("draw:list", l.id); render(); } })));
  const rows = list.items.map((it) => {
    const sign = saintSignFor(it.slug);
    return h("li", { class: "cl-item" + (art.done[it.slug] ? " done" : "") }, [
      h("button", { class: "cl-open", type: "button", "aria-label": `Open ${it.label}`, onclick: () => { detail = it; history.pushState({ detail: true }, ""); renderDetail(); } }, [
        picture(it),
        h("span", { class: "cl-text" }, [
          h("strong", { text: it.label }),
          h("small", { text: status(it) + (it.note ? ". " + it.note : "") }),
          h("span", {}, [h("code", { text: it.slug + ".vox" }), sign ? h("span", { class: "cl-sign-tag", text: `Sign: ${sign.item.label}` }) : null]),
        ]),
      ]),
      tick(it),
    ]);
  });
  $("list").replaceChildren(
    h("h1", {}, [h("img", { src: "/icon.svg", alt: "" }), "Drawings"]),
    h("p", { class: "small" }, [h("a", { href: "/studio/assets/", text: "🔎 Every character and prop on Angelio, and where each is used" })]),
    tabs,
    h("div", { class: "cl-head" }, [h("b", { text: list.title }), h("span", { class: "small muted", text: `${done} of ${list.items.length} done` })]),
    h("div", { class: "cl-bar", "aria-hidden": "true" }, [h("i", { style: `width:${(100 * done / list.items.length).toFixed(1)}%` })]),
    list.note ? h("p", { class: "cl-note", text: list.note }) : null,
    h("details", { class: "cl-tips" }, [h("summary", { text: "Making models in MagicaVoxel" }), h("ul", {}, [
      "Name each file like the list: priest-idle.vox, server-light.vox. Uploading by the item works too.",
      "People are 8 × 8 × 8 and face the front. Things can be any size; a nun is 8 tall, so match her.",
      "Each animation frame is its own model, in order, in one file.",
      "Parts that change with the season: pink (#FF77A8), a darker pink for shade.",
      "Experiment: MagicaVoxel Render materials (Emit, Glass, Metal, Cloud) show up in this checklist preview, not in the games yet.",
      "You can drop several .vox files here at once: each goes to the item with its name.",
    ].map((t) => h("li", { text: t })))]),
    h("label", { class: "btn cl-drop" }, ["Upload .vox files…", h("input", { type: "file", accept: ".vox", multiple: true, hidden: true, onchange: (e) => uploadMany(e.target.files) })]),
    h("ul", { class: "cl-list" }, rows),
    h("div", { class: "cl-more" }, [h("button", { class: "btn", type: "button", text: "All my pixel drawings", onclick: () => openEditor(null) })]),
  );
}
/** Several files at once: each goes to the item named like it (priest-idle.vox → priest-idle). */
async function uploadMany(files) {
  const known = new Set(CHECKLISTS.flatMap((l) => l.items.map((i) => i.slug)));
  const odd = [];
  for (const f of files) {
    const slug = f.name.replace(/\.vox$/i, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!known.has(slug)) { odd.push(f.name); continue; }
    await uploadVox(slug, f);
  }
  if (odd.length) alert(`Not on a checklist, so not uploaded: ${odd.join(", ")}. Open the item and upload it there, or rename the file.`);
  render();
}

function renderDetail() {
  stopViewer();
  const it = detail, v = art.voxels[it.slug], pieces = gamePieces(it);
  const stageEl = h("div", { class: "dt-stage" + (v && previewDark ? " dark" : "") });
  const matNote = v ? h("p", { class: "matl-note", text: "Loading model preview…" }) : null;
  let loadedModel = null, currentFps = v?.fps ?? 4;
  const startViewer = () => {
    if (!loadedModel || detail !== it) return;
    stopViewer();
    viewer = voxViewer(stageEl, loadedModel.vox, {
      fps: currentFps,
      materials: previewMatl ? loadedModel.materials : null,
      dark: previewDark,
    });
  };
  const matBtn = v ? h("button", { class: "btn small", type: "button", "aria-pressed": String(previewMatl), text: "✨ Preview MATL",
    onclick: () => { previewMatl = !previewMatl; matBtn.setAttribute("aria-pressed", String(previewMatl)); startViewer(); } }) : null;
  const darkBtn = v ? h("button", { class: "btn small", type: "button", "aria-pressed": String(previewDark), text: "🌙 Dark stage",
    onclick: () => { previewDark = !previewDark; darkBtn.setAttribute("aria-pressed", String(previewDark)); stageEl.classList.toggle("dark", previewDark); startViewer(); } }) : null;
  /** The game's own version, turning in the preview (until he uploads his). */
  function showPiece(pc) {
    stopViewer();
    try { viewer = voxViewer(stageEl, readVox(pc.make()), { fps: 4 }); } catch (e) { stageEl.textContent = "Couldn't show it: " + e.message; return; }
    stageEl.querySelector(".piece-note")?.remove();
    stageEl.append(h("p", { class: "small muted center piece-note", text: pc.note ?? "The game's own pew, until you upload yours." }));
  }
  const back = () => { if (history.state?.detail) history.back(); else render(); };
  const signRef = matchingSignRef(it);
  $("list").replaceChildren(...[ // (a missing piece is left out, not shown as "null")
    h("div", { class: "dt-top" }, [h("button", { class: "btn", type: "button", text: "← Checklist", onclick: back }), h("span", { style: "flex:1" }), tick(it)]),
    h("h1", { text: it.label }),
    h("p", { class: "cl-note", text: [status(it), it.note].filter(Boolean).join(". ") }),
    stageEl,
    v ? h("div", { class: "dt-toggles" }, [matBtn, darkBtn]) : null,
    matNote,
    h("div", { class: "cl-more" }, [
      h("label", { class: "btn primary" }, [v ? "Replace the .vox…" : "Upload a .vox…", h("input", { type: "file", accept: ".vox", hidden: true, onchange: async (e) => { if (e.target.files[0]) { await uploadVox(it.slug, e.target.files[0]); renderDetail(); } } })]),
      h("button", { class: "btn", type: "button", text: art.drawings[it.slug] ? "Open the pixel drawing" : "Draw it in pixels", onclick: () => openEditor({ slug: it.slug, name: it.slug, width: it.size?.[0] ?? 16, height: it.size?.[1] ?? 16 }) }),
      v ? h("button", { class: "btn", type: "button", text: "Remove the model", onclick: async () => {
        if (!(await window.ask("Remove this model? It's kept in the trash, so Claude can bring it back."))) return;
        try { await studio("/art/vox-delete", { slug: it.slug }); voxCache.delete(it.slug); renderDetail(); } catch (e) { alert("Couldn't remove it: " + e.message); } } }) : null,
    ]),
    ...pieces.map((pc) => h("div", { class: "cl-more" }, [
      pieces.length > 1 && !v && !art.drawings[it.slug] ? h("button", { class: "btn small", type: "button", text: `👁 ${pc.letter}`, "aria-label": `Preview ${pc.name}`, onclick: () => showPiece(pc) }) : null,
      h("button", { class: "btn", type: "button", text: pc.label, onclick: async () => { try { download(await pc.make(), pc.file); } catch (e) { alert("Couldn't make it: " + e.message); } } }),
    ])),
    v && v.frames > 1 ? speedControl(it.slug, v, (n) => { currentFps = n; }) : null,
    signRef?.section ?? null,
    h("code", { class: "small muted", text: `${it.slug}.vox` }),
  ].filter(Boolean));
  signRef?.mount();
  if (v) model(it.slug).then((m) => {
    if (detail !== it || !m) return;
    loadedModel = m;
    matNote.textContent = m.matInfo?.totalSpecial
      ? `✨ MATL experiment (preview only — not in games yet): ${m.matInfo.summary}`
      : "MATL experiment ready: all voxels are Diffuse. Try Emit, Glass, Metal, or Cloud in MagicaVoxel's Render tab.";
    startViewer();
  }).catch((e) => { stageEl.textContent = "Couldn't show it: " + e.message; });
  else if (art.drawings[it.slug]) { const c = thumb(art.drawings[it.slug]); c.className = "dt-pixels"; stageEl.replaceChildren(c); }
  else if (pieces.length) showPiece(pieces[0]);
  else stageEl.replaceChildren(h("span", { class: "muted", text: "Nothing here yet. Upload the model from MagicaVoxel, or draw it in pixels." }));
}
addEventListener("popstate", () => { if (detail && !tab) render(); });

/** How fast an animation plays in the games: a slider that changes the preview at once and saves when let go. */
function speedControl(slug, v, onFps) {
  const label = h("span", { text: "" });
  const say = (n) => { label.textContent = `Speed: ${n} frame${n === 1 ? "" : "s"} a second` + (n === 4 ? " (the usual)" : ""); };
  say(v.fps ?? 4);
  const range = h("input", { type: "range", min: 1, max: 12, step: 1, value: v.fps ?? 4, "aria-label": "Animation speed",
    oninput: (e) => { const n = Number(e.target.value); say(n); onFps?.(n); viewer?.setFps(n); },
    onchange: async (e) => { try { await studio("/art/vox-speed", { slug, fps: Number(e.target.value) }); } catch (err) { if (err.message !== "Wrong key") alert("Couldn't save the speed: " + err.message); } } });
  return h("label", { class: "dt-speed" }, [label, range]);
}

async function load() {
  if (!key) { render(); return askKey(); }
  try { await studio("/art"); } catch (e) { if (e.message !== "Wrong key") alert("Couldn't load the drawings: " + e.message); }
  render();
}
load();
