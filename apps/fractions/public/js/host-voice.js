// A learning app's animals read their own lessons, each its own grade: recordings made ahead on the Mac (tools/host-voice.mjs)
// in said/<animal>/<id>.m4a. A line with no recording is read by the usual voice, so a new line never goes silent.
// Copied to js/host-voice.js in the apps that have hosts (tools/kit-sync.mjs HOST_APPS; PreK Math has its own, by topic).
import { lineId, setHostLines } from "./kit/tts.js";
import { HOST_LINES, HOST_VERSION } from "./host-lines.js";
import { HOSTS } from "./things.js";

const LONE = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** The words alone, so "Great job!" and "great job." are one recording, a counted "3" is "three", and a 💡 in front doesn't matter. */
export const hostKey = (text) => {
  const t = String(text ?? "").toLowerCase().replace(/\s?°/g, " degrees").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim().replace(/[.!?…:,\s]+$/, "");
  return LONE[t] ?? t;
};
export const hostId = (text) => lineId(hostKey(text));

const HAVE = Object.fromEntries(Object.entries(HOST_LINES).map(([k, v]) => [k, new Set(v.split(" "))]));
/** What an animal plays for a sentence: its recording, or null if it has none. */
export function hostPieces(who, sentence) {
  const id = hostId(sentence);
  return HAVE[who]?.has(id.slice(5)) ? [{ clip: new URL(`../said/${who}/${id}.m4a?v=${HOST_VERSION}`, import.meta.url).href, text: sentence }] : null;
}
/** Who reads from now on: a grade's animal, or the usual voice (no grade). */
export function hostReads(grade) { const who = HOSTS[grade]; setHostLines(who ? (s) => hostPieces(who, s) : null); }

/**
 * A lesson's questions, fresh each time but all recorded: make(1) … make(count) are its rounds, and each question comes from any of them
 * (the first from round 3, the second from round 1 …), so four rounds of eight questions give thousands of lessons. A question's place goes
 * through all its rounds before one comes again, and no lesson asks the same thing twice when it can help it.
 */
export function mixRounds(id, count, make) {
  if (globalThis.__angelioRound) return make(globalThis.__angelioRound); // tools/host-voices/collect-app.cjs plays one round at a time
  const key = `angelio:rounds:${id}`, rounds = Array.from({ length: count }, (_, i) => make(i + 1)), what = (q) => JSON.stringify([q.say ?? q.prompt ?? q.q, q.answer]);
  let saved = {}, best = null;
  try { saved = JSON.parse(localStorage.getItem(key)) ?? {}; } catch { /* storage blocked, or never played */ }
  for (let t = 0; t < 40 && best?.twice !== 0; t++) {
    const asked = new Set(), used = {};
    const out = rounds[0].map((_, slot) => {
      const order = rounds.map((_, r) => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
      let gone = Array.isArray(saved[slot]) ? saved[slot] : [];
      if (gone.length >= count) gone = gone.slice(-1); // all seen: start again, but not with the last one
      const fresh = order.filter((r) => !gone.includes(r)), isNew = (r) => !asked.has(what(rounds[r][slot]));
      const r = fresh.find(isNew) ?? order.find(isNew) ?? fresh[0] ?? order[0];
      used[slot] = [...gone.filter((x) => x !== r), r];
      asked.add(what(rounds[r][slot]));
      return rounds[r][slot];
    });
    const twice = out.length - asked.size;
    if (!best || twice < best.twice) best = { out, used, twice };
  }
  try { localStorage.setItem(key, JSON.stringify(best.used)); } catch { /* storage blocked */ }
  return best.out;
}
