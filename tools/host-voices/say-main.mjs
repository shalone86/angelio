// Every line the main Angelio voice says, in place of Cloudflare's live voice: the home pages' greetings, the shared buttons, stickers and surprises,
// and the games. Writes lines-main.json, { app: [sentences] } ("kit" is what every app shares), and prints the lines with blanks (`${…}`) still to spell out.
// Run: node tools/host-voices/say-main.mjs. Whole sentences written in an app's code count, so a few that are only shown get in too.
import fs from "node:fs";
const ROOT = new URL("../../", import.meta.url), read = (p) => fs.readFileSync(new URL(p, ROOT), "utf8");
const { splitSentences } = await import(new URL("kit/tts.js", ROOT)), { hostKey } = await import(new URL("apps/read/public/js/host-voice.js", ROOT)), { spoken } = await import(new URL("kit/speech.js", ROOT)), { keepGoingLines } = await import(new URL("kit/today.js", ROOT));
const GAMES = ["belltower", "candles", "garden", "kitchen", "match", "porter", "procession", "usher"], LEARN = ["snap", "fractions", "maps", "measure", "doubles", "grammar", "regroup", "letters", "read", "spell", "write"];
const clean = (t) => t.replace(/\\n/g, " ").replace(/\\(["'`])/g, "$1").replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/<[^>]+>/g, "").replace(/[\p{So}\ufe0f\u200d]/gu, " ").replace(/\s+/g, " ").trim();
const blanks = {};
function literals(where, src) {
  // shown, never spoken: descriptions beside a "say", song words and credits, badges, and bubbles that ask for no voice
  src = src.split("\n").filter((l) => !/speakText: false/.test(l)).join("\n").replace(/\b(?:blurb|credit|check|note|label|badge|w|t|title|html|alt|aria): ?(?:"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, "");
  const out = [], code = src.replace(/^\s*(?:\/\/|\*|\/\*).*$/gm, "").replace(/\s\/\/ .*$/gm, "");
  for (const m of code.matchAll(/"((?:[^"\\\n]|\\.){0,500})"|`((?:[^`\\]|\\.){0,900})`/g)) {
    const raw = m[1] ?? m[2], t = clean(raw);
    if (!/^[\p{Lu}“"'¡(]/u.test(t) || !/[.!?…]["”)]?$/.test(t) || !/\p{Ll}{2}/u.test(t) || /\p{L}- |_ _|_ /u.test(t) || /[{}=;]|https?:|\.\w+\(|^\(|^No backend|^Cloudflare|^RRR/.test(t.replace(/\$\{[^}]*\}/g, "X"))) continue;
    if (raw.includes("${")) (blanks[where] ??= new Set()).add(t); else out.push(t);
  }
  return out;
}
const L = {}, seen = new Set(), add = (app, ts) => { for (const t of ts) for (const s of splitSentences(spoken(t)).map((x) => x.trim())) if (/\p{L}/u.test(s) && !seen.has(hostKey(s))) { seen.add(hostKey(s)); (L[app] ??= []).push(s); } };
add("kit", fs.readdirSync(new URL("kit/", ROOT)).filter((f) => f.endsWith(".js") && !/^(?:arcade-music|music|sync(?!-banner)|kids|codes|store|host-|error|stickers|content)/.test(f)).flatMap((f) => literals("kit", read(`kit/${f}`))));
for (const a of GAMES) add(a, fs.readdirSync(new URL(`apps/${a}/public/js/`, ROOT)).filter((f) => f.endsWith(".js") && f !== "worker.js").flatMap((f) => literals(a, read(`apps/${a}/public/js/${f}`))));
// said, but built in ways the search can't read
add("kit", ["You did it! You got a new sticker!", "Great!", "Correct!", "Great counting!", "Super snapping!", "Super trading!", "Here's the answer.", "Now it's your turn!", "Ten ones make one ten. It moves to the left!"]);
add("garden", ["Guard your crops together!"]); add("usher", ["Two monastery gates.", "Each of you has your own gate and your own porter.", "Blue keeps the left gate, Red keeps the right gate."]); add("kitchen", ["Fill the Food Bank orders together!", "First, wash your hands!", "Make each dish before the guests get hungry.", "Work together and make each dish before the guests get hungry.",
  ...["sisters", "brothers", "cooks"].flatMap((h) => [`The ${h} are cooking the parish dinner tonight!`, `The ${h} are making the parish dinner tonight!`])]);
// lines with a changing name in them, for every name in the games' own lists (scores and long counts stay with the live voice)
const mod = (p) => import(new URL(`apps/${p}.js`, ROOT)), all = (x) => (Array.isArray(x) ? x : Object.values(x)), MASS = ["Mass", "the Liturgy"], STARTS = ["Mass", "The Divine Liturgy"];
for (const a of ["candles", "garden", "kitchen", "porter", "procession", "usher"]) { const { STAGES, stageById } = await mod(`${a}/public/js/stages`); add(a, STAGES.flatMap((s, i) => { const by = s.after ?? s.opensAfter, was = by ? stageById(by) : STAGES[i - 1]; return was ? [`Get two stars in ${was.name} to open ${s.name}.`] : []; })); }
{ const { FLOORS, floorById } = await mod("belltower/public/js/floors"), { HYMNS } = await mod("belltower/public/js/hymns"); add("belltower", FLOORS.filter((f) => f.after).map((f) => `Get two stars on ${floorById(f.after).name} to open ${f.name}.`)); add("belltower", HYMNS.flatMap((h) => [`You rang ${h.title}!`, `You just rang ${h.title}!`])); add("belltower", Array.from({ length: 12 }, (_, i) => [`You rang ${i + 1} ${i ? "rows" : "row"} of changes!`, `You rang ${i + 1} ${i ? "hymns" : "hymn"} in a row!`]).flat());
  // note names as they're said ("doe, me and sol": notes.js sayNotes), each part's name, and each hymn's title line
  const { sayNotes } = await mod("belltower/public/js/notes"), { titleLine } = await mod("belltower/public/js/play"); L.belltower = [...new Set(L.belltower.map(sayNotes))];
  const labels = [...read("apps/belltower/public/js/floors.js").matchAll(/label: "([^"]+)"/g)].map((m) => m[1]); add("belltower", [...labels, "Silent Night", "Holy, Holy, Holy", ...Array.from({ length: 12 }, (_, i) => `${i + 1} o'clock`), ...HYMNS.map((h) => titleLine(h).replace(/([?!])\./, "$1"))].map((t) => sayNotes(/[.!?,;]$/.test(t) ? t : `${t}.`))); }
{ const { SAINTS, meetLine } = await mod("match/public/js/saints"); add("match", all(SAINTS).map((s) => `${meetLine(s)}.`)); }
{ const { OUTGOING } = await mod("porter/public/js/visitors"); add("porter", OUTGOING.map((o) => `Brother is heading out to ${o.place}. Wait for him to pass the gate!`)); }
{ const { ING_MAP, STATIONS, DISHES, DISH_POOL } = await mod("kitchen/public/js/recipes"), D = all(DISHES ?? DISH_POOL).filter((d) => d.shortName), TWO = ["Blue", "Red"]; add("kitchen", [...all(ING_MAP).map((i) => `Tap ${i.name}!`), ...all(STATIONS).map((s) => `Tap the ${s.label.toLowerCase()}!`), ...D.flatMap((d) => [`Yum! ${d.shortName}!`, ...TWO.flatMap((n) => [`${n} is cooking ${d.shortName}!`, `${n} takes the ${d.shortName}!`, `${n} served ${d.shortName}!`])]), ...TWO.flatMap((n) => [`Go, ${n}!`, `Hooray, ${n}!`])]); }
{ const { TODAY_APPS } = await import(new URL("kit/today.js", ROOT)); add("kit", all(TODAY_APPS).filter((a) => a.say).map((a) => `Next, let's do ${a.say}! Tap the orange Next button!`)); }
add("candles", [...MASS.map((m) => `Thirty seconds until ${m}!`), ...STARTS.map((m) => `Ding, dong! ${m} is starting. Thank you for getting the church ready!`), "Too many candles went out. Time to rest!", "Thank you! The server lit them from behind.", "Thank you! The priest lit them from behind."]);
add("usher", [...MASS.map((m) => `Everyone's ready for ${m}!`), ...STARTS.map((m) => `The church is full! ${m} can start early. Ding, dong! ${m} is starting.`), "Thank you for being such kind ushers!", "Thank you for being such a kind usher!", "The line at the doors got too long. Time to rest!", ...["monks", "nuns"].flatMap((r) => [`The ${r}, side by side!`, `Perfect, the ${r} all together!`, `Seated! The ${r} like to sit together, so try to keep them in one pew.`])]);
// the score screens (the lines with a score in them are joined from parts: say-counts.mjs)
{ const { BONUS } = await import(new URL("kit/stickers.js", ROOT)), { HELPERS } = await mod("candles/public/js/helpers");
  add("kit", ["Blue plays the left side, Red plays the right side.", "Blue plays the top side, Red plays the bottom side.", "New best!", "First three stars!", "You both did it!", ...Object.values(BONUS).map((n) => `${n} bonus bells!`)]);
  add("candles", HELPERS.map((h) => `${h.the[0].toUpperCase()}${h.the.slice(1)} lit them from behind.`)); }
add("garden", Array.from({ length: 15 }, (_, i) => `Wave ${i + 1}!`)); add("garden", ["More critters!"]);
const missing = [];
for (const a of LEARN) { // "Keep going with …!": every lesson's title
  const { stagesFor } = await import(new URL(`apps/${a}/public/js/today.js`, ROOT)), T = new Set(["PreK", "K", "1", "2", "3", "4", "5"].flatMap((g) => [g, +g, `G${g}`, `Grade ${g}`]).flatMap((g) => { try { return stagesFor(g) ?? []; } catch { return []; } }).map((s) => s.title));
  if (!T.size) missing.push(a); add(a, [...T].flatMap((t) => keepGoingLines(t)));
}
fs.writeFileSync(new URL("lines-main.json", import.meta.url), JSON.stringify(L, null, 1));
console.log(Object.entries(L).map(([a, l]) => `${a} ${l.length}`).join(", "), "| all", seen.size, "letters", [...Object.values(L)].flat().join("").length, "| no lesson titles found:", missing.join(" ") || "none");
if (process.argv[2]) for (const [a, s] of Object.entries(blanks)) for (const t of s) console.log(a, "|", t.slice(0, 170)); else console.log("lines with blanks", Object.entries(blanks).map(([a, s]) => `${a} ${s.size}`).join(", "));
process.exit(0);
