// node docs/wip/adult-look/tryout/script-page.cjs [confession|marriage|baptism|confirmation|eucharist|anointing|orders]: a grown-up lesson's words as a page he can read
// on his phone (docs/wip/adult-look/<name>-script.md): each line, each quotation with its link, each question with its
// answer. No name: every lesson. Run it again after a lesson's words change. (Needs the workshop's packages:
// cd workshop && npm install.)
const path = require("path"), fs = require("fs"), ROOT = path.join(__dirname, "../../../..");
const yaml = require(path.join(ROOT, "workshop/node_modules/yaml"));
// per lesson: its folder, the status line, and what is on screen by section (kept here: the lesson file says it in cues)
const LESSONS = {
  confession: {
    id: "grown-ups-3d/01-confession", title: "Confession", length: "about 6 minutes 40",
    status: `**Status (Dec 21, 2026):** he approved this script and its five questions ("Good, go on to the voice"). The voice is
his storyteller (made on his Mac, every line checked with Whisper). He approved the lesson Dec 22 ("Approved").`,
    seen: {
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
    },
  },
  marriage: {
    id: "grown-ups-3d/02-marriage", title: "Marriage", length: "7 minutes 19 with the voice",
    status: `**Status (Dec 22, 2026):** he approved this script and its five questions ("Good, go on to the voice"). The voice
is his storyteller (made on his Mac, every line checked with Whisper). He approved the lesson Dec 22 ("Looks good. This video is done.").
**Left out, his choice ("Leave it out"):** the divorced and civilly remarried (Catechism 1650 to 1651).`,
    seen: {
      title: "A bride and groom come up the aisle arm in arm.",
      "lead-1": "They stop before the priest. Two witnesses stand by: the host and the woman of the Confession lesson.",
      "lead-2": "The rings on their cushion.",
      "explain-2": "Past the priest's shoulder: they look at each other. He raises his hand at the blessing.",
      "lead-east": "Cut to an Eastern Catholic church: another couple before the tetrapod, then the two crowns on their table.",
      "quote-east": "The crowns rise and settle on their heads.",
      "lead-3": "Back in the Latin church.",
      "quote-3": "They kneel. The priest blesses them.",
      "lead-4": "They stand.",
      "explain-5": "Cut to a gallery: Murillo's Marriage Feast at Cana, then in to Christ, the bride and the groom at the table. Then the church again: the couple walk out down the aisle, arm in arm.",
      remember: "The five questions again, one by one.",
      goodbye: "The list of what we learned.",
    },
  },
  baptism: {
    id: "grown-ups-3d/03-baptism", title: "Baptism", length: "about 7 and a half minutes",
    status: `**Status (Dec 22, 2026):** he passed the script and its five questions ("All good, make the voices") and asked for it
shorter ("Shorten to about 7"): the closing piece on those never baptized and a few lines on the rites are out. Not staged yet.
What is on screen (in italics) is the plan, from what exists already: the baptism scene of the kids lessons (his Latin
church in white, the font, the Easter candle, pouring water), the tall priest, the woman and the host.`,
    seen: {
      title: "The Easter Vigil: a dark church, the Easter candle lit beside the font.",
      "lead-1": "A woman comes up the aisle to the font, her sponsor (the host) beside her. The priest waits there.",
      "explain-1": "Close on the water in the font.",
      "lead-2": "She bows her head over the font.",
      "explain-2": "The priest pours water over her head three times. Then: the chrism, a white garment, a candle lit from the Easter candle.",
      "lead-east": "Cut to an Eastern Catholic church: a couple with their baby before the priest.",
      "lead-3": "Cut to a gallery: a painting of the Baptism of Christ.",
      "lead-4": "Back at the font. She stands in white, holding her candle.",
      "explain-5": "A couple bring their baby to the font; the godparents stand beside them.",
      "lead-6": "The priest at the font.",
      "lead-7": "The church door stands open.",
      remember: "The five questions again, one by one.",
      goodbye: "The list of what we learned.",
    },
  },
  confirmation: {
    id: "grown-ups-3d/04-confirmation", title: "Confirmation", length: "about 7 minutes",
    status: `**Status (Dec 22, 2026):** he passed the script and its five questions ("All good, make the voices"). Not staged yet.
What is on screen (in italics) is the plan: his Latin church and the tall people, an Eastern church, a painting of
Pentecost. It would need two new things: a bishop in the tall style and the vessel of chrism.`,
    seen: {
      title: "A dark church. The bishop's chair stands before the altar.",
      "lead-1": "A line of people comes up the aisle, each with a sponsor behind.",
      "explain-1": "Cut to a gallery: a painting of Pentecost, then in to the apostles' faces.",
      "lead-2": "Back in the church: the vessel of chrism on its table.",
      "explain-2": "The bishop anoints a forehead, his hand laid on the head. The sponsor's hand rests on the shoulder.",
      "lead-east": "Cut to an Eastern Catholic church: a baby just baptized; the priest anoints the forehead.",
      "explain-east": "Back in the Latin church: the bishop.",
      "lead-5": "The host, as a sponsor, stands behind a grown man in the line.",
      "lead-6": "The newly confirmed walk back down the aisle.",
      remember: "The five questions again, one by one.",
      goodbye: "The list of what we learned.",
    },
  },
  eucharist: {
    id: "grown-ups-3d/05-the-eucharist", title: "The Eucharist", length: "about 7 minutes",
    status: `**Status (Dec 22, 2026):** he passed the script and its five questions ("All good, make the voices"). Not staged yet.
What is on screen (in italics) is the plan, from what exists already: his Latin church, the priest vested for Mass,
an Eastern church with its vested priest, a painting of the Last Supper.`,
    seen: {
      title: "A dark church. Candles burn on the altar.",
      "lead-1": "Mass: the priest at the altar, the people in the pews.",
      "explain-1": "Cut to a gallery: a painting of the Last Supper, then in to Christ and the bread.",
      "lead-2": "Back at the altar: the priest raises the host.",
      "explain-2": "The people kneel.",
      "lead-east": "Cut to an Eastern Catholic church: the priest before the altar with the chalice.",
      "lead-3": "Back in the Latin church: the crucifix over the altar, then the altar beneath it.",
      "lead-4": "The people come up the aisle for Communion. One stays in his pew.",
      "lead-5": "A woman receives Communion and goes back to her place to pray.",
      "lead-6": "The altar candles and the tabernacle lamp.",
      remember: "The five questions again, one by one.",
      goodbye: "The list of what we learned.",
    },
  },
  anointing: {
    id: "grown-ups-3d/06-anointing-of-the-sick", title: "Anointing of the Sick", length: "about 7 minutes",
    status: `**Status (Dec 22, 2026):** he passed the script and its five questions ("All good, make the voices"). Not staged yet.
What is on screen (in italics) is the plan: a bedroom, the priest in his stole, the family at the bedside. It would
need two new things: a sick person in the tall style, lying in bed, and the vessel of the oil of the sick.`,
    seen: {
      title: "A bedroom at night. A lamp burns by the bed.",
      "lead-1": "A man lies ill in bed. His wife opens the door to the priest.",
      "explain-1": "The priest comes to the bedside. The family stand around.",
      "lead-2": "Close on the sick man: awake, and listening.",
      "lead-3": "The priest lays his hands on the man's head in silence, then anoints his forehead and his hands.",
      "lead-east": "Cut to an Eastern Catholic church: several priests around a sick woman.",
      "lead-4": "Back in the bedroom: the man's face is at peace. His wife holds his hand.",
      "lead-5": "The priest opens the small gold case he carries: Holy Communion for the sick.",
      "lead-6": "Cut to a font in a dark church, the Easter candle beside it.",
      remember: "The five questions again, one by one.",
      goodbye: "The list of what we learned.",
    },
  },
  orders: {
    id: "grown-ups-3d/07-holy-orders", title: "Holy Orders", length: "about 7 minutes",
    status: `**Status (Dec 22, 2026):** he passed the script and its five questions ("All good, make the voices"). Not staged yet.
What is on screen (in italics) is the plan: his Latin church, an Eastern church, a painting of the apostles. It
would need new things: a bishop in the tall style (Confirmation needs him too) and a deacon's vestments.`,
    seen: {
      title: "A dark cathedral. The bishop's chair stands before the altar.",
      "lead-1": "Cut to a gallery: a painting of Christ and the twelve apostles.",
      "explain-1": "Back in the cathedral: a man in a white alb comes up the aisle.",
      "lead-2": "A priest at the altar, the crucifix above him.",
      "lead-3": "The bishop, a priest and a deacon stand side by side.",
      "lead-4": "The man kneels. The bishop lays both hands on his head, in silence.",
      "lead-east": "Cut to an Eastern Catholic church: a bishop ordains a deacon at the altar; the people call out.",
      "explain-east": "The Eastern priest with his wife and child at the church door.",
      "lead-5": "Back in the cathedral: the newly ordained priest is vested.",
      "lead-6": "He gives his first blessing.",
      remember: "The five questions again, one by one.",
      goodbye: "The list of what we learned.",
    },
  },
};
for (const name of process.argv[2] ? [process.argv[2]] : Object.keys(LESSONS)) {
const { id: ID, title, status, length, seen: SEEN } = LESSONS[name];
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
const head = `# ${title}: the script

${status} The quotations are exact and checked against their sources (\`npm run check\`). ${words} words, ${length}. No intro or outro (his to write if he
wants them). The lesson: \`workshop/courses/${ID}/lesson.yml\`. This page: \`node docs/wip/adult-look/tryout/script-page.cjs\`.

Lines in *italics* are what is on screen.

`;
fs.writeFileSync(path.join(ROOT, `docs/wip/adult-look/${name}-script.md`), head + out.join("\n\n") + "\n");
console.log(name + ":", words, "words,", n, "questions");
}
