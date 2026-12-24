// "Play together": two kids on ONE touch device, told apart by WHERE they tap (the screen is split down the middle:
// Blue plays the left side, Red the right). Shared by the arcade games (Candle Rack first; Usher, Porter, Garden,
// Procession can use it too). Co-op, not versus: one goal and one score; each side only has its own color and tally.
//
// What's here (the game keeps its own rules):
//  - PLAYERS / sideOfX: the two sides, and which one a tap belongs to
//  - tally helpers and `togetherSummary`: "Together you lit 26 candles! Blue 14 · Red 12" with a varied cheer
//  - `togetherChip` (a small "👥 Play together" chip for the start screen) and `openTogetherSetup` (the short setup
//    sheet: "Blue plays the left side, Red plays the right side. Ready?", read aloud, with a picture of the split)
//  - `pickers` on that sheet: characters AND scenery, one picture row each ("Change ›") that opens the same picture grid as the
//    home cards (`playerRows` makes Blue's and Red's). Never a list of text buttons (his note, Dec 23)
//  - `armTogether` / `takeTogether`: a one-shot hand-off, so every new round starts solo again (nothing is remembered)
//  - `togetherCounters`: the small blue and red counters for the top of the game
// Its own styles are added once (no CSS file to copy into each app).
import { esc } from "./ui.js";
import { speak } from "./tts.js";
import { vary } from "./vary.js";
import { equippedItem, getUnlockState, openUnlockSheet, swatchInner } from "./unlocks.js";

export const PLAYERS = {
  blue: { id: "blue", name: "Blue", side: "left", hex: "#2f7de1", soft: "#cfe2fb", dot: "🔵" },
  red: { id: "red", name: "Red", side: "right", hex: "#e0453f", soft: "#fbd5d2", dot: "🔴" },
};
export const SIDES = ["blue", "red"];

/** Which player a tap belongs to: the left half of the screen (or element, `width` wide) is Blue, the right half Red. */
export const sideOfX = (x, width) => (x < width / 2 ? "blue" : "red");

/** An empty tally: what each side did. */
export const newTally = () => ({ blue: 0, red: 0 });
export const addTally = (t, player, n = 1) => { if (t[player] !== undefined) t[player] += n; return t; };
export const tallyTotal = (t) => t.blue + t.red;

const CHEERS = ["What a team!", "Hooray for teamwork!", "You two make a great team!", "Fantastic, together!", "Well done, both of you!", "Two helpers, one church!"];
/** The end-of-round line for two players: {line, spoken, split}. `verb` "lit", `thing` "candle" → "Together you lit 26 candles!".
 * Never ranks the players: the cheer is for both. */
export function togetherSummary(tally, { verb = "did", thing = "thing", things = `${thing}s`, cheer = vary("together-cheer", CHEERS) } = {}) {
  const n = tallyTotal(tally), word = n === 1 ? thing : things;
  const line = `Together you ${verb} ${n} ${word}!`;
  const split = `Blue ${tally.blue} · Red ${tally.red}`;
  return { line, split, cheer, spoken: `${line} Blue ${tally.blue}. Red ${tally.red}. ${cheer}` };
}
/** The summary as HTML for the finish screen. `score` (a number) adds a big shared score with its stars (`stars`, and
 * `need`, e.g. "370 for three stars") above the Blue / Red counts, so a tie or an even game still shows how well the pair did. */
export function togetherSummaryHtml(tally, opts = {}) {
  const s = togetherSummary(tally, opts), { score, stars, need } = opts;
  const card = score == null ? "" : `<div class="tg-score" aria-label="Your score together"><span class="tg-score-label">Your score together</span><b class="tg-score-num">${score}</b>${stars == null ? "" : `<span class="tg-score-stars" aria-label="${stars} of 3 stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span>`}${need ? `<span class="tg-score-need">${esc(need)}</span>` : ""}</div>`;
  const spoken = score == null ? s.spoken : `Together you scored ${score}${stars == null ? "" : ` and earned ${stars} ${stars === 1 ? "star" : "stars"}`}! Blue ${tally.blue}. Red ${tally.red}. ${s.cheer}`;
  return { ...s, spoken, html: `${card}<div class="tg-sum" role="status"><b class="tg-sum-line">${esc(s.line)}</b>
    <span class="tg-sum-split"><span class="tg-pill blue">${PLAYERS.blue.dot} Blue ${tally.blue}</span><span class="tg-pill red">${PLAYERS.red.dot} Red ${tally.red}</span></span>
    <span class="tg-sum-cheer">${esc(s.cheer)}</span></div>` };
}

