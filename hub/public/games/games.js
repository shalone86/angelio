// The games page (angelio.org/games/): every game in the app list's "games" group (hub/public/js/apps.js), each with
// your best score and stars on this device (each game keeps them in its own saved progress, on the same site), and
// (games that can't be played yet aren't shown). Later this page can become a map of a little parish, each game a building (ROADMAP.md).
import { APP_LIST } from "/js/apps.js";
import { jingleOnce } from "/js/jingle.js";
import { DEFAULT_BASES, PIECES, mergeBases } from "/games/diorama/catalog.js";
import { loadBells, loadDiorama } from "/games/diorama/store.js";
import { prizeBoxStatus } from "/js/stickers.js";
import { initGamepad } from "/js/gamepad.js";

initGamepad();

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
const games = APP_LIST.filter((a) => a.subject === "games");

/** Your best score and stars in a game, from its saved progress ("<path>:v1"), if you've played it here. */
function mine(path) {
  try {
    const s = JSON.parse(localStorage.getItem(`${path}:v1`) ?? "null");
    if (!s) return null;
    const best = Math.max(0, ...Object.entries(s.settings ?? {}).filter(([k]) => /^best/.test(k)).map(([, v]) => Number(v) || 0));
    const stars = Math.max(0, ...Object.values(s.levels ?? {}).map((l) => l.stars ?? 0));
    return best || stars ? { best, stars } : null;
  } catch { return null; }
}

