// node docs/wip/adult-look/tryout/script-page.cjs: the Confession lesson's words as a page he can read on his phone
// (docs/wip/adult-look/confession-script.md): each line, each quotation with its link, each question with its answer.
// Run it again after the lesson's words change. (Needs the workshop's packages: cd workshop && npm install.)
const path = require("path"), fs = require("fs"), ROOT = path.join(__dirname, "../../../..");
const yaml = require(path.join(ROOT, "workshop/node_modules/yaml"));
const ID = "grown-ups-3d/01-confession";
// what is on screen, by section (kept here: the lesson file says it in cues)
const SEEN = {
  title: "The host walks up the aisle of a dark church.",
  "lead-1": "Cut to the confessional: the priest inside, a woman lighting a candle.",
  "explain-1": "The host comes and stands in line.",
  "lead-2": "Close on the priest.",
  "lead-east": "Cut to an Eastern Catholic church: confession before the icon of Christ, the priest standing beside.",
  "lead-3": "Back in the Latin church. The host goes to the kneeler.",
  "quote-3": "He kneels. The light over the door goes on.",
  "explain-3": "The priest raises his hand at the words of absolution.",
  "lead-4": "From the front: the woman is next in line, praying.",
  "lead-5": "The host gets up, goes to a pew and prays his penance.",
  "explain-5": "Cut to a gallery: Rembrandt's Return of the Prodigal Son, then close on the father's hands.",
  often: "The woman kneels for her turn.",
  goodbye: "The list of what we learned.",
};
const L = yaml.parse(fs.readFileSync(path.join(ROOT, "workshop/courses", ID, "lesson.yml"), "utf8"));
const src = Object.fromEntries(L.sources.map((s) => [s.id, s]));
const link = (cite) => { for (const c of L.claims) for (const q of c.quotes) if (q.cite.replace("CCC", "Catechism") === cite || q.cite === cite) return src[q.from].url; return ""; };
let words = 0, n = 0; const out = [];
for (const s of L.sections) {
  const say = (s.say || "").replace(/\s+/g, " ").trim(); words += say ? say.split(" ").length : 0;
  if (SEEN[s.id]) out.push(`*${SEEN[s.id]}*`);
  if (s.quote) { const u = link(s.quote.cite); out.push(`> ${say}\n> — ${u ? `[${s.quote.cite}](${u})` : s.quote.cite}`); }
  else if (s.ask) { n++; out.push(`**Question ${n}.** ${say}\n` + (s.ask.choose || []).map((x, i) => `- ${i + 1 === s.ask.answer ? "**" + (x.text ?? x) + "** ✓" : (x.text ?? x)}`).join("\n")); }
  else if (say) out.push(say);
}
const head = `# Confession: the script

**Status (Dec 21, 2026):** he approved this script and its five questions ("Good, go on to the voice"). The voice is
his storyteller (made on his Mac, every line checked with Whisper). He approved the lesson Dec 22 ("Approved"). The quotations are exact and checked against their sources (\`npm run check\`). ${words} words, about 6 minutes 40. No intro or outro (his to write if he
wants them). The lesson: \`workshop/courses/${ID}/lesson.yml\`. This page: \`node docs/wip/adult-look/tryout/script-page.cjs\`.

Lines in *italics* are what is on screen.

`;
fs.writeFileSync(path.join(ROOT, "docs/wip/adult-look/confession-script.md"), head + out.join("\n\n") + "\n");
console.log(words, "words,", n, "questions");
