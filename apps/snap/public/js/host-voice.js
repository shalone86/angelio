// Each topic's animal reads its own lessons: recordings made ahead on the Mac (tools/host-voice.mjs) in said/<animal>/<id>.m4a.
// A line with no recording is read by the usual voice, so a new line never goes silent.
import { lineId, setHostLines } from "./kit/tts.js";
import { HOST_LINES, HOST_VERSION } from "./host-lines.js";
import "./host-bob.js";

export const READERS = { numbers: "bear", shapes: "cat", colors: "rabbit", patterns: "songbird", compare: "elephant", twenty: "sheep", estimate: "squirrel" };
const LONE = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/** The words alone, so "Great job!" and "great job." are one recording, and a counted "3" is "three". */
export const hostKey = (text) => {
  const t = String(text ?? "").toLowerCase().replace(/\s+/g, " ").trim().replace(/[.!?…:,\s]+$/, "");
  return (/^\d+$/.test(t) && LONE[t]) || t; // only a number: LONE["at"] is a function
};
export const hostId = (text) => lineId(hostKey(text));

const NAME = "red|blue|green|yellow|orange|purple|circle|square|triangle|star|heart|diamond|oval|rectangle|big|small";
const RUN = new RegExp(`^(say it out loud: )?((?:${NAME})(?:,? (?:${NAME}))+)(?:[….!]* (what comes next))?$`);
const HAVE = Object.fromEntries(Object.entries(HOST_LINES).map(([k, v]) => [k, new Set(v.split(" "))]));
/** What an animal plays for a sentence: its recording, or a pattern's words one by one ("red, blue, red, blue"); null if it can't. */
export function hostPieces(who, sentence) {
  const clip = (t) => { const id = hostId(t); return HAVE[who]?.has(id.slice(5)) ? { clip: new URL(`../said/${who}/${id}.m4a?v=${HOST_VERSION}`, import.meta.url).href, text: t, host: true } : null; };
  const one = clip(sentence);
  if (one) return [one];
  const m = hostKey(sentence).match(RUN);
  if (!m) return null;
  const out = m[1] ? [clip("Say it out loud"), { pause: 200 }] : [];
  for (const group of m[2].split(", ")) { for (const w of group.split(" ")) out.push(clip(w)); out.push({ pause: 160 }); }
  if (m[3]) out.push({ pause: 250 }, clip("What comes next?")); else out.pop();
  return out.every(Boolean) ? out : null;
}
/** Who reads from now on: a topic's animal, or the usual voice (no topic). */
export function hostReads(topic) { const who = READERS[topic]; setHostLines(who ? (s) => hostPieces(who, s) : null); }
