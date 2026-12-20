// Studio drafts: when the saved copy changed somewhere else, put his unsaved edits on top of the new copy instead
// of throwing them away. Item by item (by id, or by key for maps). DOM-free, shared by studio.js, reading.js, fluency.js.
// spec: { lists: ["lessons", …] (arrays of items with an id), maps: ["words", …] (objects keyed by word) }

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const nameOf = (it, id) => (it && typeof it === "object" && (it.title || it.name)) || id;

function mergeItems(base, draft, fresh, label, out, isList) {
  const toMap = (x) => (isList ? new Map((x ?? []).map((it) => [it.id, it])) : new Map(Object.entries(x ?? {})));
  const B = toMap(base), D = toMap(draft), F = toMap(fresh);
  const result = new Map(F);
  for (const id of new Set([...B.keys(), ...D.keys()])) {
    const inD = D.has(id), inB = B.has(id);
    if (inD && inB && same(D.get(id), B.get(id))) continue; // he didn't touch it
    if (!inD && !inB) continue;
    const mine = inD ? D.get(id) : undefined;
    const theirs = F.has(id) ? F.get(id) : undefined;
    const freshChanged = F.has(id) !== inB || (inB && !same(F.get(id), B.get(id)));
    if (freshChanged) {
      if (inD === F.has(id) && same(mine, theirs)) continue; // both made the same change
      out.conflicts.push(`${label}: ${nameOf(inD ? mine : B.get(id), id)}`);
      continue;
    }
    if (!inD) result.delete(id); else result.set(id, mine); // keeps fresh order; new ones go at the end
    out.kept++;
  }
  return isList ? [...result.values()] : Object.fromEntries(result);
}

/** Three-way merge. Returns { merged, kept, conflicts: ["lessons: Title", …] }. Keys outside spec come from fresh. */
export function mergeDraft(baseLib, draft, fresh, spec) {
  const out = { kept: 0, conflicts: [] };
  const merged = JSON.parse(JSON.stringify(fresh));
  for (const k of spec.lists ?? []) merged[k] = mergeItems(baseLib?.[k], draft?.[k], fresh?.[k], k, out, true);
  for (const k of spec.maps ?? []) merged[k] = mergeItems(baseLib?.[k], draft?.[k], fresh?.[k], k, out, false);
  out.merged = merged;
  return out;
}

/** What to do with a stored draft `d` ({ base, baseLib, <field>, notes }) when the page loads the fresh copy.
 *  Returns { action: "none" | "same" | "merge" | "ask-old", ... }:
 *  none: no draft or nothing worth keeping · same: draft is for this very copy (page asks "keep working?")
 *  merge: { merged, kept, conflicts } to show · ask-old: draft has no baseLib (old draft). */
export function reconcileDraft(d, version, fresh, field, spec) {
  if (!d || typeof d !== "object" || !d[field]) return { action: "none" };
  if (d.base === version) return same(d[field], fresh) ? { action: "none" } : { action: "same" };
  if (!d.baseLib) return same(d[field], fresh) ? { action: "none" } : { action: "ask-old" };
  const m = mergeDraft(d.baseLib, d[field], fresh, spec);
  if (!m.kept && !m.conflicts.length) return { action: "none" };
  return { action: "merge", ...m };
}

/** The words he sees after a merge. */
export function mergeMessage({ kept, conflicts }) {
  let t = `The library was changed somewhere else (for example a lesson was sent). Your unsaved changes were put on top of the new copy: ${kept} kept.`;
  if (conflicts.length) t += `\n\nThese could not be kept, because they were also changed somewhere else (the new copy was used):\n- ${conflicts.join("\n- ")}`;
  return t;
}
export const OLD_DRAFT_QUESTION = "You have unsaved changes from before the library changed. Keep working on them? (Saving will replace what changed elsewhere.)";

let cache = { s: null, o: null };
/** The JSON to store as a draft: his work (`field`) plus the saved copy it was based on (baseLib), for the merge later. */
export function draftJson(version, savedStr, field, value, notes) {
  if (cache.s !== savedStr) cache = { s: savedStr, o: JSON.parse(savedStr) };
  return JSON.stringify({ base: version, baseLib: cache.o, [field]: value, notes });
}

/** Loads the stored draft onto the fresh copy. `ask(text)` is confirm, `tell(text)` is alert. Returns { value, notes } to use, or null.
 *  A non-empty draft is never deleted: it is merged, kept, or moved to `${draftKey}:old`. */
export function loadDraft(storage, draftKey, version, fresh, field, spec, ask, tell) {
  const raw = storage.getItem(draftKey);
  let d = null;
  try { d = JSON.parse(raw || "null"); } catch { d = null; }
  if (raw && !d) { storage.setItem(draftKey + ":old", raw); storage.removeItem(draftKey); return null; }
  const r = reconcileDraft(d, version, fresh, field, spec);
  if (r.action === "none") { if (d && d.base !== version) storage.removeItem(draftKey); return null; } // identical to the new copy: nothing to lose
  if (r.action === "same") return ask("You have changes that weren't saved yet. Keep working on them?") ? { value: d[field], notes: d.notes ?? [] } : null;
  if (r.action === "ask-old") {
    if (ask(OLD_DRAFT_QUESTION)) return { value: d[field], notes: d.notes ?? [] };
    storage.setItem(draftKey + ":old", raw); storage.removeItem(draftKey); return null;
  }
  if (r.conflicts.length) storage.setItem(draftKey + ":old", raw); // his own versions of the clashing items stay on this device
  tell(mergeMessage(r));
  return { value: r.merged, notes: d.notes ?? [] };
}
