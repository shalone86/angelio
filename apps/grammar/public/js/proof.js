// Proofreading marks (grades 2 and 3): the little drawings editors use to fix writing.
// Eight marks, drawn as inline SVG (no special letters or emoji, so they look the same on old browsers):
//   grade 2: capital letter, small letter, period, take out · grade 3: comma, add a word, new paragraph, spelling.
// Every practice sentence is written twice, [broken, fixed], with exactly ONE mistake. spotOf() finds that
// mistake by comparing the two, so the tap spot and the right mark can never disagree with the sentence.
// (A new paragraph is a passage whose fixed text has a ¶ token.) test/proof.test.js checks every sentence.

const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const PILCROW = "¶";
export const MARK_IDS = ["capital", "lower", "period", "delete", "comma", "insert", "paragraph", "spell"];

/** name: the button label · does: what the mark tells the writer · say: read aloud on its Meet card. */
export const MARKS = {
  capital: { name: "Capital letter", does: "Make it a capital letter", say: "Three short lines under a letter. It means: make it a capital letter." },
  lower: { name: "Small letter", does: "Make it a small letter", say: "A slash through a big letter. It means: make it a small letter." },
  period: { name: "Add a period", does: "Add a period", say: "A circle with a dot in it. It means: add a period." },
  delete: { name: "Take it out", does: "Take the word out", say: "A loop and a line through a word. It means: take it out." },
  comma: { name: "Add a comma", does: "Add a comma", say: "A little comma on top of a pointy arrow. It means: add a comma." },
  insert: { name: "Add a word", does: "Add a missing word", say: "A pointy arrow with a word above it. It means: a word is missing right here." },
  paragraph: { name: "New paragraph", does: "Start a new paragraph", say: "A backwards P with two stems. It means: start a new paragraph here." },
  spell: { name: "Fix spelling", does: "Fix the spelling", say: "A circle around a word, with the letters S P. It means: fix the spelling." },
};

// ── The drawings ──
const RED = "#d62828";
const INK = "#2b2b2b";
const PEN = `fill="none" stroke="${RED}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
const txt = (x, y, size, s, extra = "") => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-family="'Baloo 2','Nunito',Georgia,serif" font-weight="800" fill="${INK}" ${extra}>${s}</text>`;

/** The icon of a mark with a sample letter or word beside it (48 by 48). */
const ICONS = {
  capital: () => `${txt(24, 27, 28, "a")}<path ${PEN} d="M11 32 Q24 30 37 32 M11 37.5 Q24 35.5 37 37.5 M11 43 Q24 41 37 43"/>`,
  lower: () => `${txt(24, 36, 32, "A")}<path ${PEN} d="M36 6 L13 43"/>`,
  period: () => `<path ${PEN} d="M24 8 C35 7 42 15 41 25 C40 36 32 42 23 41 C13 40 6 32 8 22 C9 14 16 9 25 9"/><circle cx="24" cy="24.5" r="3.2" fill="${RED}"/>`,
  delete: () => `${txt(22, 33, 24, "cat")}<path ${PEN} d="M3 27 L37 27 C46 27 48 13 40 11 C31 9 31 24 38 34 C41 39 45 41 46 44"/>`,
  comma: () => `<path ${PEN} d="M10 42 L24 27 L38 42"/><circle cx="24" cy="10" r="3.4" fill="${RED}"/><path ${PEN} d="M25 12 Q25 19 20 22"/>`,
  insert: () => `${txt(24, 19, 17, "to")}<path ${PEN} d="M10 43 L24 27 L38 43"/>`,
  paragraph: () => `<path ${PEN} d="M28 7 L28 43 M37 7 L37 43 M37 7 L25 7 C14 7 14 27 28 27"/>`,
  spell: () => `<ellipse cx="22" cy="28" rx="19" ry="13" ${PEN}/>${txt(22, 33, 15, "wrod")}<text x="42" y="12" font-size="14" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="800" fill="${RED}">sp</text>`,
};

