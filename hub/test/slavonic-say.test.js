import { test } from "node:test";
import assert from "node:assert/strict";
import { HYMNS, versesOf, languagesOf, syllables } from "../../apps/belltower/public/js/hymns.js";
import { sayWord, sayLine, wordsIn, strongOf } from "../public/studio/hymns/slavonic.js";

const lines = HYMNS.filter((h) => languagesOf(h).includes("cu")).flatMap((h) => versesOf(h, "cu").flat().filter((l) => l.w).map((l) => [h.id, l]));

test("Slavonic sounds: each letter as the hymnal's key has it, the strong syllable in capitals", () => {
  assert.equal(sayWord(["Svja", "tyj"]), "svyah-TIHY");
  assert.equal(sayWord(["Če", "lo", "vi", "ko", "ljub", "če,"]), "cheh-loh-vee-koh-LYOOB-cheh");
  assert.equal(sayWord(["mer", "tvych,"]), "MEHR-tvihkh");
  assert.equal(sayWord(["Ho", "spoď"]), "HOH-spohd'");
  assert.equal(sayWord(["nas"]), "nahs");
  assert.equal(sayWord(["Prij", "sol"]), "pree-SHOHL"); // the 1958 sheet left the hook off
  assert.equal(sayLine(syllables({ w: "voz- ra- du- jem- sja i voz- ve- se- lim- sja v~oň." })), "vohz-RAH-doo-yehm-syah  ee  vohz-veh-seh-LEEM-syah  v  ohn'");
});
test("every Slavonic word in the Songbook of two syllables or more has its strong syllable (a new hymn: add its words, accented, to studio/hymns/slavonic.js)", () => {
  const missing = new Set();
  for (const [id, l] of lines) for (const w of wordsIn(syllables(l))) if (w.length > 1 && !(strongOf(w) >= 0 && strongOf(w) < w.length)) missing.add(`${id}: ${w.join("-")}`);
  assert.deepEqual([...missing], []);
});
