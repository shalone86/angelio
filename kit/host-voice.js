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

/** A lesson has a set of question rounds, all recorded, that take turns: 1, 2 … count, then 1 again. This is the next one. */
export function nextRound(id, count) {
  const key = `angelio:round:${id}`;
  let n = 1;
  try { n = (Number(localStorage.getItem(key)) || 0) % count + 1; localStorage.setItem(key, n); } catch { n = 1 + Math.floor(Math.random() * count); /* storage blocked */ }
  return n;
}