/** A mark's icon as an inline SVG. */
export const markSvg = (id, size = 48) => `<svg class="pf-icon" width="${size}" height="${size}" viewBox="0 0 48 48" role="img" aria-label="${esc(MARKS[id]?.name ?? id)} mark">${ICONS[id]()}</svg>`;

/** The mark drawn over a word or gap of a sentence (positioned by css). */
const OVERLAYS = {
  capital: `<svg class="pf-mark pf-m-capital" width="26" height="16" viewBox="0 0 26 16" aria-hidden="true"><path ${PEN} d="M3 2.5 Q13 1 23 2.5 M3 8 Q13 6.5 23 8 M3 13.5 Q13 12 23 13.5"/></svg>`,
  lower: `<svg class="pf-mark pf-m-lower" width="22" height="40" viewBox="0 0 22 40" aria-hidden="true"><path ${PEN} d="M18 4 L5 36"/></svg>`,
  period: `<svg class="pf-mark pf-m-period" width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><path ${PEN} d="M13 3 C20 2 24 8 23 14 C22 21 17 24 12 23 C6 22 3 17 4 12 C5 7 9 4 14 4"/><circle cx="13.5" cy="13.5" r="2.6" fill="${RED}"/></svg>`,
  delete: `<span class="pf-mark pf-m-strike" aria-hidden="true"></span><svg class="pf-mark pf-m-loop" width="34" height="30" viewBox="0 0 34 30" aria-hidden="true"><path ${PEN} d="M2 18 C9 18 11 9 7 6 C2 3 -1 14 6 22 C9 26 12 27 14 29"/></svg>`,
  comma: `<svg class="pf-mark pf-m-comma" width="28" height="34" viewBox="0 0 28 34" aria-hidden="true"><path ${PEN} d="M4 32 L14 20 L24 32"/><circle cx="14" cy="5" r="3" fill="${RED}"/><path ${PEN} d="M15 7 Q15 12 11 14.5"/></svg>`,
  insert: `<svg class="pf-mark pf-m-insert" width="30" height="34" viewBox="0 0 30 34" aria-hidden="true"><path ${PEN} d="M3 32 L15 14 L27 32"/></svg>`,
  paragraph: `<svg class="pf-mark pf-m-paragraph" width="24" height="36" viewBox="0 0 24 36" aria-hidden="true"><path ${PEN} d="M15 3 L15 33 M22 3 L22 33 M22 3 L12 3 C3 3 3 20 15 20"/></svg>`,
  spell: `<span class="pf-mark pf-m-ring" aria-hidden="true"></span><span class="pf-mark pf-m-sp" aria-hidden="true">sp</span>`,
};

// ── The sentences: [broken, fixed] ──
const bank = (mark, pairs) => pairs.map(([broken, fixed]) => ({ mark, broken, fixed, key: `${mark}:${broken}` }));

