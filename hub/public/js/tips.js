// Tips for grown-ups: one small line on a screen they're already looking at, where the need shows up, shown a few
// times and then gone for good (or sooner, with its ✕). Keeps the pages simple: nothing to read until it's useful.
// Counts are per device, in localStorage "angelio:tips": { [id]: times the spot was seen } (-1 = closed with ✕).
//
//   if (takeTip(localStorage, "today-builder")) html += tipHtml("today-builder", "Want to pick the lessons yourself? …");
//   …then wireTips(container, localStorage) after the HTML is on the page, for the ✕ buttons.

export const TIP_KEY = "angelio:tips";
/** How many times a tip shows before it's gone. */
export const TIP_TIMES = 3;

function counts(store) {
  try { const c = JSON.parse(store?.getItem(TIP_KEY) ?? "null"); return c && typeof c === "object" && !Array.isArray(c) ? c : {}; } catch { return {}; }
}
function save(store, c) { try { store?.setItem(TIP_KEY, JSON.stringify(c)); } catch { /* storage full or blocked */ } }

/**
 * The spot for a tip was just seen: should the tip show? Counts this time.
 * after: skip the first few times (a tip for the second visit uses after: 1); times: how many times it shows.
 */
export function takeTip(store, id, { times = TIP_TIMES, after = 0 } = {}) {
  if (!store) return false;
  const c = counts(store);
  const seen = Number.isFinite(c[id]) ? c[id] : 0;
  if (seen < 0 || seen >= after + times) return false;
  c[id] = seen + 1;
  save(store, c);
  return seen + 1 > after;
}

/** The ✕: never show this tip again on this device. */
export function closeTip(store, id) {
  const c = counts(store);
  c[id] = -1;
  save(store, c);
}

/** Has this tip had its turn (shown its times, or closed)? */
export function tipDone(store, id, { times = TIP_TIMES, after = 0 } = {}) {
  const seen = counts(store)[id];
  return seen === -1 || (Number.isFinite(seen) && seen >= after + times);
}

/** A tip line: html is trusted markup written in the page's code (never a kid's or a visitor's words). */
export const tipHtml = (id, html) =>
  `<p class="tip" data-tip="${id}" role="note"><span class="tip-em" aria-hidden="true">💡</span><span class="tip-text">${html}</span><button type="button" class="tip-x" data-tip-close aria-label="Hide this tip">✕</button></p>`;

/** Wire the ✕ on every tip inside root. */
export function wireTips(root, store) {
  root?.querySelectorAll?.("[data-tip]").forEach((el) => {
    const x = el.querySelector("[data-tip-close]");
    if (x) x.onclick = () => { closeTip(store, el.dataset.tip); el.remove(); };
  });
}
