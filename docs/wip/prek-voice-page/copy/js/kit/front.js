// The front page every learning app shares (Dec 2026: "its the learning apps that feel out of place"; he picked this look):
// blue sky, a voxel scene, one big Keep going card, then a picture card per topic or grade. A topic opens to its lessons.
// Only front pages look like this; the lessons themselves stay calm. Pictures: public/pics/<lesson id>.webp, topic-<id>.webp
// and hero.webp, drawn by tools/front-pics. Copied only to the learning apps (tools/kit-sync.mjs LEARNING_ONLY).
import { esc } from "./ui.js";
import { TINTS, ICON, pic, lessonHtml, grid, onFront, dress, undress, clouds } from "./front-look.js";
import { mountKeepGoing, showLastLesson } from "./today.js";
import { speak } from "./tts.js";

const FROM = "angelio:front"; // the topic a lesson was opened from: leaving the lesson comes back to that topic
/** Every lesson of a topic, whether it lists them straight or in levels (groups). */
export const topicItems = (t) => t.groups ? t.groups.flatMap((g) => g.items) : t.items ?? [];
const howMany = (t, noun) => {
  const all = topicItems(t), done = all.filter((x) => x.stars > 0).length;
  return done ? `${done} of ${all.length} done` : `${all.length} ${noun}${all.length === 1 ? "" : "s"}`;
};
let watching = false;

/**
 * Draw an app's front page, or one topic of it. o = { id (the app's), title, line, ask, noun ("game" | "lesson"), topics:
 * [{ id, title, blurb, pic?, items | groups: [{ title, note, items }] }], tools: [{ href, title, sub, pic }], stickers (html),
 * today: [today module, remembered grade], pick(topic id) }; an item = { id, title, stars, watch?, intro?, href?, pic?, say? }.
 * Routes in the app: [/^$/, () => viewHome()], [/^t\/([\w-]+)$/, viewHome].
 */
export function front(root, o, topicId) {
  const doc = root.ownerDocument, win = doc.defaultView;
  if (!watching) { watching = true; win.addEventListener("hashchange", () => { if (!onFront(win.location.hash)) undress(doc); }, true); }
  let from = null;
  try { from = win.sessionStorage.getItem(FROM); win.sessionStorage.removeItem(FROM); } catch { /* storage blocked */ }
  if (!topicId && from?.startsWith(`${o.id}/`) && o.topics.some((t) => `${o.id}/${t.id}` === from)) {
    // Back from a lesson: to the topic it was opened from (its own back button then goes to the front page).
    topicId = from.slice(o.id.length + 1);
    win.history.replaceState(null, "", `#/t/${topicId}`);
  }
  dress(doc);
  doc.querySelector(".fr-back")?.remove();
  const at = o.topics.findIndex((t) => t.id === String(topicId));
  const topic = o.topics[at];
  const picOf = (t) => t.pic ?? A(`pics/topic-${t.id}.webp`);
  const all = o.topics.flatMap(topicItems);
  const next = (all.find((x) => !x.stars) ?? all.find((x) => x.stars < 3) ?? all[0])?.id;
  if (topic) {
    o.pick?.(topic.id); // the app remembers the grade, for Keep going
    const tint = TINTS[at % TINTS.length], groups = topic.groups ?? [{ items: topic.items }];
    const own = topicItems(topic), first = own.some((x) => x.id === next) ? next : own.find((x) => !x.stars)?.id;
    root.innerHTML = `<div class="fr" style="--t:${tint}"><div class="fr-band">${pic(picOf(topic))}<div><h1>${esc(topic.title)}</h1><p>${esc(topic.blurb ?? "")}</p></div></div>
      ${groups.map((g) => `${g.title ? `<h3>${esc(g.title)}${g.note ? `<small>${esc(g.note)}</small>` : ""}</h3>` : `<h2>Pick a ${o.noun ?? "lesson"}</h2>`}${grid(g.items.map((x) => lessonHtml(x, tint, first)))}`).join("")}</div>`;
    const b = doc.createElement("a");
    b.className = "fr-back"; b.href = "#/"; b.setAttribute("aria-label", `Back to ${o.title}`); b.innerHTML = ICON.back;
    doc.querySelector(".topbar")?.prepend(b);
    root.querySelectorAll(".fr-main, .fr-watch").forEach((a) => a.addEventListener("click", () => { try { win.sessionStorage.setItem(FROM, `${o.id}/${topic.id}`); } catch { /* storage blocked */ } }));
    if (from) showLastLesson(root, o.id);
  } else {
    if (topicId) win.history.replaceState(null, "", "#/"); // an old or mistyped topic
    root.innerHTML = `<div class="fr"><header class="fr-hero"><h1>${esc(o.title)}</h1><p>${esc(o.line)}</p><img src="${A("pics/hero.webp")}" alt="" width="1140" height="510"></header>
      <div class="fr-keep"></div>${o.top ?? ""}
      <h2>${esc(o.ask ?? "Pick something to play")}</h2>
      ${grid(o.topics.map((t, i) => lessonHtml({ id: `t-${t.id}`, href: t.href ?? `#/t/${t.id}`, title: t.title, sub: t.sub ?? howMany(t, o.noun ?? "lesson"), pic: picOf(t) }, TINTS[i % TINTS.length])))}
      ${o.tools?.length ? `<h2>More to explore</h2>${grid(o.tools.map((t, i) => lessonHtml({ id: `x-${i}`, ...t }, TINTS[(i + 4) % TINTS.length])))}` : ""}
      ${o.stickers ?? ""}</div>`;
    if (o.today) keepCard(root, o, all);
  }
  root.querySelector(".fr").before(clouds(doc));
  // A lesson added later in the Studio has no picture yet: it borrows its topic's.
  const spare = picOf(topic ?? o.topics[0]);
  root.querySelectorAll(".fr img").forEach((i) => { i.onerror = () => { i.onerror = null; i.src = spare; }; });
  root.querySelectorAll("[data-say]").forEach((b) => { b.onclick = () => speak(b.dataset.say, { force: true }); });
}
/** Keep going (kit/today.js picks the lesson and says it) as the big white card with the lesson's own picture. */
function keepCard(root, o, all) {
  const box = mountKeepGoing(root, o.id, o.today[0], o.today[1]), slot = root.querySelector(".fr-keep");
  if (!box) return slot.remove();
  const a = box.querySelector(".kg-go"), id = a.getAttribute("href").replace("#/play/", ""), x = all.find((y) => y.id === id);
  a.className = "kg-go";
  a.innerHTML = `<span class="kp">${pic(x?.pic ?? A(`pics/${id}.webp`))}</span><span class="kt">Keep going<b>${esc(a.querySelector("small")?.textContent)}</b></span><span class="kb">${ICON.play}</span>`;
  const hear = box.querySelector(".kg-hear");
  hear.className = "kg-hear"; hear.innerHTML = ICON.say;
  a.before(hear); a.after(hear); // the lesson first, its speaker after
  slot.append(box);
}
