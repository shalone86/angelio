// Main entry & router for Doubles, Halves, Multiplication & Division.

import { S, el, sfx, speak, stopSpeak, route, startRouter, initDock, setDock, renderGrownups, WORLDS, STAGES, BEAD_COLORS, beadBarSvg } from "./kit/index.js";
import { Game } from "./game.js";
import * as Store from "./kit/store.js";
import { jingleOnce } from "./kit/jingle.js";
import { renderWatch } from "./watch.js";
import { renderCopyBoard } from "./copy.js";
import { renderMat } from "./mat.js";
import { renderSense } from "./senseview.js";

import { loadThings } from "./things.js";
import { hostReads } from "./host-voice.js";
import { plainIcons } from "./icons.js";
import { front } from "./kit/front.js"; // the front page every learning app shares (kit/front.js)
import * as todayMod from "./today.js";
const appEl = document.getElementById("app");
plainIcons(); // our pictures and icons in place of emoji
const dockEl = document.getElementById("dock");
initDock(dockEl);

function renderHome(grade) {
  hostReads(null); // the usual voice, until a lesson opens
  document.body.classList.remove("in-game");
  stopSpeak();
  setDock([]); // no floating bar on the home page
  const stars = S.progress.stars || {};
  const card = (st) => ({ id: st.id, title: st.title.replace(/ \(.*\)$/, ""), sub: "", stars: stars[st.id] || 0, watch: true });
  front(appEl, {
    id: "doubles", title: "Doubles!", line: "Doubles and halves, then groups, arrays, × and ÷!", ask: "Pick your grade",
    topics: WORLDS.map((w) => ({ id: String(w.n), title: `Grade ${w.n}`, blurb: `${w.title.replace(/^Grade \d: /, "")}. ${w.blurb}`, items: STAGES.filter((st) => st.world === w.id).map(card) })),
    tools: [
      { href: "#/sense", title: "Number Sense Quiz", sub: "8 quick questions", pic: "pics/tool-sense.webp" },
      { href: "#/mat", title: "Array & Doubler Mat", sub: "Build and share", pic: "pics/tool-mat.webp" },
      { href: "#/copy", title: "Show & Copy Board", sub: "For grown-ups", pic: "pics/tool-copy.webp" },
    ],
    today: [todayMod], pick: (g) => Store.setSetting("lastWorld", Number(g)),
  }, grade);
  if (grade || location.hash.startsWith("#/t/")) return;
  // Below the cards: the bead stair, to tap and hear.
  const beadStairStrip = el("div", { class: "card bead-stair-banner" }, [
    el("div", { class: "bead-stair-title", html: "📿 <b>Montessori Bead Stair (1–10):</b> tap a bar to hear its number!" }),
    el("div", { class: "bead-stair-row" }, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => el("button", {
      class: "bead-stair-chip", title: `${n} (${BEAD_COLORS[n].name})`,
      html: `<span class="stair-num">${n}</span><span class="stair-svg">${beadBarSvg(n, 6)}</span>`,
      onclick: () => { sfx.pop(); speak(`${n}. Double ${n} is ${n * 2}.`); },
    }))),
  ]);
  const page = appEl.querySelector(".fr");
  page.append(beadStairStrip);
  const stickers = S.stickers();
  if (stickers.length > 0) {
    page.append(el("section", { class: "card sticker-book", style: "margin-top:18px" }, [
      el("h3", { style: "margin:0 0 10px", text: "🏆 Your Sticker Collection" }),
      el("div", { class: "stickers" }, stickers.map((s) =>
        el("span", { class: s.big ? "big" : "mini", title: s.big ? "giant sticker" : "mini sticker: no mistakes makes it giant", text: s.e }))),
      el("a", { class: "btn world-link", href: "https://angelio.org/stickers/", text: "🌍 Play in Sticker World" }),
    ]));
  }

}

jingleOnce("doubles", () => Store.settings().sounds !== false); // the app's little logo sound, on the first tap

route("/", () => renderHome());
route("/t/:id", ({ id }) => renderHome(id));

route("/play/:id", ({ id }) => {
  const stage = STAGES.find((s) => s.id === id) || STAGES[0];
  Store.setSetting("lastWorld", stage.world);
  new Game(stage, appEl, () => {
    location.hash = "#/";
  });
});

route("/watch/:id", ({ id }) => {
  renderWatch(appEl, id);
});

route("/copy", () => {
  hostReads(null);
  renderCopyBoard(appEl);
});

route("/mat", () => {
  hostReads(null);
  renderMat(appEl);
});

route("/sense", () => {
  renderSense(appEl);
});

route("/grownups", () => {
  hostReads(null);
  stopSpeak();
  renderGrownups(appEl, () => (location.hash = "#/"), {
    title: "Doubles, Halves, Multiplication & Division",
    subtitle: "Montessori Bead Bars, Mirror Doubles, Fair-Share Halves, Arrays, Fact Families, Area Models, Remainders & Decimals (Grades 1–5)",
  });
  setDock([]);

});

startRouter();

// Offline support. Updates never reload the page by themselves (a tap during a reload would open a
// game and then drop the child back on Home). The offline files fetch fresh copies first, so the next
// visit is up to date anyway.
if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
  navigator.serviceWorker.register("sw.js").then((reg) => reg.update()).catch(() => {});
}

// Apps saved to a home screen stay paused in memory for days. When this one comes back after 10 minutes
// or more, it checks for a newer version and reloads into it, but only on its home page (never mid-game).
if (location.protocol === "https:") {
  const version = () => fetch("sw.js", { cache: "no-store" }).then((r) => r.text())
    .then((t) => (t.match(/const VERSION = "([^"]+)"/) || [])[1] ?? null).catch(() => null);
  let mine = null, hiddenAt = 0;
  version().then((v) => { mine = v; });
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!mine || !hiddenAt || Date.now() - hiddenAt < 10 * 60 * 1000) return;
    const now = await version();
    const onHome = /^#?\/?$/.test(location.hash) && !document.body.classList.contains("in-game");
    if (now && now !== mine && onHome) location.reload();
  });
}