export const BANKS = {
  capital: bank("capital", [
    ["the dog ran to the gate.", "The dog ran to the gate."],
    ["we sing at church on Sunday.", "We sing at church on Sunday."],
    ["My cat is named luna.", "My cat is named Luna."],
    ["We go to the park on saturday.", "We go to the park on Saturday."],
    ["my sister plays the flute.", "My sister plays the flute."],
    ["Grandma and ben picked apples.", "Grandma and Ben picked apples."],
    ["Lily and tom built a fort.", "Lily and Tom built a fort."],
    ["the baby giggled at the bubbles.", "The baby giggled at the bubbles."],
    ["Today i can tie my shoes.", "Today I can tie my shoes."],
    ["Our class party is in december.", "Our class party is in December."],
    ["Grandpa lives in texas.", "Grandpa lives in Texas."],
    ["the bell rang at noon.", "The bell rang at noon."],
    ["Mia and sam made a card.", "Mia and Sam made a card."],
    ["our puppy loves mud.", "Our puppy loves mud."],
  ]),
  lower: bank("lower", [
    ["We saw a Bird in the tree.", "We saw a bird in the tree."],
    ["The Cake was warm and sweet.", "The cake was warm and sweet."],
    ["I like to Run in the park.", "I like to run in the park."],
    ["Dad cooked Soup for dinner.", "Dad cooked soup for dinner."],
    ["My friend brought a Kite.", "My friend brought a kite."],
    ["The Rain fell all night.", "The rain fell all night."],
    ["We ate Lunch under the tree.", "We ate lunch under the tree."],
    ["She put the Book on the shelf.", "She put the book on the shelf."],
    ["The Frog jumped into the pond.", "The frog jumped into the pond."],
    ["Our Class made a card for Mia.", "Our class made a card for Mia."],
    ["He kicked the Ball over the fence.", "He kicked the ball over the fence."],
    ["The sun is Hot today.", "The sun is hot today."],
    ["We sang a Song at church.", "We sang a song at church."],
    ["The Baby smiled at me.", "The baby smiled at me."],
  ]),
  period: bank("period", [
    ["The cat sat on the mat", "The cat sat on the mat."],
    ["We pray before dinner", "We pray before dinner."],
    ["Dad drove us to church", "Dad drove us to church."],
    ["I have a red balloon", "I have a red balloon."],
    ["The bus comes at eight", "The bus comes at eight."],
    ["Mia picked a yellow flower", "Mia picked a yellow flower."],
    ["Our dog loves to swim", "Our dog loves to swim."],
    ["We read a book at bedtime", "We read a book at bedtime."],
    ["The moon is bright tonight", "The moon is bright tonight."],
    ["Grandpa told us a story", "Grandpa told us a story."],
    ["I can hop on one foot", "I can hop on one foot."],
    ["The bell rings at noon", "The bell rings at noon."],
    ["Sam fed the hungry ducks", "Sam fed the hungry ducks."],
  ]),
  delete: bank("delete", [
    ["The cat sat on on the mat.", "The cat sat on the mat."],
    ["We went to to the park.", "We went to the park."],
    ["I like like pizza.", "I like pizza."],
    ["My dog dog barks at the mail carrier.", "My dog barks at the mail carrier."],
    ["She has a a new bike.", "She has a new bike."],
    ["The sun is is hot today.", "The sun is hot today."],
    ["We can can see the stars.", "We can see the stars."],
    ["Dad made made soup for us.", "Dad made soup for us."],
    ["A little bird bird sang in the tree.", "A little bird sang in the tree."],
    ["Mia and and Sam play tag.", "Mia and Sam play tag."],
    ["The bell rings at at noon.", "The bell rings at noon."],
    ["Our class has has a pet fish.", "Our class has a pet fish."],
    ["Please close the the door.", "Please close the door."],
    ["I will help help you clean.", "I will help you clean."],
  ]),
  comma: bank("comma", [
    ["George Washington was born on February 22 1732.", "George Washington was born on February 22, 1732."],
    ["Our country turned 100 on July 4 1876.", "Our country turned 100 on July 4, 1876."],
    ["My cousin lives in Miami Florida.", "My cousin lives in Miami, Florida."],
    ["Grandma lives in Dallas Texas.", "Grandma lives in Dallas, Texas."],
    ["We visited Portland Oregon.", "We visited Portland, Oregon."],
    ["Dear Grandpa", "Dear Grandpa,"],
    ["Dear Aunt Rosa", "Dear Aunt Rosa,"],
    ["Love Mia", "Love, Mia"],
    ["Yes I can help you.", "Yes, I can help you."],
    ["No we did not see the cat.", "No, we did not see the cat."],
    ["Mom can you tie my shoe?", "Mom, can you tie my shoe?"],
    ["Sam come and see this!", "Sam, come and see this!"],
    ["When it rained we stayed inside.", "When it rained, we stayed inside."],
    ["Before we ate we said grace.", "Before we ate, we said grace."],
    ["If it snows we will build a snowman.", "If it snows, we will build a snowman."],
  ]),
  insert: bank("insert", [
    ["The dog ran the park.", "The dog ran to the park."],
    ["I want go to the zoo.", "I want to go to the zoo."],
    ["We eat lunch noon.", "We eat lunch at noon."],
    ["Mia has red kite.", "Mia has a red kite."],
    ["The bird is in nest.", "The bird is in the nest."],
    ["We went the store.", "We went to the store."],
    ["I can see the stars the sky.", "I can see the stars in the sky."],
    ["The baby is sleeping her crib.", "The baby is sleeping in her crib."],
    ["Please pass me salt.", "Please pass me the salt."],
    ["He put the cup the table.", "He put the cup on the table."],
    ["Our puppy likes play in the mud.", "Our puppy likes to play in the mud."],
    ["The sun shining brightly today.", "The sun is shining brightly today."],
    ["We have lots of fun the beach.", "We have lots of fun at the beach."],
    ["Dad cut the grass with mower.", "Dad cut the grass with a mower."],
  ]),
  paragraph: bank("paragraph", [
    ["Saturday was a fun day. We swam in the lake. Sunday was a quiet day. We went to church.", "Saturday was a fun day. We swam in the lake. ¶ Sunday was a quiet day. We went to church."],
    ["My cat is gray and soft. She naps in the sun. My dog is big and brown. He runs in the yard.", "My cat is gray and soft. She naps in the sun. ¶ My dog is big and brown. He runs in the yard."],
    ["Spring is warm and green. Tiny seeds start to grow. Winter is cold and white. Snow covers the ground.", "Spring is warm and green. Tiny seeds start to grow. ¶ Winter is cold and white. Snow covers the ground."],
    ["I eat breakfast in the morning. Then I pack my bag. I read a book at night. Then I say my prayers.", "I eat breakfast in the morning. Then I pack my bag. ¶ I read a book at night. Then I say my prayers."],
    ["Apples are red and sweet. We pick them in the fall. Bananas are yellow and soft. They grow in warm places.", "Apples are red and sweet. We pick them in the fall. ¶ Bananas are yellow and soft. They grow in warm places."],
    ["Our school has a big library. It has books about animals. Our school has a playground. It has swings and a slide.", "Our school has a big library. It has books about animals. ¶ Our school has a playground. It has swings and a slide."],
    ["Mom bakes bread on Monday. The whole house smells good. Dad paints the fence on Tuesday. The fence looks bright and new.", "Mom bakes bread on Monday. The whole house smells good. ¶ Dad paints the fence on Tuesday. The fence looks bright and new."],
    ["Frogs live near ponds. They hop and catch bugs. Birds live in trees. They build nests with twigs.", "Frogs live near ponds. They hop and catch bugs. ¶ Birds live in trees. They build nests with twigs."],
    ["Ben fed the hens on Friday. He gave them corn. Ben fed the pigs on Saturday. He gave them hay.", "Ben fed the hens on Friday. He gave them corn. ¶ Ben fed the pigs on Saturday. He gave them hay."],
    ["Summer is hot and sunny. We swim in the pool. Fall is cool and windy. Leaves fall from the trees.", "Summer is hot and sunny. We swim in the pool. ¶ Fall is cool and windy. Leaves fall from the trees."],
    ["Grandpa has a big garden. He grows corn and beans. Grandma has a sunny kitchen. She bakes pies and rolls.", "Grandpa has a big garden. He grows corn and beans. ¶ Grandma has a sunny kitchen. She bakes pies and rolls."],
    ["The farm is quiet in the morning. The hens sleep in the barn. The farm is busy at noon. The horses eat and drink.", "The farm is quiet in the morning. The hens sleep in the barn. ¶ The farm is busy at noon. The horses eat and drink."],
    ["Sam has a red bike. It has a loud bell. Lily has a blue scooter. It has a basket.", "Sam has a red bike. It has a loud bell. ¶ Lily has a blue scooter. It has a basket."],
  ]),
  spell: bank("spell", [
    ["My freind came over to play.", "My friend came over to play."],
    ["We walk to scool every day.", "We walk to school every day."],
    ["I was late becuase it rained.", "I was late because it rained."],
    ["Many peple go to church on Sunday.", "Many people go to church on Sunday."],
    ["Let's play that game agen.", "Let's play that game again."],
    ["Dad made me a sandwhich.", "Dad made me a sandwich."],
    ["Red is my favrite color.", "Red is my favorite color."],
    ["The baby smiled at her mothar.", "The baby smiled at her mother."],
    ["We saw a bright rainbo in the sky.", "We saw a bright rainbow in the sky."],
    ["Please close the doar.", "Please close the door."],
    ["I like to read a good bok.", "I like to read a good book."],
    ["The zoo has a big lyon.", "The zoo has a big lion."],
    ["Mia wore her new dres.", "Mia wore her new dress."],
  ]),
};

