// One-off: applies the name changes to hub/public/data/fluency.json (text edited in place, layout kept) and writes names.json.
import fs from "node:fs";
const F = "hub/public/data/fluency.json";
let raw = fs.readFileSync(F, "utf8");
const doc = JSON.parse(raw);
const M = {
  "l1-hot-pot": [["Ted","Dom"]], "l1-mass-van": [["Ben","Jin"]], "l1-sun-up": [["Tim","Gus"]],
  "l2-camp-tent": [["Chad","Seth"]], "l2-christmas-gifts": [["Chad","Josh"],["Beth","Tess"]], "l2-trip": [["Chad","Chen"],["Beth","Fran"]],
  "l2-crab": [["Beth","Trish"]], "l2-shell": [["Beth","Shan"]], "l2-swim-frog": [["Max","Greg"]],
  "l3-lake-bike": [["Mike","Jake"],["Jane","Kate"]], "l3-mass": [["Mike","Jude"]], "l3-ditch": [["Jane","Rose"]], "l3-late-bus": [["Mike","Luke"]],
  "l3-cave": [["Jake","Gabe"],["Jane","Hope"]], "l3-dice": [["Jane","Kate"],["Mike","Pete"]],
  "l4-rain-play": [["Joan","Faith"],["Dean","Jay"]], "l4-reads": [["Dean","Lee"]], "l4-dad-fish": [["Dean","Ray"]],
  "l5-knee": [["Mark","Carl"]], "l5-storm-farm": [["Mark","Vince"],["Gail","Grace"]],
  "l6-lost-mitten": [["Ben","Marco"]], "l6-garden": [["Lily","Monica"]], "l6-bubble": [["Tim","Tasha"]],
};
const WHY = {
  "l1-hot-pot":"keeps short o (pot/Dom)","l1-mass-van":"short i, Asian name","l1-sun-up":"short u (sun/Gus)",
  "l2-camp-tent":"keeps a digraph (th)","l2-christmas-gifts":"keeps sh/th/s-blend sounds","l2-trip":"keeps ch (Chen) and an r-blend (Fran)",
  "l2-crab":"keeps sh/r-blend (Trish)","l2-shell":"sh in a shell story (Shan)","l2-swim-frog":"keeps the r-blend with frog (Greg)",
  "l3-lake-bike":"keeps magic e (Jake, Kate)","l3-mass":"magic e (Saint Jude)","l3-ditch":"magic e (Saint Rose)","l3-late-bus":"magic e, rhymes with gate/late (Saint Luke)",
  "l3-cave":"keeps a_e (cave/Gabe) and magic e","l3-dice":"magic e (Kate, Saint Peter)",
  "l4-rain-play":"keeps ai/ay vowel teams","l4-reads":"ee vowel team, goes with reads","l4-dad-fish":"ay vowel team",
  "l5-knee":"keeps ar (Carl)","l5-storm-farm":"keeps ar/r-controlled (Vince, Grace: soft c)",
  "l6-lost-mitten":"two-part name, Saint Mark","l6-garden":"two-part name, Saint Monica","l6-bubble":"two-part name; he/his -> she/her",
};
const out = [];
for (const [id, names] of Object.entries(M)) {
  const p = doc.passages.find((x) => x.id === id);
  if (!p) throw new Error(id);
  const before = [...p.pages];
  const fix = (t) => { for (const [o, n] of names) t = t.replace(new RegExp(`\\b${o}\\b`, "g"), n);
    if (id === "l6-bubble") t = t.replace(/\bHe\b/g, "She").replace(/\bhis\b/g, "her");
    return t; };
  p.pages = p.pages.map(fix);
  for (const [o] of names) if (p.pages.some((t) => new RegExp(`\\b${o}\\b`).test(t))) throw new Error("left " + o + " in " + id);
  out.push({ id, level: p.level, title: null, names, why: WHY[id], before, after: [...p.pages] });
}
fs.writeFileSync("docs/wip/read-stories-review/names.json", JSON.stringify(out, null, 2) + "\n");
// edit the file text in place so formatting stays: replace each pages array's strings
for (const o of out) for (let i = 0; i < o.before.length; i++) {
  const a = JSON.stringify(o.before[i]), b = JSON.stringify(o.after[i]);
  if (!raw.includes(a)) throw new Error("not found " + o.id);
  raw = raw.replace(a, b);
}
fs.writeFileSync(F, raw);
console.log(out.length, "passages changed");