// A one-shot hand-off from the setup sheet to the round: the next round is for two, and the one after starts solo.
let armed = false;
export const armTogether = () => { armed = true; };
export const takeTogether = () => { const a = armed; armed = false; return a; };

/** On a two-player finish screen: a big "👥 Play together again" (same stage, both players: it re-arms the one-shot first)
 * above the normal solo choices, which become smaller. `onAgain` re-runs the round (else the Play-again link's address is
 * opened). Call right after `showFinish`. */
export function addPlayTogetherAgain(root, { onAgain } = {}) {
  style();
  const row = root.querySelector(".finish .row.center");
  if (!row) return null;
  const again = row.querySelector("[data-again]");
  const href = again?.getAttribute("href") ?? "#/";
  row.querySelectorAll(".btn.big").forEach((b) => b.classList.replace("big", "small"));
  row.insertAdjacentHTML("beforebegin", `<div class="tg-again-row"><a class="btn big primary tg-again" href="${esc(href)}" data-tg-again>👥 Play together again</a></div>`);
  const b = root.querySelector("[data-tg-again]");
  b.addEventListener("click", (e) => {
    armTogether();
    if (onAgain) { e.preventDefault(); onAgain(); }
  });
  return b;
}

let styled = false;
function style() {
  if (styled || typeof document === "undefined") return;
  styled = true;
  const s = document.createElement("style");
  s.textContent = `
.tg-chip { display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 6px 14px; border-radius: 999px; font: inherit; font-weight: 800; font-size: .92rem;
  background: #fff; color: #3b2a12; border: 2px solid #cfd6e4; cursor: pointer; box-shadow: 0 2px 0 rgb(0 0 0 / .12); }
.tg-chip:active { transform: translateY(1px); }
.tg-chip-row { text-align: center; margin: 10px 0; }
.tg-back { position: fixed; inset: 0; z-index: 60; display: grid; place-items: center; padding: 16px; background: rgb(15 10 35 / .62); }
.tg-sheet { width: min(94vw, 460px); max-height: 92vh; overflow: auto; background: #fffaf0; color: #3b2a12; border-radius: 24px; padding: 18px 16px 16px; text-align: center; box-shadow: 0 12px 40px rgb(0 0 0 / .45); }
.tg-sheet h2 { margin: 0 0 4px; font-size: 1.35rem; }
.tg-sheet p { margin: 6px 0; font-weight: 700; }
.tg-split { display: grid; grid-template-columns: 1fr 1fr; height: 96px; margin: 10px auto; border-radius: 16px; overflow: hidden; position: relative; border: 2px solid #3b2a12; }
.tg-split > div { display: grid; place-items: center; font-weight: 900; font-size: 1rem; color: #fff; padding: 6px; line-height: 1.15; }
.tg-split > .blue { background: ${PLAYERS.blue.hex}; } .tg-split > .red { background: ${PLAYERS.red.hex}; }
.tg-split::after { content: ""; position: absolute; left: 50%; top: 0; bottom: 0; width: 6px; margin-left: -3px; background: repeating-linear-gradient(#fff 0 10px, transparent 10px 18px); }
.tg-split span.big { display: block; font-size: 2rem; }
.tg-split.v { grid-template-columns: 1fr; grid-template-rows: 1fr 1fr; height: 150px; }
.tg-split.v::after { left: 0; right: 0; top: 50%; bottom: auto; width: auto; height: 6px; margin: -3px 0 0; background: repeating-linear-gradient(90deg, #fff 0 10px, transparent 10px 18px); }
.tg-split.v span.big { display: inline; font-size: 1.6rem; margin-right: 6px; }
.tg-stages { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin: 10px 0 4px; }
.tg-stages button { min-height: 44px; padding: 6px 12px; border-radius: 14px; border: 2px solid #cfd6e4; background: #fff; font: inherit; font-weight: 800; font-size: .88rem; color: inherit; cursor: pointer; }
.tg-stages button[aria-pressed="true"] { border-color: #3b2a12; background: #ffe9a8; }
.tg-go { position: sticky; bottom: 0; box-shadow: 0 -12px 0 6px #fffaf0, 0 3px 0 rgb(0 0 0 / .2); display: block; width: 100%; min-height: 56px; margin-top: 12px; border-radius: 18px; border: 0; font: inherit; font-weight: 900; font-size: 1.2rem; background: #2e9d4a; color: #fff; cursor: pointer; box-shadow: 0 3px 0 rgb(0 0 0 / .2); }
.tg-sheet::after { content: none; }
.tg-no { display: inline-block; min-height: 44px; margin-top: 6px; padding: 8px 14px; background: none; border: 0; font: inherit; font-weight: 700; color: #6b5d48; cursor: pointer; text-decoration: underline; }
.tg-counts { position: absolute; left: 0; right: 0; z-index: 4; display: flex; justify-content: center; gap: 10px; pointer-events: none; }
.tg-count { display: flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 16px; font-weight: 900; font-size: 1.05rem; color: #fff; box-shadow: 0 2px 0 rgb(0 0 0 / .3); }
.tg-count.blue { background: ${PLAYERS.blue.hex}; }
.tg-count.red { background: ${PLAYERS.red.hex}; }
.tg-count b { font-variant-numeric: tabular-nums; min-width: 1.2ch; text-align: center; }
.tg-count.bump { animation: tgBump .35s ease-out; }
@keyframes tgBump { 40% { transform: scale(1.18); } }
.tg-sum { margin: 10px auto; display: grid; gap: 6px; justify-items: center; }
.tg-sum-line { font-size: 1.2rem; }
.tg-sum-split { display: flex; gap: 8px; justify-content: center; flex-wrap: wrap; }
.tg-pill { padding: 6px 14px; border-radius: 999px; font-weight: 900; color: #fff; }
.tg-pill.blue { background: ${PLAYERS.blue.hex}; } .tg-pill.red { background: ${PLAYERS.red.hex}; }
.tg-score { margin: 8px auto 4px; display: grid; gap: 2px; justify-items: center; padding: 10px 22px; border-radius: 22px; background: #fff7dc; border: 3px solid #f0b429; color: #3b2a12; }
.tg-score-label { font-weight: 800; font-size: .95rem; }
.tg-score-num { font-size: 3rem; line-height: 1; font-variant-numeric: tabular-nums; }
.tg-score-stars { font-size: 2rem; letter-spacing: .1em; color: #f0b429; }
.tg-score-need { font-size: .9rem; font-weight: 700; color: #6b5d48; }
.tg-again-row { margin: 12px 0 4px; display: flex; justify-content: center; }
.btn.big.tg-again { width: min(100%, 440px); box-sizing: border-box; min-height: 68px; font-size: 1.35rem; padding: 12px 20px; display: flex; align-items: center; justify-content: center; text-align: center; }
.tg-who { margin: 8px 0 2px; display: grid; gap: 4px; }
.tg-who-label { font-weight: 900; font-size: .9rem; }
.tg-who-label.blue { color: ${PLAYERS.blue.hex}; } .tg-who-label.red { color: ${PLAYERS.red.hex}; }
.tg-stages button[data-lock] { opacity: .6; border-style: dashed; }
.tg-pick-open { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 56px; padding: 6px 10px; border-radius: 16px; border: 2px solid #cfd6e4; background: #fff; font: inherit; font-weight: 800; font-size: 1rem; color: inherit; cursor: pointer; text-align: left; }
.tg-pick-open.blue { border-color: ${PLAYERS.blue.hex}; background: #eaf2fd; } .tg-pick-open.red { border-color: ${PLAYERS.red.hex}; background: #fdeceb; }
.tg-pick-pic { position: relative; flex: none; width: 44px; height: 44px; border-radius: 12px; overflow: hidden; display: grid; place-items: center; font-size: 1.5rem; }
.tg-pick-pic .sw-img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
.tg-pick-open b { flex: 1; min-width: 0; }
.tg-pick-change { font-size: .85rem; color: #6b5d48; white-space: nowrap; }
.tg-sum-cheer { font-weight: 800; color: #8a5a00; }
.pop.blue { color: #d6e8ff; text-shadow: 0 2px 0 #12408a, 0 0 8px ${PLAYERS.blue.hex}; }
.pop.red { color: #ffe0dd; text-shadow: 0 2px 0 #8a1812, 0 0 8px ${PLAYERS.red.hex}; }
@media (prefers-reduced-motion: reduce) { .tg-count.bump { animation: none; } }`;
  document.head.append(s);
}