// ── Finding the one mistake ──
const toks = (s) => String(s).split(" ").filter(Boolean);
const capFirst = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const lowFirst = (w) => w.charAt(0).toLowerCase() + w.slice(1);

/** Edit distance, for telling a misspelling from a different word. */
export function editDistance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[a.length][b.length];
}

/**
 * Compares the broken and fixed sentence. Returns null unless they differ by exactly ONE mistake of the
 * item's kind. Otherwise { words, spots, draw, fixedText, why }: the broken words, the places a tap counts
 * ("w3" is word 3, "g3" the space before word 3), the spot the mark is drawn on, and the text of the fix.
 */
export function spotOf(item) {
  const a = toks(item.broken), b = toks(item.fixed);
  const same = a.length === b.length;
  const diffs = same ? a.map((w, i) => (w === b[i] ? -1 : i)).filter((i) => i >= 0) : [];
  const out = (spots, draw, why) => ({ words: a, spots, draw, why, fixedText: b.filter((w) => w !== PILCROW).join(" "), fixedLines: item.fixed.split(PILCROW).map((s) => s.trim()) });
  switch (item.mark) {
    case "capital": {
      const i = diffs[0];
      if (diffs.length !== 1 || b[i] !== capFirst(a[i])) return null;
      return out(["w" + i], "w" + i, `“${a[i]}” needs a capital letter: ${b[i]}.`);
    }
    case "lower": {
      const i = diffs[0];
      if (diffs.length !== 1 || b[i] !== lowFirst(a[i])) return null;
      return out(["w" + i], "w" + i, `“${a[i]}” does not need a big letter here. It is “${b[i]}”.`);
    }
    case "period": {
      const i = a.length - 1;
      if (diffs.length !== 1 || diffs[0] !== i || b[i] !== a[i] + ".") return null;
      return out(["w" + i], "w" + i, "A telling sentence ends with a period.");
    }
    case "comma": {
      const i = diffs[0];
      if (diffs.length !== 1 || b[i] !== a[i] + ",") return null;
      const spots = ["w" + i];
      if (i + 1 <= a.length - 1) spots.push("g" + (i + 1));
      return out(spots, "w" + i, `A comma goes right after “${a[i]}”.`);
    }
    case "delete": {
      if (a.length !== b.length + 1) return null;
      const at = a.map((w, i) => i).filter((i) => a.filter((_, k) => k !== i).join(" ") === b.join(" "));
      if (!at.length) return null;
      return out(at.map((i) => "w" + i), "w" + at[at.length - 1], `“${a[at[0]]}” is written twice. Take one out.`);
    }
    case "insert": {
      if (b.length !== a.length + 1) return null;
      const at = [];
      for (let j = 1; j <= a.length - 1; j++) if ([...a.slice(0, j), b[j], ...a.slice(j)].join(" ") === b.join(" ")) at.push(j);
      if (at.length !== 1 || b[at[0]] === PILCROW) return null;
      return out(["g" + at[0]], "g" + at[0], `A word is missing here: “${b[at[0]]}”.`);
    }
    case "paragraph": {
      const p = b.indexOf(PILCROW);
      if (p < 1 || b.lastIndexOf(PILCROW) !== p || b.length !== a.length + 1 || a.join(" ") !== b.filter((w) => w !== PILCROW).join(" ")) return null;
      return out(["w" + p, "g" + p], "w" + p, "The story moves to a new idea here, so a new paragraph starts.");
    }
    case "spell": {
      const i = diffs[0];
      if (diffs.length !== 1 || a[i].toLowerCase() === b[i].toLowerCase()) return null;
      const dist = editDistance(a[i].toLowerCase(), b[i].toLowerCase());
      if (dist < 1 || dist > 3 || a[i] !== a[i].toLowerCase() || i === 0) return null;
      return out(["w" + i], "w" + i, `It is spelled “${b[i]}”.`);
    }
    default: return null;
  }
}

