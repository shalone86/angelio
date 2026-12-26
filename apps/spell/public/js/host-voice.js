// A learning app's animals read their own lessons, each its own grade: recordings made ahead on the Mac (tools/host-voice.mjs)
// in said/<animal>/<id>.m4a. A line with no recording is read by the usual voice, so a new line never goes silent.
// Copied to js/host-voice.js in the apps that have hosts (tools/kit-sync.mjs HOST_APPS; PreK Math has its own, by topic).
import { lineId, nameClips, setHostLines } from "./kit/tts.js";
import { HOST_LINES, HOST_VERSION } from "./host-lines.js";
import { HOSTS } from "./things.js";
import "./host-bob.js";
import { settings, setSetting } from "./kit/store.js";

const LONE = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** The words alone, so "Great job!" and "great job." are one recording, a counted "3" is "three", and a 💡 in front doesn't matter. */
export const hostKey = (text) => {
  const t = String(text ?? "").toLowerCase().replace(/\s?°/g, " degrees").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim().replace(/[.!?…:,\s]+$/, "");
  return (/^\d+$/.test(t) && LONE[t]) || t; // only a number: LONE["at"] is a function
};
export const hostId = (text) => lineId(hostKey(text));

const HAVE = Object.fromEntries(Object.entries(HOST_LINES).map(([k, v]) => [k, new Set(v.split(" "))]));
const piece = (who, text) => { const id = hostId(text); return HAVE[who]?.has(id.slice(5)) ? { clip: new URL(`../said/${who}/${id}.m4a?v=${HOST_VERSION}`, import.meta.url).href, text, host: true } : null; };
// A letter's name is Mom's or Dad's ("Big B, little b.", "C, h says"), and the host says the words around it, once they have recorded every
// letter in the line and the host has those words; until then the host says the whole line. A long rule ("change the y to i") stays in one breath.
const LETTER = /(^|[^\p{L}\p{N}'’.-])([A-Za-z](?:,? [A-Za-z](?![\p{L}\p{N}'’-]))*)(?![\p{L}\p{N}'’-])/gu;
const LETTER_LINE = /^(?:big [a-z], little [a-z]|find (?:big|little) [a-z]|(?:and |the letter )?q always comes with its friend u|(?:the letter )?[a-z](?:, [a-z])*(?: together)? says?|[a-z] is a (?:vowel|consonant)|in the middle: [a-z]|they are called vowels: [a-z, ]+)$/;
/** A line that is about a letter's name, in parts: "Find big B." → [{ text: "Find big" }, { letters: ["b"] }]; null for any other line. */
export function letterParts(sentence) {
  const s = String(sentence ?? "").trim();
  if (!LETTER_LINE.test(hostKey(s))) return null;
  const out = [], words = (t) => { t = t.replace(/^[\s,.!?]+|[\s,.!?]+$/g, ""); if (t) out.push({ text: t }); };
  let last = 0;
  for (const m of s.matchAll(LETTER)) {
    if (/\bis\s*$/.test(s.slice(0, m.index + m[1].length))) continue; // "b is a consonant": this one is only the word "a"
    words(s.slice(last, m.index + m[1].length)); out.push({ letters: m[2].toLowerCase().match(/[a-z]/g) }); last = m.index + m[0].length;
  }
  words(s.slice(last));
  return out;
}
const LETTER_GAP = 120;
function withNames(who, sentence) {
  const parts = letterParts(sentence)?.map((p) => (p.letters ? nameClips(p.letters)?.map((clip, i) => ({ clip, text: p.letters[i] })) : piece(who, p.text)));
  return parts?.every(Boolean) ? parts.flat().flatMap((p, i) => (i ? [{ pause: LETTER_GAP }, p] : [p])) : null;
}
/** What an animal plays for a sentence: its recording, or null if it has none. */
export function hostPieces(who, sentence) {
  const whole = withNames(who, sentence) ?? piece(who, sentence);
  return whole && [whole].flat();
}
/** A child who knows the usual voice wonders who is talking, so each host says who it is, once: the first time it reads to that child. */
export const helloLine = (who) => `Hi! I'm ${who.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")}, and I'll be helping you today!`;
function hello(who) {
  const met = settings().metHosts ?? {}, said = met[who] ? null : hostPieces(who, helloLine(who));
  if (said) setSetting("metHosts", { ...met, [who]: 1 });
  return said;
}
/** Who reads from now on: a grade's animal, or the usual voice (no grade). */
export function hostReads(grade) { const who = HOSTS[grade]; setHostLines(who ? (s) => hostPieces(who, s) : null, () => hello(who)); }

/**
 * A lesson's questions, fresh each time but all recorded: make(1) … make(count) are its rounds, and each question comes from any of them
 * (the first from round 3, the second from round 1 …), so four rounds of eight questions give thousands of lessons. A question's place goes
 * through all its rounds before one comes again, and no lesson asks the same thing twice when it can help it.
 */
export function mixRounds(id, count, make) {
  if (globalThis.__angelioRound) return make(globalThis.__angelioRound); // tools/host-voices/collect-app.cjs plays one round at a time
  const key = `angelio:rounds:${id}`, rounds = Array.from({ length: count }, (_, i) => make(i + 1)), what = (q) => JSON.stringify([q.say ?? q.prompt ?? q.q ?? q.instruction ?? q, q.answer]);
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key)) ?? {}; } catch { /* storage blocked, or never played */ }
  const slots = rounds[0].map((_, slot) => {
    const order = rounds.map((_, r) => [Math.random(), r]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    let gone = Array.isArray(saved[slot]) ? saved[slot] : [];
    if (gone.length >= count) gone = gone.slice(-1); // all seen: start again, but not with the last one
    return { gone, order: [...order.filter((r) => !gone.includes(r)), ...order.filter((r) => gone.includes(r))] }; // new ones first
  });
  // Each place takes its first choice that nobody has asked; if all of its are taken, a place that has another choice moves over.
  const by = new Map(), pick = [];
  const take = (slot, tried) => slots[slot].order.some((r) => !by.has(what(rounds[r][slot])) && set(slot, r))
    || slots[slot].order.some((r) => { const q = what(rounds[r][slot]); return !tried.has(q) && take(by.get(q), tried.add(q)) && set(slot, r); });
  const set = (slot, r) => { by.set(what(rounds[r][slot]), slot); pick[slot] = r; return true; };
  slots.forEach((_, slot) => { if (!take(slot, new Set())) pick[slot] = slots[slot].order[0]; });
  try { localStorage.setItem(key, JSON.stringify(Object.fromEntries(slots.map(({ gone }, slot) => [slot, [...gone.filter((x) => x !== pick[slot]), pick[slot]]])))); } catch { /* storage blocked */ }
  return pick.map((r, slot) => rounds[r][slot]);
}
