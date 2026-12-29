// "Try It Together": a no-screen activity under every lesson, for a grown-up to read and do with the children.
// Scatter: many quick ideas. Focus: one of them, slowly. The ideas are in data/try-together.json, by lesson id; the owner
// approves every one before it goes in. No timers or exact times, and everything finishes right then.
import { esc } from "./kit/ui.js";

const TITLE = "Try It Together";
// little blocks everywhere, then one big one: scatter and focus
const cube = (x, y, s, [top, left, right]) => `<path fill="${top}" d="M${x} ${y}l${s} ${s / 2}-${s} ${s / 2}-${s}-${s / 2}z"/><path fill="${left}" d="M${x - s} ${y + s / 2}l${s} ${s / 2}v${s}l-${s}-${s / 2}z"/><path fill="${right}" d="M${x + s} ${y + s / 2}l-${s} ${s / 2}v${s}l${s}-${s / 2}z"/>`;
const ORANGE = ["#ffb066", "#c8601a", "#e07a1f"], BLUE = ["#8cc8ff", "#1d4f86", "#2568ad"];
const PIC = {
  scatter: cube(9, 5, 5, ORANGE) + cube(31, 3, 5, BLUE) + cube(20, 16, 5, ORANGE) + cube(8, 27, 5, BLUE) + cube(32, 26, 5, ORANGE),
  focus: cube(20, 5, 15, BLUE),
};
const pic = (k) => `<svg class="try-pic" viewBox="0 0 40 40" aria-hidden="true">${PIC[k]}</svg>`;

let ideas; // asked for once a visit; tried again when it failed
export const loadIdeas = (get = fetch) => (ideas ??= get("data/try-together.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status))).catch(() => { ideas = undefined; return {}; }));

export const buttonHtml = (big, id) => `<button class="btn${big ? " big" : ""} try-btn" aria-expanded="false" aria-controls="${id}">${pic("scatter")} ${TITLE}</button>`;
export const cardHtml = (i, id) => `
  <div class="card try-card" id="${id}" hidden>
    <p class="try-need"><b>${esc(i.kind)}</b> You need: ${esc(i.need)}</p>
    <section class="try-step"><h2>${pic("scatter")}Scatter</h2><p>${esc(i.scatter)}</p>${i.song ? `<a class="btn" href="/belltower/?from=watch#/songs/${esc(i.song)}">Open the song</a>` : ""}</section>
    <section class="try-step"><h2>${pic("focus")}Focus</h2><p>${esc(i.focus)}</p></section>
  </div>`;

/** Add the button to a row of buttons, one more like the others (his wish: it must not outshine the video), when this lesson
 *  has an idea. Its card opens under the row, and opening it calls `onOpen` (the lesson stops playing). */
export async function addTry(lessonId, row, { big = false, onOpen = () => {} } = {}) {
  const idea = (await loadIdeas())[lessonId], id = big ? "try-card-end" : "try-card";
  if (!idea || !row?.isConnected || row.querySelector(".try-btn")) return;
  const words = row.querySelector("[data-words]");
  if (words) words.insertAdjacentHTML("beforebegin", buttonHtml(big, id)); else row.insertAdjacentHTML("beforeend", buttonHtml(big, id));
  row.insertAdjacentHTML("afterend", cardHtml(idea, id));
  const btn = row.querySelector(".try-btn"), card = row.nextElementSibling;
  btn.onclick = () => {
    card.hidden = !card.hidden;
    btn.setAttribute("aria-expanded", String(!card.hidden));
    if (!card.hidden) { onOpen(); btn.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
  };
}
