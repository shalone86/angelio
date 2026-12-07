// The card board's DOM (shared by the one-board game and by each lane of a Race): cards are buttons with a back and a face.
import { esc } from "./kit/ui.js";
import { saintById } from "./saints.js";

export const cardSpeech = (card, s) => (card.kind === "saint" ? s.name : `${s.symbolLabel}! ${s.clue}`);

/** (Re)build `boardEl` for game `g`'s cards; returns the Map of card id to button. */
export function renderBoardCards(g, boardEl, portraits) {
  boardEl.replaceChildren();
  const cardEls = new Map();
  const pairs = g.cards.length / 2;
  boardEl.dataset.pairs = String(pairs);
  for (const c of g.cards) {
    const s = saintById(c.saintId);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mcard";
    btn.dataset.id = c.id;
    btn.style.order = String(c.slot);
    if (c.golden) btn.classList.add("golden");
    if (c.faceUp) btn.classList.add("face-up");

    const p = portraits.get(s.id);
    const faceHtml = c.kind === "saint"
      ? `<img class="saint-vox" src="${p?.frames?.[0] ?? ""}" data-saint="${s.id}" data-frame="0" alt="${esc(s.name)}" draggable="false">
         <span class="card-name">${esc(s.short)}</span>
         <span class="card-badge">${c.golden ? "✨" : ""}</span>`
      : `${p?.signUrl
          ? `<img class="sign-vox" src="${p.signUrl}" alt="${esc(s.symbolLabel)}" draggable="false">`
          : `<span class="symbol-medallion" aria-hidden="true">${s.symbol}</span>`}
         <span class="card-name">${esc(s.symbolLabel)}</span>
         <span class="card-badge">${c.golden ? "✨" : "Sign"}</span>`;

    btn.innerHTML = `
      <span class="mcard-inner">
        <span class="mcard-face mcard-back" aria-hidden="true">
          <span class="back-cross">✝</span>
          <span class="back-swap" hidden>💨</span>
        </span>
        <span class="mcard-face mcard-front" style="--card-bg:${esc(s.cardBg)}">
          ${faceHtml}
        </span>
      </span>`;
    btn.setAttribute("aria-label", c.faceUp ? cardSpeech(c, s) : "Hidden saint card");
    boardEl.append(btn);
    cardEls.set(c.id, btn);
  }
  return cardEls;
}

export function syncBoardCards(g, cardEls) {
  for (const c of g.cards) {
    const el = cardEls.get(c.id);
    if (!el) continue;
    const s = saintById(c.saintId);
    el.classList.toggle("face-up", c.faceUp || c.matched);
    el.classList.toggle("matched", c.matched);
    el.classList.toggle("hinted", c.hinted);
    el.classList.toggle("swapped", c.swapped && !c.matched);
    const swapTag = el.querySelector(".back-swap");
    if (swapTag) swapTag.hidden = !c.swapped || c.matched;
    el.disabled = c.matched;
    el.setAttribute("aria-label", c.faceUp || c.matched ? cardSpeech(c, s) : "Hidden saint card");
  }
}

/** Keep each face-up saint's little voxel animation moving (the frames baked in portraits.js). */
export function animatePortraits(g, cardEls, portraits, sec) {
  for (const c of g.cards) {
    if ((!c.faceUp && !c.matched) || c.kind !== "saint") continue;
    const p = portraits.get(c.saintId);
    if (!p || p.frames.length < 2) continue;
    const k = Math.floor(sec * p.fps) % p.frames.length;
    const img = cardEls.get(c.id)?.querySelector(".saint-vox");
    if (img && img.dataset.frame !== String(k)) { img.dataset.frame = String(k); img.src = p.frames[k]; }
  }
}