/** The small chip for the start screen. Returns its HTML; wire it with `wireTogetherChip`. */
export function togetherChip() {
  style();
  return `<p class="tg-chip-row"><button type="button" class="tg-chip" data-together aria-label="Play together, two players">👥 Play together</button></p>`;
}
export function wireTogetherChip(root, onTap) { root.querySelector("[data-together]")?.addEventListener("click", onTap); }

/** Blue's and Red's rows for something each player picks (their own helper): one `pickers` entry for each, labelled "Blue's helper" and
 * "Red's helper". `row`: as in `pickers`, with `thing` ("helper") instead of `label`, and `pick` = {blue, red}. */
export const playerRows = ({ thing, ...row }) => SIDES.map((who) => ({ ...row, player: who, key: who, label: `${PLAYERS[who].name}'s ${thing}`, ask: `${PLAYERS[who].name}, pick your ${thing}!` }));

/** One picture row on the setup sheet: what's picked now and "Change ›", which opens the same picture grid as the home card (kit/unlocks.js:
 * locked ones say how to earn them, a tap shows it in the game). The pick goes into `pick[key]` only: it lives in its own small copy of the
 * unlock state, so the saved pick, and the other player's, never change here. */
function pickerRow({ items, category, label, icon, player, pick, key, S, starsById, preview, surprise, kind, ask }) {
  let mem = getUnlockState(S);
  mem.equipped[category] = pick[key];
  const SS = { settings: () => ({ ...S.settings(), unlocks: mem }), setSetting: (k, v) => { if (k === "unlocks") mem = v; } };
  pick[key] = equippedItem(SS, items, category, { starsById })?.id ?? pick[key]; // (one that has closed again, like a season's banner, gives way to an open one)
  const row = document.createElement("div");
  row.className = "tg-who tg-pick-row";
  row.innerHTML = `<span class="tg-who-label ${player ?? ""}">${player ? PLAYERS[player].dot : esc(icon ?? "🎨")} ${esc(label)}</span>
      <button type="button" class="tg-pick-open ${player ?? ""}" data-tg-pick="${esc(category)}${player ? `-${player}` : ""}" aria-haspopup="dialog"></button>`;
  const btn = row.querySelector("button");
  const paint = () => { // (only the inside is redrawn, so a controller's highlight or the keyboard's focus stays on the row)
    const it = items.find((i) => i.id === pick[key]) ?? items[0];
    btn.setAttribute("aria-label", `Change ${label}, now ${it.name}`);
    btn.innerHTML = `<span class="tg-pick-pic" style="background:${esc(it.swatch ?? "#eee")}" aria-hidden="true">${swatchInner(it)}</span><b>${esc(it.name)}</b><span class="tg-pick-change">Change ›</span>`;
  };
  btn.addEventListener("click", () => {
    speak(ask ?? `Pick ${label.toLowerCase()} together!`);
    openUnlockSheet({ items, category, label, icon, kind, surprise, S: SS, starsById, preview, onPick: (item) => { pick[key] = item.id; }, onClose: paint });
  });
  paint();
  return row;
}