// ── Sentences on screen ──
/**
 * The sentence as tap spots: every word, and the little space before each word (after the first).
 * opts.interactive: spots are buttons. opts.drawn: { mark, spot } draws a mark there. opts.found: a spot lit up.
 */
export function sentenceHtml(words, opts = {}) {
  const { interactive = false, drawn = null, found = null, breakAt = null } = opts;
  const tag = interactive ? "button" : "span";
  const attrs = (id) => (interactive ? ` type="button" data-spot="${id}"` : "");
  const over = (id) => (drawn && drawn.spot === id ? { cls: ` pf-has-${drawn.mark}`, html: OVERLAYS[drawn.mark] } : { cls: "", html: "" });
  const pairs = words.map((w, i) => {
    const gid = "g" + i, wid = "w" + i;
    const g = i > 0 ? over(gid) : { cls: "", html: "" };
    const wd = over(wid);
    const gap = i > 0 ? `<${tag} class="pf-gap${g.cls}${found === gid ? " pf-found" : ""}"${attrs(gid)} aria-label="Space before ${esc(w)}"><i></i>${g.html}</${tag}>` : "";
    const word = `<${tag} class="pf-word${wd.cls}${found === wid ? " pf-found" : ""}"${attrs(wid)}><b>${esc(w)}</b>${wd.html}</${tag}>`;
    return `<span class="pf-pair${breakAt === i ? " pf-newline" : ""}">${gap}${word}</span>`;
  });
  return `<div class="pf-sentence${interactive ? " pf-live" : ""}" role="group" aria-label="${esc(words.join(" "))}">${pairs.join("")}</div>`;
}

