// "Play together": two kids on ONE touch device, told apart by WHERE they tap (the screen is split down the middle:
// Blue plays the left side, Red the right). Shared by the arcade games (Candle Rack first; Usher, Porter, Garden,
// Procession can use it too). Co-op, not versus: one goal and one score; each side only has its own color and tally.
//
// What's here (the game keeps its own rules):
//  - PLAYERS / sideOfX: the two sides, and which one a tap belongs to
//  - tally helpers and `togetherSummary`: "Together you lit 26 candles! Blue 14 · Red 12" with a varied cheer
//  - `togetherChip` (a small "👥 Play together" chip for the start screen) and `openTogetherSetup` (the short setup
//    sheet: "Blue plays the left side, Red plays the right side. Ready?", read aloud, with a picture of the split)
//  - `armTogether` / `takeTogether`: a one-shot hand-off, so every new round starts solo again (nothing is remembered)
//  - `togetherCounters`: the small blue and red counters for the top of the game
// Its own styles are added once (no CSS file to copy into each app).
import { esc } from "./ui.js";
import { speak } from "./tts.js";
import { vary } from "./vary.js";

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
/** The summary as HTML for the finish screen. */
export function togetherSummaryHtml(tally, opts) {
  const s = togetherSummary(tally, opts);
  return { ...s, html: `<div class="tg-sum" role="status"><b class="tg-sum-line">${esc(s.line)}</b>
    <span class="tg-sum-split"><span class="tg-pill blue">${PLAYERS.blue.dot} Blue ${tally.blue}</span><span class="tg-pill red">${PLAYERS.red.dot} Red ${tally.red}</span></span>
    <span class="tg-sum-cheer">${esc(s.cheer)}</span></div>` };
}

// A one-shot hand-off from the setup sheet to the round: the next round is for two, and the one after starts solo.
let armed = false;
export const armTogether = () => { armed = true; };
export const takeTogether = () => { const a = armed; armed = false; return a; };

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
.tg-go { display: block; width: 100%; min-height: 56px; margin-top: 12px; border-radius: 18px; border: 0; font: inherit; font-weight: 900; font-size: 1.2rem; background: #2e9d4a; color: #fff; cursor: pointer; box-shadow: 0 3px 0 rgb(0 0 0 / .2); }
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

/** The setup sheet: the split picture, one line read aloud, an optional row of choices (`choices: [{id, label}]`, `chosen`),
 * optionally a second row (`second: {label, choices, chosen}`, e.g. take turns or race), `intro`/`split: false` for a game that
 * isn't played by sides, and Play. Calls `onPlay(choiceId, secondChoiceId)`; "Not now" just closes. Returns a close function. */
export function openTogetherSetup({ choices = [], chosen, onPlay, ask = "Ready?", second, intro, split = true, vertical = false } = {}) {
  style();
  const back = document.createElement("div");
  back.className = "tg-back";
  const [a, b] = vertical ? ["top", "bottom"] : ["left", "right"]; // an upright screen is split top / bottom
  const text = `${intro ?? `Blue plays the ${a} side, Red plays the ${b} side.`} ${ask}`;
  let pick = chosen ?? choices[0]?.id, pick2 = second?.chosen ?? second?.choices?.[0]?.id;
  back.innerHTML = `<div class="tg-sheet" role="dialog" aria-modal="true" aria-label="Play together">
      <h2>👥 Play together</h2>
      ${split ? `<div class="tg-split${vertical ? " v" : ""}" aria-hidden="true"><div class="blue"><span><span class="big">🔵</span>Blue${vertical ? " " : "<br>"}${a} side</span></div><div class="red"><span><span class="big">🔴</span>Red${vertical ? " " : "<br>"}${b} side</span></div></div>` : ""}
      <p>${intro ? `${esc(intro)}<br>` : `Blue plays the <b>${a}</b> side.<br>Red plays the <b>${b}</b> side.<br>`}${esc(ask)}</p>
      ${choices.length > 1 ? `<div class="tg-stages" role="group" aria-label="Pick a place">${choices.map((c) => `<button type="button" data-c="${esc(c.id)}" aria-pressed="${c.id === pick}">${esc(c.label)}</button>`).join("")}</div>` : ""}
      ${second?.choices?.length > 1 ? `<div class="tg-stages" role="group" aria-label="${esc(second.label ?? "How to play")}">${second.choices.map((c) => `<button type="button" data-c2="${esc(c.id)}" aria-pressed="${c.id === pick2}">${esc(c.label)}</button>`).join("")}</div>` : ""}
      <button type="button" class="tg-go" data-go>▶ Play</button>
      <button type="button" class="tg-no" data-no>Not now</button>
    </div>`;
  document.body.append(back);
  const close = () => back.remove();
  back.addEventListener("click", (e) => { if (e.target === back) close(); });
  back.querySelectorAll("[data-c]").forEach((b) => b.addEventListener("click", () => {
    pick = b.dataset.c; back.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  back.querySelectorAll("[data-c2]").forEach((b) => b.addEventListener("click", () => {
    pick2 = b.dataset.c2; back.querySelectorAll("[data-c2]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  }));
  back.querySelector("[data-no]").addEventListener("click", close);
  back.querySelector("[data-go]").addEventListener("click", () => { close(); onPlay?.(pick, pick2); });
  speak(text);
  return close;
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