/** The setup sheet: the split picture, one line read aloud, an optional row of choices (`choices: [{id, label, locked?}]`, `chosen`;
 * a `locked` one shows 🔒 and says why when tapped, like solo), optionally a second row (`second: {label, choices, chosen}`, e.g. take
 * turns or race), optionally `pickers`: the characters and the scenery, a picture row each (pickerRow above): the home card's dock
 * ({items, category, label, icon, kind, surprise}) plus {S, starsById, preview, pick, key} (`pick[key]` holds the picked id) and, for one player's own, `player`
 * (playerRows makes both). `intro`/`split: false` for a game that isn't played by sides, and Play. Calls `onPlay(choiceId, secondChoiceId)`;
 * "Not now" just closes. Returns a close function. */
export function openTogetherSetup({ choices = [], chosen, onPlay, ask = "Ready?", second, pickers = [], intro, split = true, vertical = false } = {}) {
  style();
  const back = document.createElement("div");
  back.className = "tg-back";
  const [a, b] = vertical ? ["top", "bottom"] : ["left", "right"]; // an upright screen is split top / bottom
  const text = `${intro ?? `Blue plays the ${a} side, Red plays the ${b} side.`} ${ask}`;
  const firstOpen = (list) => list?.find((c) => !c.locked)?.id;
  let pick = chosen ?? firstOpen(choices), pick2 = second?.chosen ?? firstOpen(second?.choices);
  const btn = (c, attr, on) => `<button type="button" ${attr}="${esc(c.id)}"${c.locked ? ` data-lock="${esc(c.locked)}"` : ""} aria-pressed="${on}">${c.locked ? "🔒 " : ""}${esc(c.label)}</button>`;
  back.innerHTML = `<div class="tg-sheet" role="dialog" aria-modal="true" aria-label="Play together">
      <h2>👥 Play together</h2>
      ${split ? `<div class="tg-split${vertical ? " v" : ""}" aria-hidden="true"><div class="blue"><span><span class="big">🔵</span>Blue${vertical ? " " : "<br>"}${a} side</span></div><div class="red"><span><span class="big">🔴</span>Red${vertical ? " " : "<br>"}${b} side</span></div></div>` : ""}
      <p>${intro ? `${esc(intro)}<br>` : `Blue plays the <b>${a}</b> side.<br>Red plays the <b>${b}</b> side.<br>`}${esc(ask)}</p>
      ${choices.length > 1 ? `<div class="tg-stages" role="group" aria-label="Pick a place">${choices.map((c) => btn(c, "data-c", c.id === pick)).join("")}</div>` : ""}
      ${second?.choices?.length > 1 ? `<div class="tg-stages" role="group" aria-label="${esc(second.label ?? "How to play")}">${second.choices.map((c) => btn(c, "data-c2", c.id === pick2)).join("")}</div>` : ""}
      <button type="button" class="tg-go" data-go>▶ Play</button>
      <button type="button" class="tg-no" data-no>Not now</button>
    </div>`;
  const go = back.querySelector("[data-go]");
  for (const p of pickers) go.before(pickerRow(p));
  document.body.append(back);
  const close = () => back.remove();
  back.addEventListener("click", (e) => { if (e.target === back) close(); });
  // a locked choice only says what opens it (like the lock on the solo screen); the rest select
  const wire = (attr, set) => back.querySelectorAll(`[${attr}]`).forEach((el) => el.addEventListener("click", () => {
    if (el.dataset.lock) { speak(el.dataset.lock); return; }
    set(el.getAttribute(attr)); back.querySelectorAll(`[${attr}]`).forEach((x) => x.setAttribute("aria-pressed", String(x === el)));
  }));
  wire("data-c", (v) => { pick = v; });
  wire("data-c2", (v) => { pick2 = v; });
  back.querySelector("[data-no]").addEventListener("click", close);
  go.addEventListener("click", () => { close(); onPlay?.(pick, pick2); });
  speak(text);
  return close;
}

