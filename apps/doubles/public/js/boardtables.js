// The times-table strategy board (tables.js): a bead array cut into the same parts as the words, e.g. 9 × 7 is
// 9 rows of 7 plus one row that goes away. Like every board here it is worked by tapping: a tap only marks a part
// (so the kid keeps their place) and never shows a total. Only the Watch demo and the reveal after an answer mark all parts.

import { el, sfx } from "./kit/index.js";

/** One part of the array as dots: rows × cols, drawn small so 12 × 12 still fits a phone. */
function dotsSvg(rows, cols) {
  const pitch = cols >= 11 ? 11 : cols >= 8 ? 12 : 14, r = pitch * 0.38;
  const w = cols * pitch, h = rows * pitch;
  let dots = "";
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) dots += `<circle cx="${x * pitch + pitch / 2}" cy="${y * pitch + pitch / 2}" r="${r.toFixed(1)}"/>`;
  return `<svg class="tb-dots" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${dots}</svg>`;
}

/** Draws q's board into visualCard and its equation into eqBar. */
export function renderTablesBoard(q, { visualCard, eqBar, stageEl, fillEquationSlots }) {
  const card = el("div", { class: "u-board tb-board" });
  visualCard.append(card);
  const marks = [];
  const markable = (btn) => {
    btn.onclick = () => { sfx.pop(); btn.classList.toggle("counted"); };
    marks.push(btn);
    return btn;
  };
  const eq = (a, b) => `<span class="eq-token">${a}</span><span class="eq-op">×</span><span class="eq-token">${b}</span><span class="eq-op">=</span><span class="empty-box">?</span>`;

  if (q.zero) {
    const { a, b } = q.zero;
    card.append(el("div", { class: "pile-title", html: `<b>${a}</b> ${a === 1 ? "group" : "groups"} of <b>${b}</b>` }));
    const grid = el("div", { class: "tb-groups" });
    if (a === 0) grid.append(el("div", { class: "tb-none", text: "No groups at all!" }));
    for (let i = 0; i < a; i++) {
      const dots = b === 0 ? `<span class="tb-empty">empty</span>` : dotsSvg(Math.ceil(b / 5), Math.min(b, 5));
      grid.append(markable(el("button", { class: "tb-group tb-role-known", "aria-label": `group of ${b}`, html: dots })));
    }
    card.append(grid, el("div", { class: "board-sub-caption", text: q.tapWhat }));
    eqBar.innerHTML = eq(a, b);
  } else {
    card.append(el("div", { class: "pile-title", html: `<b>${q.t}</b> groups of <b>${q.n}</b>` }));
    const array = el("div", { class: "tb-array" });
    q.parts.forEach((p) => {
      array.append(markable(el("button", {
        class: `tb-part tb-role-${p.role}`,
        "aria-label": `${p.label}`,
        html: `${dotsSvg(p.rows, q.n)}<span class="tb-label">${p.label}</span><span class="tb-check">✓</span>`,
      })));
    });
    card.append(array, el("div", { class: "board-sub-caption", text: "Tap each part as you think about it!" }));
    eqBar.innerHTML = eq(q.t, q.n);
  }

  stageEl.animateVisualStep = () => marks.forEach((b) => b.classList.add("counted"));
  stageEl.revealSolution = () => { stageEl.animateVisualStep(); fillEquationSlots(); };
}