const tile = (a) => {
  const m = a.path ? mine(a.path) : null;
  const on = !!(a.path || a.href), id = esc(a.path || (a.href ? a.href.split("/").filter(Boolean).pop() : "soon"));   // `href`: a game that lives inside another app, one page, no stages
  const spoken = a.say ?? `${a.name}. ${a.blurb}`;
  return `<article class="game-tile${on ? "" : " soon"}" data-game="${id}" data-gp-tile data-gp-id="game-${id}" data-gp-a-label="Play">
    <a class="game-link" href="${a.path ? `/${a.path}/#/menu` : a.href ?? "#soon"}" ${a.href ? "" : 'data-gp-y data-gp-label="Stages"'} ${on ? "" : 'aria-disabled="true" tabindex="-1"'} aria-label="${esc(a.name)}: ${esc(a.blurb)}">
      <div class="game-cover">
        ${a.path ? `<img src="/${a.path}/icon.svg" alt="" width="84" height="84">` : a.icon ? `<img src="${a.icon}" alt="" width="84" height="84">` : `<span class="big-emoji" aria-hidden="true">${a.emoji}</span>`}
        ${!on ? `<span class="game-badge">Soon</span>` : ""}
      </div>
      <div class="game-meta">
        <b>${esc(a.name)}</b>
        <p>${esc(a.blurb)}</p>
        <div class="game-foot">
          ${m ? `<span class="mine">${"★".repeat(m.stars)}${"☆".repeat(3 - m.stars)}${m.best ? ` · ${m.best}` : ""}</span>` : `<span class="game-cta">${a.path ? "☰ Stages" : on ? "🛤️ Choose your road" : "Coming soon"}</span>`}
        </div>
      </div>
    </a>
    ${a.path ? `<a class="game-play" href="/${a.path}/#/play" data-play="${esc(a.path)}" data-gp-a aria-label="Play ${esc(a.name)} now">▶ Play</a>` : on ? `<a class="game-play" href="${a.href}" data-gp-a aria-label="Play ${esc(a.name)} now">▶ Play</a>` : ""}
    <button type="button" class="tile-say" data-gp-x data-gp-label="Hear" data-say="${esc(spoken)}" aria-label="Hear about ${esc(a.name)}">🔊</button>
  </article>`;
};
document.getElementById("games").innerHTML = games.filter((a) => a.path || a.href).map(tile).join("");
document.querySelector("#games .game-tile")?.setAttribute("data-gp-autofocus", "");

// With a game controller (kit/gamepad.js) the page works like a TV game launcher: each card is one big highlight,
// A plays, Y opens its stages, X reads it aloud, LB/RB jump between rows, and coming back puts you on the game you left.

// ▶ Play goes straight into the game's next stage (/<game>/#/play: a new kid's first, then the next one not finished yet);
// the rest of the tile opens the game's own menu (/<game>/#/menu).

// Parish Bells + Prize Box + 3D Voxel Diorama progress across the arcade games
function renderDioramaBanner(bases = DEFAULT_BASES) {
  const bells = loadBells();
  const diorama = loadDiorama(null, bases);
  // The next Mystery Box, priced the same way the diorama prices it (its save holds the next price).
  const box = prizeBoxStatus(bells.bells);
  const welcome = box.free && !diorama.welcomeClaimed;
  const pill = document.getElementById("bell-pill");
  if (pill) {
    pill.href = box.ready ? "/games/diorama/#box" : "/games/diorama/";
    pill.innerHTML = box.free
      ? `🔔 ${bells.bells} <span class="bell-ready">🎁 FREE!</span>`
      : box.ready
        ? `🔔 ${bells.bells} <span class="bell-ready">🎁 Open!</span>`
        : box.done ? `🔔 ${bells.bells}` : `🔔 ${bells.bells}/${box.cost}`;
  }
  const banner = document.getElementById("diorama-banner");
  if (banner) {
    const pct = box.ready || box.done ? 100 : Math.min(100, Math.round((bells.bells / Math.max(1, box.cost)) * 100));
    const ctaHref = box.ready ? "/games/diorama/#box" : "/games/diorama/";
    const ctaText = welcome
      ? "🎁 Open Welcome Box! (FREE)"
      : box.free
        ? "🎀 Open your FREE Mystery Box!"
        : box.ready
          ? `🎁 Open Prize Box! (${box.cost} 🔔)`
          : "🧱 Build Your Diorama";
    const status = welcome
      ? "A free welcome figurine is waiting in your Prize Box!"
      : box.free
        ? "A free Mystery Box is waiting!"
        : box.ready
          ? `You have ${bells.bells} 🔔. Ready to open a Prize Box!`
          : box.done
            ? `All ${PIECES.length} figurines & ${bases.length} worlds unlocked. Build away!`
            : `${box.need} more 🔔 from any game opens the next Prize Box!`;
    banner.innerHTML = `
      <div class="dio-info">
        <div class="dio-title"><span class="dio-ic" aria-hidden="true">🧱</span><div><b>Voxel Diorama &amp; Prize Box</b><small>${diorama.unlocked.length}/${PIECES.length} figurines · ${diorama.unlockedBases.length}/${bases.length} worlds · 🔔 ${bells.bells}</small></div></div>
        <p class="dio-sub">${status}</p>
        <div class="dio-bar" aria-hidden="true"><i style="width:${pct}%"></i></div>
      </div>
      <div class="dio-actions">
        <a class="dio-cta${box.ready ? " ready" : ""}" href="${ctaHref}">${ctaText}</a>
      </div>
    `;
  }
}
renderDioramaBanner();
fetch("/api/diorama/scenes")
  .then((r) => (r.ok ? r.json() : null))
  .then((j) => { if (Array.isArray(j?.scenes) && j.scenes.length) renderDioramaBanner(mergeBases(DEFAULT_BASES, j.scenes)); })
  .catch(() => {});

// 🔊: the games' own voice (any app's /api/tts works through the hub), or the device voice
let playing;
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-say]");
  if (!b) return;
  const text = b.dataset.say;
  try { playing?.pause(); speechSynthesis?.cancel(); } catch { /* ignore */ }
  try {
    const r = await fetch(`/snap/api/tts?${new URLSearchParams({ text, voice: "", v: "4" })}`);
    if (!r.ok) throw new Error("voice");
    playing = new Audio(URL.createObjectURL(await r.blob()));
    await playing.play();
  } catch { try { speechSynthesis.speak(new SpeechSynthesisUtterance(text)); } catch { /* no voice */ } }
});
jingleOnce("angelio");

// The Games page is its own home-screen app: save it so it opens offline.
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("/games/sw.js", { scope: "/games/" }).catch(() => {});
}