/** Stage choices for the setup: every stage, the ones not open yet marked locked (`req(stage, i)` says what opens it). */
export function stageChoices(stages, isOpen, req) {
  return stages.map((st, i) => ({ id: st.id, label: `${st.icon ?? ""} ${st.name}`.trim(), ...(isOpen(i) ? {} : { locked: req ? req(st, i) : `Get two stars on the stage before to open ${st.name}.` }) }));
}

/** The two small counters (blue, then red, centered under the top bar) added to `host` (position: relative/absolute, `top` in px/css).
 * Returns {set(player, n), el(player), flames(player, html)}; `html` goes after the number (e.g. a taper). */
export function togetherCounters(host, { top = "60px" } = {}) {
  style();
  const els = {}, row = document.createElement("div");
  row.className = "tg-counts"; row.style.top = top; host.append(row);
  for (const id of SIDES) {
    const el = document.createElement("div");
    el.className = `tg-count ${id}`;
    el.setAttribute("aria-label", `${PLAYERS[id].name} ${PLAYERS[id].side} side`);
    el.innerHTML = `<span aria-hidden="true">${PLAYERS[id].dot}</span><b>0</b><span class="tg-extra"></span>`;
    row.append(el); els[id] = el;
  }
  return {
    el: (p) => els[p],
    set(p, n) { const b = els[p].querySelector("b"); if (b.textContent !== String(n)) { b.textContent = n; els[p].classList.remove("bump"); void els[p].offsetWidth; els[p].classList.add("bump"); } },
    extra(p, html) { const x = els[p].querySelector(".tg-extra"); if (x.innerHTML !== html) x.innerHTML = html; },
  };
}
