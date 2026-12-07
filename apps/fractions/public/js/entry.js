// "Type it" questions (type: "enter"): which boxes are filled in, whether they are right, and what they add up to.
// Pure (no DOM), tested in Node.
//
// q.layout is a row of pieces: { k: "txt", v } words, { k: "fr", a, b } a fixed fraction, { k: "num", v } a fixed number,
// { k: "fld", id } a box, { k: "ffr", top, bot } a stacked fraction whose top and bottom are a box id or a fixed number.
// q.mode: "exact" (every box equals q.answer), "value" (the typed fraction equals q.value), "multiple" (a common denominator),
// "sum" (boxes in q.sumIds add up to q.total).

/** The ids of every box in the layout, in reading order. */
export function fieldIds(q) {
  const ids = [];
  for (const it of q.layout) {
    if (it.k === "fld") ids.push(it.id);
    if (it.k === "ffr") for (const x of [it.top, it.bot]) if (typeof x === "string") ids.push(x);
  }
  return ids;
}
const num = (s) => (s === "" || s == null ? NaN : Number(s));

/** The fraction a layout spells out with these boxes: [numerator, denominator], mixed numbers made improper. */
export function fractionOf(q, vals) {
  const f = q.layout.find((it) => it.k === "ffr");
  if (!f) return null;
  const get = (x) => (typeof x === "string" ? num(vals[x]) : x);
  const top = get(f.top), bot = get(f.bot);
  const w = q.layout.find((it) => it.k === "fld" && it.id === "w");
  const whole = w ? num(vals.w) : 0;
  return [whole * bot + top, bot];
}

/** { ok, empty, hint } for what's typed so far. */
export function checkEntry(q, vals) {
  const ids = fieldIds(q);
  if (ids.some((id) => vals[id] == null || vals[id] === "" || vals[id] === ".")) return { ok: false, empty: true, hint: "Fill in every box first." };
  if (q.mode === "value") {
    const f = fractionOf(q, vals);
    const fr = q.layout.find((it) => it.k === "ffr");
    const top = typeof fr.top === "string" ? num(vals[fr.top]) : fr.top;
    const ok = f && f[1] > 0 && Number.isFinite(f[0]) && f[0] * q.value[1] === q.value[0] * f[1] && (!q.proper || top < f[1]);
    return { ok: !!ok, hint: q.hint };
  }
  if (q.mode === "multiple") {
    const c = num(vals.c);
    const ok = c > 0 && c <= (q.maxC ?? 100) && q.divisors.every((d) => c % d === 0);
    return { ok, hint: q.hint };
  }
  if (q.mode === "sum") {
    const parts = q.sumIds.map((id) => num(vals[id]));
    const ok = parts.every((p) => p >= 1) && parts.reduce((a, b) => a + b, 0) === q.total;
    return { ok, hint: q.hint };
  }
  for (const id of Object.keys(q.answer)) {
    if (Math.abs(num(vals[id]) - Number(q.answer[id])) > 1e-9) return { ok: false, hint: q.hints?.[id] ?? q.hint };
  }
  return { ok: true };
}

// ───────── moving between boxes while typing ─────────

/** How many digits a box takes before typing moves on by itself: as many as its answer has. null when there's no
 *  set length (decimals, a common bottom number, the parts of a sum): then only →, Enter, Tab, / or ↓ move on. */
export function boxLength(q, id) {
  if (q.keys === "dec" || q.mode === "multiple" || q.mode === "sum") return null;
  const a = q.answer?.[id];
  return a == null ? null : String(a).length;
}

/** The next box after `id` that is still empty (reading order, then round to the start), or null if all are filled. */
export function nextEmpty(ids, vals, id) {
  const i = ids.indexOf(id);
  for (let s = 1; s < ids.length; s++) {
    const x = ids[(i + s) % ids.length];
    if (!vals[x]) return x;
  }
  return null;
}

/**
 * One key in a "type it" question. Returns the new { vals, focus, fresh, check, moved }: fresh means the next digit
 * replaces what the box holds (after tapping or arrowing onto a filled box); check means Enter with every box filled, or with some typed and this box empty;
 * moved means the cursor jumped to another box by itself (so the screen can show it). check on an empty box lets
 * Check say "type a number in every box first".
 * Keys: "0"–"9", ".", "back", "next" (→ button, Tab, /, ↓, →), "prev" (↑, ←), "enter".
 */
export function typeKey(q, ids, state, k) {
  const vals = { ...state.vals };
  let { focus } = state, fresh = !!state.fresh, check = false, moved = false;
  const dec = q.keys === "dec";
  const cur = vals[focus] ?? "";
  const step = (d) => { focus = ids[(ids.indexOf(focus) + d + ids.length) % ids.length]; fresh = !!vals[focus]; };
  if (k === "back") {
    if (cur) { vals[focus] = cur.slice(0, -1); fresh = false; }
    else if (ids.indexOf(focus) > 0) { // empty box: go back up to the box before and rub out its last digit
      focus = ids[ids.indexOf(focus) - 1];
      vals[focus] = (vals[focus] ?? "").slice(0, -1);
      fresh = false;
    }
  } else if (k === "next" || k === "prev") {
    if (ids.length > 1) step(k === "next" ? 1 : -1);
  } else if (k === "enter") {
    const empty = cur ? nextEmpty(ids, vals, focus) : null;
    if (empty) { focus = empty; fresh = false; }
    else if (ids.some((id) => vals[id])) check = true; // all filled, or this box is empty: Check says what's missing
    // nothing typed yet: Enter does nothing (it was likely the Enter that pressed Next on the question before)
  } else if (k === ".") {
    const base = fresh ? "" : cur;
    if (dec && !base.includes(".")) { vals[focus] = base === "" ? "0." : `${base}.`; fresh = false; }
  } else if (/^[0-9]$/.test(k)) {
    const base = fresh ? "" : cur;
    fresh = false;
    if (base.length < (dec ? 5 : 3)) vals[focus] = base === "0" && !dec ? k : base + k;
    const len = boxLength(q, focus);
    if (len && vals[focus].length >= len) {
      const to = nextEmpty(ids, vals, focus);
      if (to) { focus = to; moved = true; }
    }
  }
  return { vals, focus, fresh, check, moved };
}
