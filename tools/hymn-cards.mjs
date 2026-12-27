// Watch & Sing's hymn cards (Hymn of the day, the "Sing the hymns" row), made from Bell Tower's Songbook: the master
// is apps/belltower/public/js/hymns.js. After changing a hymn there, run `node tools/hymn-cards.mjs`
// (apps/watch/test/hymn-cards.test.js fails until you do). Each card: title, kind, church seasons, first words, and the
// first notes as [color, how far along (%), width (%), height on the card (%)].
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { singableHymns, shelfOf } from "../apps/belltower/public/js/songbook.js";
import { cardOf } from "../apps/belltower/public/js/song-card.js";

export const OUT = fileURLToPath(new URL("../apps/watch/public/js/hymn-cards.js", import.meta.url));
export function hymnCards() {
  return singableHymns().map((h) => cardOf(h, shelfOf(h)));
}

export const fileText = () => `// Made by tools/hymn-cards.mjs from Bell Tower's Songbook (apps/belltower/public/js/hymns.js). Don't edit: run the tool.
export const HYMN_CARDS = ${JSON.stringify(hymnCards(), null, 1).replace(/\n\s+(?=["\d\]])/g, " ").replace(/\[ /g, "[").replace(/ \]/g, "]")};
`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(OUT, fileText());
  console.log(`hymn cards: ${hymnCards().length} hymns → apps/watch/public/js/hymn-cards.js`);
}
