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
