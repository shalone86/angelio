// How Grammar's lines are said: "St. Mary" is "Saint Mary" (and stays one sentence), "add -es" is "add E S", an arrow is "becomes".
// Every file here speaks through these two, so what's recorded (tools/host-voices/say-grammar.mjs) and what's said are the same words.
import { speak as kitSpeak } from "./kit/tts.js";
import { say as kitSay } from "./kit/ui.js";

const FULL = { Mr: "Mister", Mrs: "Missus", Dr: "Doctor", St: "Saint", Fr: "Father", Sr: "Sister" };
const SHORT = "Mr|Mrs|Dr|St|Ave|Rd|Jan|Feb|Mar|Apr|Aug|Sept|Sep|Oct|Nov|Dec|Mon|Tues|Tue|Wed|Thurs|Thu|Fri|Sat|Sun"; // taught in "short forms": spelled, so the voice doesn't give the word away
const spellOut = (w) => `${[...w.toUpperCase()].join(", ")}, with a period`;
export const aloud = (text) => String(text ?? "")
  .replace(new RegExp(`"(${SHORT})\\."(?=(\\W*))`, "g"), (_, a, after) => `${spellOut(a)}${/^ /.test(after) ? "," : ""}`)
  .replace(new RegExp(`^((?:Not quite! |I'll give you the answer! )?)(${SHORT})\\. is the short`), (_, a, w) => `${a}${spellOut(w)}, is the short`)
  .replace(/(ends with a period): \S+$/, "$1.").replace(/ \([.?!,]\)/g, "")
  .replace(/\b(Mr|Mrs|Dr|St|Fr|Sr)\. (?=[A-Z])/g, (_, a) => `${FULL[a]} `)
  .replace(/(^|[\s("“'])-([a-z]{1,3})\b/g, (_, a, end) => `${a}${[...end.toUpperCase()].join(" ")}`)
  .replace(/\s*→\s*/g, " becomes ").replace(/\b([Hh])e \/ she \/ it\b/g, "$1e, she, or it");
export const speak = (text, opts) => kitSpeak(aloud(text), opts);
export const say = (bubble, html, opts = {}) => kitSay(bubble, html, { ...opts, spokenOverride: aloud(opts.spokenOverride ?? html) });

const MARK_NAMES = { ".": "a period", "?": "a question mark", "!": "an exclamation point", ",": "a comma" };
/** What the speaker beside a choice says: a mark by its name, a title without its stars. Choices that sound alike (only a comma, a capital or
 * a space is different) all say the right one, so the speaker reads the sentence and doesn't give the answer away. */
export const choiceSaid = (c, { choices = [], answer = c } = {}) => MARK_NAMES[c] ?? (SHORT.split("|").includes(String(c).replace(/\.$/, "")) && /\.$/.test(c) ? spellOut(String(c).slice(0, -1)) : null) ?? String(bare(c) && bare(c) === bare(answer) && choices.filter((d) => bare(d) === bare(c)).length > 1 ? answer : c).replace(/\*/g, "");
const escAttr = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
/** A choice with a speaker beside it, for kids who don't read yet. wireHear(root) makes the speakers work. */
export const withHear = (c, button, q) => { const said = escAttr(choiceSaid(c, q)); return `<div class="hear-row">${button}<button type="button" class="hear-choice" data-hear-choice="${said}" data-own-sound aria-label="Hear ${said}">🔊</button></div>`; };
export const wireHear = (root) => root.querySelectorAll("[data-hear-choice]").forEach((b) => { b.onclick = () => speak(b.dataset.hearChoice, { force: true }); });
const bare = (c) => String(c).toLowerCase().replace(/[^a-z0-9]/g, "");
/** The choices as a question. Choices that sound the same (only a comma or a capital is different) aren't read: the child looks at them. */
export function askChoices(choices) {
  if (choices.every((c) => MARK_NAMES[c])) return `Is it ${orList(choices.map((c) => MARK_NAMES[c]))}?`;
  if (choices.some((c, i) => choices.findIndex((d) => bare(d) === bare(c)) !== i)) return "Look closely at each one!";
  const plain = choices.map((c) => String(c).replace(/\*/g, "").replace(/[.!?]$/, ""));
  if (plain.some((c) => /[,.!?]/.test(c) || c.split(" ").length > 5)) return `${plain.map((c, i) => (i ? `Or, ${c}` : c)).join(". ")}?`; // whole sentences: one at a time
  return `Is it ${orList(plain)}?`;
}
const orList = (list) => `${list.slice(0, -1).join(", ")}, or ${list[list.length - 1]}`;
