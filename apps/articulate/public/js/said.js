// Words and sentences recorded ahead in the owner's wife's voice (Mom) or his (Dad), so most of what the cards say doesn't need the live
// voice: apps/articulate/public/said/<f|m>/<line id>.m4a, listed in host-lines.js (tools/main-voice.mjs articulate makes both). A sound
// or a lone letter is never read by a copied voice: a tip that has one plays the person's own recording of that sound there (tools/host-voices/record-tips.py). Whose voice: the pick on angelio.org's home page ("angelio:voice"), Mom until somebody picks.
import { HOST_LINES, HOST_VERSION } from "./host-lines.js";

export const splitSentences = (s) => { const out = []; let from = 0; for (const m of s.matchAll(/[.!?]\s+/g)) { out.push(s.slice(from, m.index + 1)); from = m.index + m[0].length; } out.push(s.slice(from)); return out; };
/** The words alone ("Ship." and "ship" are one recording); a capital matters only for a word like Polish, which has its own entry. */
export const saidKey = (t) => String(t ?? "").replace(/\s+/g, " ").trim().replace(/[.!?…:,\s]+$/, "").toLowerCase();
/** The same short hash as lineId in kit/tts.js. */
export function saidId(text) {
  let h = 0x811c9dc5;
  for (const ch of text) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(36);
}
let lists = Object.fromEntries(Object.entries(HOST_LINES).map(([who, ids]) => [who, new Set(ids.split(" "))]));
/** For tests. */
export function setSaid(l) { lists = Object.fromEntries(Object.entries(l).map(([who, ids]) => [who, new Set(ids.split(" "))])); }
/** The recordings that say this text, one a sentence, all in one person's voice; null when a part of it isn't recorded, or the learner picked another voice. */
export function saidUrls(text, who = "f") {
  if (who === "robot") return null;
  const whole = saidId(saidKey(text)), parts = splitSentences(String(text ?? "")).filter((s) => saidKey(s)).map((s) => saidId(saidKey(s)));
  for (const w of new Set([who, "f", "m"])) {
    const have = lists[w];
    if (!have) continue;
    const ids = have.has(whole) ? [whole] : parts.length && parts.every((id) => have.has(id)) ? parts : null;
    if (ids) return ids.map((id) => `said/${w}/line-${id}.m4a?v=${HOST_VERSION}`);
  }
  return null;
}