/** The tray of marks to choose from: [{ id }] as big buttons with the drawing and its name. */
export function trayHtml(ids) {
  return `<div class="pf-tray" role="group" aria-label="Marks">${ids.map((id, idx) => `<button type="button" class="choice-card pf-mark-btn" data-mark="${id}" data-choice-idx="${idx}">${markSvg(id, 46)}<span>${esc(MARKS[id].name)}</span></button>`).join("")}</div>`;
}

// ── "Meet" cards ──
const MEET_SHORT = {
  capital: "Capital", lower: "Small", period: "Period", delete: "Take out", comma: "Comma", insert: "Add a word", paragraph: "Paragraph", spell: "Spelling",
};
const attr = (t) => String(t).replace(/"/g, "&quot;");

/** The tappable cards of a Meet level (the same cards as the other Meet levels). */
export function meetCardsHtml(ids) {
  return `<div class="verb-wall meet-wall pf-wall pf-wall-${ids.length}">${ids.map((id) => `<button type="button" class="verb-card meet-card" data-verb-say="${attr(MARKS[id].say)}" aria-label="${attr(`${MARKS[id].name}: ${MARKS[id].does}`)}">
    <span class="verb-emoji" aria-hidden="true">${markSvg(id, ids.length > 4 ? 40 : 50)}</span><span class="verb-from">${MEET_SHORT[id]}</span><b class="verb-to">${esc(MARKS[id].does)}</b></button>`).join("")}</div>
    <div class="onboarding-caption">Tap each card to hear it!</div>`;
}

export const PROOF_INTROS = {
  "g2-proof-meet": {
    badge: "✏️",
    rule: "Editors fix writing with <b>proofreading marks</b>. Each little drawing tells the writer what to change.",
    voice: "Meet proofreading marks! Editors use little drawings to show what to fix. Three lines under a letter: make it a capital letter. A slash through a big letter: make it a small letter. A circle with a dot: add a period. A loop and a line through a word: take it out. Tap each card to hear it!",
    marks: ["capital", "lower", "period", "delete"],
  },
  "g3-proof-meet": {
    badge: "📝",
    rule: "Four more marks! Each one says what the writer should fix.",
    voice: "Meet four more proofreading marks! A comma on a pointy arrow: add a comma. A pointy arrow with a word above it: a word is missing here. A backwards P with two stems: start a new paragraph. A circle around a word: fix the spelling. Tap each card to hear it!",
    marks: ["comma", "insert", "paragraph", "spell"],
  },
};

/** How the "Mark it" cards look: a sentence with its mark drawn on, and what to do. */
export const MARKIT_INTROS = {
  "g2-proof-mark": {
    badge: "🔍",
    rule: "Find the <b>mistake</b>, tap it, then pick the <b>mark</b> that fixes it.",
    voice: "Be the editor! Each sentence has one mistake. Tap the mistake. Then pick the proofreading mark that fixes it. Here, the word mia needs a capital letter, so we draw three lines under the M.",
    example: { words: ["mia", "has", "a", "red", "kite."], drawn: { mark: "capital", spot: "w0" } },
    caption: "Tap <b>“mia”</b>, then pick <b>Capital letter</b>!",
  },
  "g3-proof-mark": {
    badge: "🔍",
    rule: "Find the <b>mistake</b>, tap it (a word, or the little space between words), then pick the <b>mark</b>.",
    voice: "Be the editor again! Each sentence has one mistake. Tap it. It might be a word, or a little space between words. Then pick the mark that fixes it. Here, a word is missing between ran and the, so we draw a pointy arrow in the space.",
    example: { words: ["The", "dog", "ran", "the", "park."], drawn: { mark: "insert", spot: "g3" } },
    caption: "Tap the <b>space</b> between <b>ran</b> and <b>the</b>, then pick <b>Add a word</b>!",
  },
  "g3-proof-mix": {
    badge: "🏅",
    rule: "All <b>eight marks</b> in one round. Find the one mistake, then pick its mark.",
    voice: "Proofreader All-Stars! Now you know all eight marks. Each sentence has one mistake. Tap it, then pick the mark that fixes it. You can do it!",
    example: { words: ["We", "can", "can", "see", "the", "stars."], drawn: { mark: "delete", spot: "w2" } },
    caption: "A word is written twice: tap one and pick <b>Take it out</b>!",
  },
};

/** The card (title aside) for a proofreading level: { badgeHtml, rule, voice, exampleHtml }. */
export function proofIntro(stage) {
  const meet = PROOF_INTROS[stage.id];
  if (meet) return { badgeHtml: meet.badge, rule: meet.rule, voice: meet.voice, exampleHtml: meetCardsHtml(meet.marks) };
  const m = MARKIT_INTROS[stage.id];
  if (!m) return null;
  const all = stage.id === "g3-proof-mix";
  return {
    badgeHtml: m.badge, rule: m.rule, voice: m.voice,
    exampleHtml: `${all ? meetCardsHtml(MARK_IDS) : `<div class="onboarding-example-row pf-example onboarding-focus">${sentenceHtml(m.example.words, { drawn: m.example.drawn })}</div><div class="onboarding-caption">${m.caption}</div>`}`,
  };
}

// ── Questions ──
const labelOf = (id) => MARKS[id].does;

/** Meet questions for a set of marks: what does it mean, which mark means this, and a mark in a sentence. */
export function meetPool(markIds) {
  const pool = [];
  for (const id of markIds) {
    pool.push({ key: `meet-a:${id}`, kind: "a", mark: id });
    pool.push({ key: `meet-b:${id}`, kind: "b", mark: id });
    if (id !== "paragraph") BANKS[id].slice(0, 3).forEach((item, k) => pool.push({ key: `meet-c:${id}:${k}`, kind: "c", mark: id, item }));
  }
  return pool;
}

/** One Meet question, with its 2 or 3 choices, in the order `mix(list, key)` puts them (marks.js fixedOrder: always the same, so they are one recording). */
export function meetQuestion(stage, entry, index, mix) {
  const others = (stage.marks ?? MARK_IDS).filter((m) => m !== entry.mark);
  const wrong = mix(others, entry.key).slice(0, 2);
  const base = { stageId: stage.id, key: entry.key, mode: "choice", subMode: "proof-meet", index, markId: entry.mark, sayInstruction: true };
  const m = MARKS[entry.mark];
  if (entry.kind === "b") {
    const choices = mix([entry.mark, ...wrong], `${entry.key}:order`);
    return { ...base, dir: "mark", instruction: `Which mark means “${m.does}”?`, answer: entry.mark, choices,
      hint: `${m.say}`, spoken: m.say, speakAll: `Which mark means ${m.does}? Look at the three marks.`,
      feedback: Object.fromEntries(wrong.map((w) => [w, `That one means “${MARKS[w].does}”. Look for the mark that means “${m.does}”.`])) };
  }
  const choices = mix([m.does, ...wrong.map(labelOf)], `${entry.key}:order`);
  const q = { ...base, dir: entry.kind === "c" ? "sentence" : "bare", instruction: entry.kind === "c" ? "Look at the mark in the sentence. What does it tell the writer to do?" : "Look at the mark. What does it tell the writer to do?",
    answer: m.does, choices, hint: m.say, spoken: m.say,
    feedback: Object.fromEntries(wrong.map((w) => [labelOf(w), `Not that one. ${m.say}`])) };
  if (entry.kind === "c") {
    const d = spotOf(entry.item);
    q.words = d.words; q.drawn = { mark: entry.mark, spot: d.draw }; q.sentenceText = entry.item.broken;
    q.speakAll = `${q.instruction} The sentence says: ${entry.item.broken.replace(/([^.!?])$/, "$1.")} ${choices.join(", or ")}?`;
  } else q.speakAll = `${q.instruction} ${choices.join(", or ")}?`;
  return q;
}

/** "Mark it" questions: one sentence each, 4 marks to choose from, the marks taking turns. */
export function markQuestions(stage, seed, avoid, { shuffle, pickRotating, count }) {
  const marks = stage.marks;
  const order = shuffle(marks, seed);
  const picks = {};
  const used = {};
  const questions = [];
  for (let i = 0; i < count; i++) {
    const id = order[i % order.length];
    if (!picks[id]) picks[id] = pickRotating(BANKS[id], seed + 17 + marks.indexOf(id), avoid);
    const item = picks[id][used[id] = (used[id] ?? -1) + 1] ?? picks[id][0];
    const d = spotOf(item);
    const wrong = shuffle(marks.filter((m) => m !== id), seed + i * 7).slice(0, 3);
    const options = shuffle([id, ...wrong], seed + i * 11);
    const m = MARKS[id];
    const spoken = id === "paragraph" ? d.fixedLines.join(" ") : d.fixedText;
    questions.push({
      stageId: stage.id, key: item.key, mode: "proof", index: i, markId: id,
      instruction: id === "paragraph" ? "Find the mistake. Tap the word where a new paragraph should start." : "Find the mistake in this writing. Tap it!",
      sayInstruction: true,
      words: d.words, spots: d.spots, draw: d.draw, fixedText: d.fixedText, fixedLines: d.fixedLines,
      answer: id, choices: options, hint: d.why, spoken,
      readText: id === "paragraph" || id === "delete" || id === "insert" ? item.broken : spoken,
      speakAll: `Find the mistake. ${id === "paragraph" ? item.broken : id === "delete" || id === "insert" ? item.broken : spoken}`,
      feedback: Object.fromEntries(wrong.map((w) => [w, `That mark means “${MARKS[w].does}”. Does the mistake need that?`])),
    });
  }
  return questions;
}
