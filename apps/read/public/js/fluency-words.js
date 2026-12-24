// Read Together's word knowledge: which words a reader can sound out at each level, and how each word splits into
// chunks ("sh|i|p", "c|a:ay|k|e:", "rab|bit"). The chunk sounds themselves are Letter Lane's (apps/letters/public/js/
// phonics.js: CHUNK_SOUNDS, LETTERS, chunks()), passed in as `P`, so there is one table of sounds.
//
// How a word is looked up (lookup(), first match wins):
//   1. a heart word at this level (a word to know by sight: the, was, said), unless the level has graduated it (he, me…)
//   2. the Studio's own words (extra.words), then OVERRIDES below (hand-checked), then Letter Lane's lesson words
//   3. a rule-based splitter: one-syllable words are cut into graphemes (sh, ai, a_e, ar…), each with a level;
//      longer words are cut into syllables (rab|bit, jump|ing), every syllable checked the same way
//   4. a word whose level is higher than the passage's level, or that nothing can split, is a problem.
// Works in the browser and in the Worker (no imports): it needs only P = { chunks, wordOf, CHUNK_SOUNDS, PATTERNS }.

export const LEVELS = [
  { id: 1, name: "Short vowels", about: "cat, sit, hop: sound-it-out words, plus the first words we just know" },
  { id: 2, name: "Digraphs & blends", about: "ship, chat, stop, jump: two letters that make one sound, and blends" },
  { id: 3, name: "Magic e", about: "cake, bike, home: a quiet e at the end, plus tch and dge" },
  { id: 4, name: "Vowel teams", about: "rain, feet, boat, night, moon: two vowels working together" },
  { id: 5, name: "Bossy r & more", about: "car, fork, bird, coin, cloud: r-controlled vowels, oi, ou, ow, soft c and g" },
  { id: 6, name: "Two-part words", about: "rabbit, jumping, candle, station: longer words read in chunks" },
  { id: 7, name: "Longer stories", about: "third-grade stories with bigger words" },
  { id: 8, name: "Word parts", about: "fourth-grade stories: long words by syllable, ph and gh, mis-, non-, over-, under-, sub-, -er, -or, -ist" },
  { id: 9, name: "Roots", about: "fifth-grade stories: tele, photo, port, spect, tract, -sion, -sure, -ous, -able" },
];
export const MAX_LEVEL = LEVELS.length;

// ── words we just know (shown with a heart, no chunks). Each list is NEW at that level; lower levels carry on up. ──
export const HEARTS = {
  1: "a I the to of is his has was as you are for or he she we me be no go so do my said and have put they one two who what Jesus Mary Joseph Amen Christ Christmas angel",
  2: "your her here there where were come some by very friend little want give live many any",
  3: "Virgin love once only other another people would could should again because water walk talk their eyes own over before after",
  4: "Lord Easter heart read gone been does goes done every",
  5: "priest prayer about through thought though enough laugh whole choir",
  6: "altar Advent Christmas Easter early earth school sure picture people's",
  7: "beautiful neighbor built money work word guard mother other warm brought honey Daniel Bethlehem shepherd shepherds quiet delicious neighborhood favorite orange idea",
  8: "brother guide half says",
  9: "lose move world",
};
// A heart word that becomes sound-out-able: from this level it is split like any other word.
export const GRADUATE = { he: 3, she: 3, we: 3, me: 3, be: 3, go: 3, no: 3, so: 3, my: 4, by: 4, and: 2, her: 5, for: 5, or: 5, lord: 5 };

// Words the rules would split wrongly: they are never auto-split. Each must be a heart word or an OVERRIDE.
export const IRREGULAR = new Set(`was were are have give live love some come done none gone one once none two who whom whose what where there here
 their they the said says again against any many very every friend people eye eyes does goes do to of
 put push pull full bull bush sure pure could would should you your youth young touch country double trouble enough
 through though thought bought brought ought rough tough laugh cough water other mother brother another month monkey money honey
 front wonder oven won ton son some above glove dove shove move prove lose whose
 want wash watch was wand wasp swan swap swat what wallet warm war ward wart wore worm word work world worth worse
 been bread head dead ready heavy breath instead weather feather leather great break steak
 heart hearts learn early earth heard search pearl bear wear pear swear tear
 push busy bury build built guess guest guide guard
 walk talk chalk half calf folk yolk would
`.split(/\s+/).filter(Boolean));

const HARD_G = new Set("get gets gift gifts girl girls give gill gig geese gear begin together tiger target forget".split(" "));
const LONG_OW = new Set("bowl snow grow show know slow low blow row tow flow glow throw yellow window pillow follow below own grown blown shown crow bow".split(" "));
const LONG_I = new Set("find kind mind wild child mild blind grind behind remind".split(" "));
const LONG_O = new Set("old cold gold hold told fold bold sold most post both host mold scold".split(" "));
const AW_A = new Set("all ball call fall tall wall small hall mall stall".split(" "));
const VOICED_S = new Set("rose nose those these hose pose chose wise rise noise".split(" "));

// ── hand-checked words: [spec, level] ("~" first = word parts; the voice says each part) ──
export const OVERRIDES = {
  city: ["c:sss|i|t|y:ee", 5], he: ["h|e:ee", 3], she: ["sh|e:ee", 3], we: ["w|e:ee", 3], me: ["m|e:ee", 3], be: ["b|e:ee", 3], go: ["g|o:oh", 3], no: ["n|o:oh", 3], so: ["s|o:oh", 3], hi: ["h|i:eye", 3],
  my: ["m|y:eye", 4], by: ["b|y:eye", 4], buy: ["b|u|y:eye", 4],
  all: ["a:aw|ll", 4], also: ["~al|so", 6],
  bread: ["b|r|ea:eh|d", 4], head: ["h|ea:eh|d", 4], dead: ["d|ea:eh|d", 4], ready: ["~read:red|y:ee", 6], families: ["~fam|i|lies", 7], stories: ["~sto|ries", 7], tomatoes: ["~to|ma|toes", 7], donkey: ["~don|key", 7],
  ceiling: ["~ceil:seel|ing", 7], hymn: ["h|y:ih|mn:mmm", 7], patience: ["~pa|tience:shuns", 7], easier: ["~ea:ee|si|er", 7], family: ["~fam|i|ly", 6], coming: ["~com:kum|ing", 6], breath: ["b|r|ea:eh|th", 4], weather: ["~weath|er", 6],
  great: ["g|r|ea:ay|t", 4], break: ["b|r|ea:ay|k", 4],
  book: ["b|oo|k", 4], look: ["l|oo|k", 4], good: ["g|oo|d", 4], cook: ["c|oo|k", 4], foot: ["f|oo|t", 4], wood: ["w|oo|d", 4], took: ["t|oo|k", 4], hook: ["h|oo|k", 4], shook: ["sh|oo|k", 4], stood: ["s|t|oo|d", 4],
  full: ["f|u:oo|ll", 2], pull: ["p|u:oo|ll", 2],
  bear: ["b|ear:air", 5], pear: ["p|ear:air", 5], wear: ["w|ear:air", 5], learn: ["l|ear:er|n", 5], early: ["~ear|ly", 6], heard: ["h|ear:er|d", 5], earth: ["ear:er|th", 5],
  walk: ["w|a:aw|l|k", 5], talk: ["t|a:aw|l|k", 5], chalk: ["ch|a:aw|l|k", 5],
  fire: ["f|ire:fyer", 5], tire: ["t|ire:tyer", 5], hire: ["h|ire:hyer", 5], wire: ["w|ire:wyer", 5],
  want: ["w|a:aw|nt", 4], wash: ["w|a:aw|sh", 4], watch: ["w|a:aw|tch", 4],
  door: ["d|oor:or", 4], doors: ["d|oor:or|s:zzz", 4], floor: ["fl|oor:or", 4], four: ["f|our:or", 5], fourth: ["f|our:or|th", 5], soup: ["s|ou:oo|p", 5],
  pies: ["p|ie:eye|s:zzz", 4], pressed: ["pr:pruh|e|ss|ed:t", 6], puppies: ["~pup|pies:peez", 6], someone: ["~some:sum|one:wun", 7],
  // 4th and 5th grade stories
  above: ["~a:uh|bove:buv", 8], babies: ["~ba:bay|bies:beez", 8], believe: ["~be:bih|lieve:leev", 8], building: ["~build:bild|ing", 8], friendly: ["~friend:frend|ly", 8],
  front: ["fr|o:uh|nt", 8], giant: ["~gi:jy|ant:unt", 8], instead: ["~in|stead:sted", 8], leather: ["~leath:leth|er", 8], museum: ["~mu:myoo|se:zee|um", 8],
  piano: ["~pi:pee|an|o:oh", 8], radio: ["~ra:ray|di:dee|o:oh", 8], science: ["~sci:sy|ence:unss", 8], trouble: ["~trou:truh|ble:bul", 8], won: ["w|o:uh|n", 8], wore: ["w|ore:or", 8],
  theo: ["~the:tee|o:oh", 8], leo: ["~le:lee|o:oh", 8],
};

// Longer words whose best split isn't what the syllable rules guess (level 7 unless a lower level uses them).
const SPLIT_WORDS = `be|comes col|or cov|ered:erd eve|ning ev|ery|one flow|ers grown|ups har|vest lem|on|ade li|brar|y par|ish prac|tice:tis shiv|er|ing ev|ery|thing
 side|walk some|thing sun|flow|ers tow|el trav|el|ed veg|e|ta|bles vil|lage:lij vis|it with|out wood|en work|ers ar|rived:rivd car|ried:reed
 cel|e|brate cel|e|bra|tion com|fort|a|ble cour|age:ij dis|cov|ered:erd an|i|mals au|tumn:tum riv|er snow|flakes`.split(/\s+/).filter(Boolean);
// The same for two-part words that need their sounds spelled out (level 6: they're no harder than rabbit).
const SPLIT_6 = `al|read:red|y:ee an:en|y:ee|one:wun au:aw|gust base|ball bur:bair|ied:eed but|ter|fly care|ful|ly cat|er|pil|lar chal|lenged:lenjd
 choc:chawk|o:uh|late:lit con|test cool|ers cous:kuz|in co:koh|zy:zee cra:kray|ters crea:kree|tures:cherz de:dih|cid:syd|ed:id di:dih|rec|tor:ter dol|phins
 draw|er dri:dry|ver ea:ee|sel:zul ev|er fa:fah|ther fin|ished:isht fo:foh|cus:kus fran|cis:sis fri:fry|day ga:guh|rage:rahzh gath|ered:erd
 han|dle:dul|bars help|er her:hair|on:un hous|es:iz im|por|tant:tunt i:eye|ron:urn ja:jay|da:duh ju:joo|pi:pih|ter la:lay|ter laun:lawn|dry:dree
 lu:loo|cy:see ma:muh|chine:sheen mes|sy:see met|al:ul met|als:ulz mod|el:ul mon:mun|day mu:myoo|sic:zik nev|er no:noh|bod|y:ee noi|sy:zee note|book
 no:noh|ticed:tist no:noh|vem|ber o:oh|cean:shun of:uh|fi:fih|cial:shul o:oh|pened:pund pa:pay|per pen|ny:nee plan|et play|er play|ers post:pohst|ers
 prac|ticed:tist pre:prih|dic|tion prin|ci:sih|pal:pul pri:pree|ya prom|ise:is prom|ised:ist re:rih|mem|ber re:rih|sults ro:roh|sa:zuh rum|bled:buld
 sec|ond:und se:see|cret:krit sil|ly:lee sing|ers some:sum|day sub|ma:muh|rine:reen sur:ser|prised:pryzd ta:tay|bles:bulz to:tuh|geth|er trick|i:ee|est
 van|ish vis|it|ed:id vis|it|ors:erz wheth|er wig|gled:guld wob|bled:buld dur|ing liv|ing cho:choh|sen:zun de:dih|cem|ber u:yoo|ni:nee`.split(/\s+/).filter(Boolean);
for (const spec of SPLIT_WORDS) OVERRIDES[spec.split("|").map((x) => x.split(":")[0]).join("")] = [`~${spec}`, 7];
for (const spec of SPLIT_6) OVERRIDES[spec.split("|").map((x) => x.split(":")[0]).join("")] = [`~${spec}`, 6];
OVERRIDES.weather = ["~weath:weth|er", 6];

// ── graphemes: [letters, level, own sound or null] ──
const CONS = [
  ...[..."bcdfghjklmnprstvwxz"].map((t) => [t, 1]), ["y", 1],
  ["ck", 1], ["ll", 1], ["ss", 1], ["ff", 1], ["zz", 1],
  ["sh", 2], ["ch", 2], ["th", 2], ["wh", 2], ["qu", 2],
  ...["bl", "br", "cl", "cr", "dr", "fl", "fr", "gl", "gr", "pl", "sk", "sl", "sm", "sn", "sp", "st", "sw", "tr", "nd", "nt", "mp", "ft", "lk"].map((t) => [t, 2]),
  ["pr", 2, "pruh"], ["tw", 2, "twuh"], ["sc", 2, "skuh"],
  ["tch", 3], ["dge", 3],
  ["ph", 5, "fff"], ["kn", 5], ["wr", 5], ["mb", 5],
];
const NUC = [ // vowel groups (one per one-syllable word)
  ...[..."aeiou"].map((t) => [t, 1]),
  ["ang", 2, "ang"], ["ing", 2], ["ong", 2], ["ung", 2, "ung"], ["ank", 2, "ank"], ["ink", 2], ["onk", 2, "onk"], ["unk", 2],
  ["ai", 4], ["ay", 4], ["ee", 4], ["ea", 4], ["oa", 4], ["igh", 4], ["oo", 4], ["ew", 4], ["ue", 4], ["au", 4], ["aw", 4],
  ["ar", 5], ["or", 5], ["er", 5], ["ir", 5], ["ur", 5], ["oi", 5], ["oy", 5], ["ou", 5], ["ow", 5], ["air", 5, "air"], ["ear", 5, "eer"],
];
const byLen = (list) => [...list].sort((a, b) => b[0].length - a[0].length);
const CONS_S = byLen(CONS), NUC_S = byLen(NUC);
const LONG = { a: "ay", e: "ee", i: "eye", o: "oh" };
const isV = (ch) => "aeiou".includes(ch);

/** The spec part for a grapheme: "t" or "t:sound" (the sound only when it isn't what Letter Lane would say anyway). */
const part = (t, own) => (own ? `${t}:${own}` : t);

/**
 * One-syllable word → { parts, level } or null. Longest graphemes first, backtracking; exactly one vowel group.
 * parts are spec pieces ("c", "a:ay", "e:").
 */
function parseOne(w) {
  const n = w.length;
  const out = [];
  let best = null;
  const tryAt = (i, nuclei, level, magicEnd) => {
    if (best) return;
    if (i === n) { if (nuclei === 1) best = { parts: out.slice(), level }; return; }
    const rest = w.slice(i), ch = w[i];
    const push = (p, lvl, adv, nn = nuclei, me = magicEnd) => { out.push(p); tryAt(i + adv, nn, Math.max(level, lvl), me); out.pop(); };
    // a quiet e at the very end
    if (ch === "e" && out.length && (i === n - 1 || (i === n - 2 && w[n - 1] === "s" && magicEnd))) {
      if (magicEnd) return push("e:", 1, 1);
      const prev = out[out.length - 1];
      if (nuclei === 1 && /^(c:sss|g:juh|s|v|z|th)$/.test(prev)) return push("e:", 5, 1);
    }
    if (isV(ch)) {
      // magic e: vowel + one consonant (or sh, ch, th) + e at the end
      const m = /^(sh|ch|th|[bcdfgjklmnpqrstvwxz])es?$/.exec(rest.slice(1));
      if (m && nuclei === 0) {
        const long = ch === "u" ? (/[rjl]$|ch$/.test(w.slice(0, i)) ? "oo" : "yoo") : LONG[ch];
        out.push(`${ch}:${long}`);
        // the consonant is read by the next steps; flag that the final e is quiet
        tryAt(i + 1, 1, Math.max(level, 3), true);
        out.pop();
        if (best) return;
      }
      for (const [t, lvl, own] of NUC_S) {
        if (!rest.startsWith(t) || nuclei) continue;
        let o = own, l = lvl;
        if (t === "ow" && LONG_OW.has(w)) { o = "oh"; l = 4; }
        if (t.length === 1 && i === n - 1 && n > 1) continue; // a short vowel can't end a word (me, go, hi)
        if (t === "a" && AW_A.has(w)) { o = "aw"; l = 4; }
        if (t === "i" && LONG_I.has(w)) { o = "eye"; l = 4; }
        if (t === "o" && LONG_O.has(w)) { o = "oh"; l = 4; }
        push(part(t, o), l, t.length, 1);
        if (best) return;
      }
      return;
    }
    // y: a consonant before a vowel; a vowel (eye) at the end of a one-vowel word (my, fly)
    if (ch === "y") {
      if (i < n - 1 && isV(w[i + 1]) && !nuclei) { push("y", 1, 1); if (best) return; }
      if (i === n - 1 && nuclei === 0 && n > 1 && !/[aeiou]/.test(w.slice(0, i))) return push("y:eye", 4, 1, 1);
      if (i < n - 1 || nuclei) return;
    }
    // c and g before e, i, y are soft; they are hard elsewhere
    if (ch === "c" && w[i + 1] && "eiy".includes(w[i + 1])) return push("c:sss", magicEnd && w[i + 1] === "e" && (i === n - 2 || (i === n - 3 && w[n - 1] === "s")) ? 3 : 5, 1);
    if (ch === "g" && w[i + 1] && "eiy".includes(w[i + 1]) && !HARD_G.has(w)) return push("g:juh", magicEnd && w[i + 1] === "e" && (i === n - 2 || (i === n - 3 && w[n - 1] === "s")) ? 3 : 5, 1);
    for (const [t, lvl, own] of CONS_S) {
      if (!rest.startsWith(t)) continue;
      if (t === "mb" && i + 2 !== n) continue;
      if (t === "y") continue;
      push(part(t, own), lvl, t.length);
      if (best) return;
    }
  };
  tryAt(0, 0, 1, false);
  if (!best) return null;
  // -s says z after a voiced sound (dogs, pigs, hens) and s after a quiet one (cats, caps)
  const p = best.parts, last = p.length - 1;
  if (last > 0 && p[last] === "s" && w.endsWith("s") && !w.endsWith("ss")) {
    const stem = parseOne(w.slice(0, -1));
    if (stem && w.length > 3) {
      const prev = [...stem.parts].reverse().find((x) => !x.endsWith(":"))?.split(":")[0] ?? "";
      p[last] = /(^|[^h])(p|t|k|ck|f|ff|c)$|th$/.test(prev) && !/sh$|ch$/.test(prev) ? "s" : "s:zzz";
      if (/(sh|ch|x|z|ss|s)$/.test(prev)) return null; // that needs -es: a longer word
    }
  }
  if (VOICED_S.has(w)) { const i = p.indexOf("s"); if (i >= 0) p[i] = "s:zzz"; }
  return best;
}

// ── syllables (level 6 and up) ──
// Word beginnings that come off whole: [letters, level, own sound or null]. Longest are tried first.
// (uni-, bi-, tri- and the Latin roots come from Letter Lane's hand-checked words: as guesses they split too many words wrongly.)
const PREFIX_LIST = [["un", 6], ["re", 6], ["dis", 6], ["pre", 6], ["mis", 6], ["non", 6], ["over", 6], ["under", 6], ["sub", 6], ["trans", 6],
  ["tele", 9, "telluh"], ["micro", 9, "mykroh"], ["auto", 9, "awtoh"], ["photo", 9, "fohtoh"]];
const PREFIX = new Map(PREFIX_LIST.map(([t, level, own]) => [t, { spec: part(t, own), level }]));
const PREFIX_S = [...PREFIX.keys()].sort((a, b) => b.length - a.length);
const PREFIXES = ["un", "re", "dis", "pre", "mis"]; // the ones that are just syllables anywhere in a word
const ENDINGS = { ing: 6, ed: 6, er: 6, est: 6, ly: 6, ful: 6, less: 6, ness: 6, ment: 6, tion: 6, ture: 6, es: 6, y: 6, le: 6, sion: 7, ous: 7, ious: 7, able: 7, ible: 7, cial: 7, tial: 7, cian: 7, ish: 6, en: 6, ier: 7, iest: 7 };
const BLEND_ON = new Set("bl br cl cr dr fl fr gl gr pl pr sc sk sl sm sn sp st sw tr tw sh ch th wh qu str spr scr spl thr shr squ".split(" "));
const vowelLike = (w, i) => isV(w[i]) || (w[i] === "y" && i > 0 && !isV(w[i - 1]) && !(i < w.length - 1 && isV(w[i + 1])));

/** Cut a longer word into syllables: "rab|bit", "ti|ger", "jump|ing". A best guess: the Studio and OVERRIDES fix the odd ones. */
export function syllabify(word) {
  let w = word, tail = [], magic = null;
  // endings that stand alone
  const peel = (suf, min = 2) => { if (w.endsWith(suf) && w.length - suf.length >= min) { tail.unshift(suf); w = w.slice(0, -suf.length); return true; } return false; };
  const head = [];
  const prefix = () => { for (const p of PREFIX_S) if (w.startsWith(p) && w.length - p.length >= 3 && !IRREGULAR.has(w.slice(p.length)) && parseOne(w.slice(p.length))) { head.push(p); w = w.slice(p.length); return; } };
  prefix();
  if (/[^aeiouy]les?$/.test(w) && w.length > 4) { const m = /([^aeiouy]les?)$/.exec(w); tail.unshift(m[1]); w = w.slice(0, -m[1].length); }
  else if (!(peel("tion") || peel("sion") || peel("ture") || peel("ing") || peel("ed") || peel("ly") || peel("ful") || peel("less") || peel("ness") || peel("ment") || peel("est"))) {
    if (/[^aeiou]es$/.test(w) && /(ch|sh|x|ss|zz|s|z)es$/.test(w)) peel("es");
  }
  if (tail[0] === "ing" || tail[0] === "ed" || tail[0] === "est") {
    // running → run|ning, hopped → hop|ped
    const l = w[w.length - 1];
    if (w.length > 3 && w[w.length - 2] === l && !isV(l) && !"lsfz".includes(l)) { w = w.slice(0, -1); tail[0] = l + tail[0]; }
    // making → mak|ing, the mak said "make": a quiet e dropped before the ending (one short vowel, one consonant)
    else if (/^[^aeiou]*[aeiou][bcdfgklmnprstvz]$/.test(w) && !/^[^aeiou]*[aeiou](ck|ll|ss)$/.test(w)) { const one = parseOne(`${w}e`); if (one?.parts.slice(-1)[0] === "e:") magic = `${w}e`; }
  }
  if (!head.length) prefix(); // un|lock|ing: the beginning comes off once the ending has
  const core = splitCore(w);
  const out = [...head, ...core, ...tail].filter(Boolean);
  out.head = head.length;
  if (magic) out.magic = magic; // the stem's own sound (core is that one syllable)
  return out;
}
function splitCore(w) {
  if (!w) return [];
  // vowel groups
  const groups = [];
  for (let i = 0; i < w.length;) {
    if (vowelLike(w, i)) { let j = i + 1; while (j < w.length && isV(w[j])) j++; groups.push([i, j]); i = j; } else i++;
  }
  // a quiet final e (cake) belongs to the syllable before it
  if (groups.length > 1) { const [a, b] = groups[groups.length - 1]; if (b === w.length && w.slice(a, b) === "e" && !isV(w[a - 1] ?? "a")) groups.pop(); }
  if (groups.length <= 1) return [w];
  const cuts = [];
  for (let g = 0; g < groups.length - 1; g++) {
    const end = groups[g][1], next = groups[g + 1][0], cons = w.slice(end, next);
    if (cons.length === 0) cuts.push(end);
    else if (cons.length === 1) cuts.push(end); // V|CV: ti|ger
    else if (/^(ck)/.test(cons)) cuts.push(end + 2);
    else if (cons.length === 2 && BLEND_ON.has(cons) && cons[0] !== "s") cuts.push(end);
    else if (cons.length === 2) cuts.push(end + 1);
    else cuts.push(BLEND_ON.has(cons.slice(-2)) ? end + cons.length - 2 : end + cons.length - 1);
  }
  const out = []; let prev = 0;
  for (const c of cuts) { out.push(w.slice(prev, c)); prev = c; }
  out.push(w.slice(prev));
  return out;
}

/** One syllable of a longer word: its spec piece (with its own sound when the voice would say it wrong) and its level, or null. */
function syllableOk(s) {
  if (ENDINGS[s]) return { spec: s === "y" ? "y:ee" : s === "sion" ? "sion:zhun" : s, level: ENDINGS[s] };
  if (/^[bcdfghjklmnpqrstvwxz]le$/.test(s)) return { spec: `${s}:${s.slice(0, -2)}ul`, level: 6 };
  if (/^[bcdfghjklmnpqrstvwxz]les$/.test(s)) return { spec: `${s}:${s.slice(0, -3)}ulz`, level: 6 };
  if (/^(ed|ing|es)$/.test(s.replace(/^[bcdfghjklmnpqrstvwxz]/, ""))) return { spec: s, level: 6 };
  if (PREFIXES.includes(s)) return { spec: s, level: 6 };
  const one = parseOne(s);
  if (one) return { spec: s, level: Math.max(one.level, 6) };
  // an open syllable ends in a long vowel: ba|by, ti|ger, mu|sic
  const m = /^(.*?)([aeiou])$/.exec(s);
  if (m) {
    const on = m[1] === "" ? { parts: [], level: 1 } : parseCons(m[1]);
    if (on) return { spec: s, level: 6 };
  }
  if (/^[bcdfghjklmnpqrstvwxz]*y$/.test(s) && s.length <= 3) return { spec: `${s}:${s.slice(0, -1)}ee`, level: 6 };
  return null;
}
function parseCons(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    const t = CONS_S.find(([x]) => s.startsWith(x, i) && x !== "mb");
    if (!t) return null;
    out.push(t[0]); i += t[0].length;
  }
  return { parts: out, level: 2 };
}

// ── the lookup ──
const norm = (w) => String(w).toLowerCase().replace(/[’‘]/g, "'");
/** { kind: "heart" | "chunks", spec?, syl?, level } or { kind: "unknown" } (no way to split it) */
export function makeLexicon(P, extra = {}) {
  const hearts = new Map();
  for (const [lv, text] of Object.entries(HEARTS)) for (const w of text.split(/\s+/)) if (w) hearts.set(norm(w), Math.min(hearts.get(norm(w)) ?? 99, Number(lv)));
  for (const [w, lv] of Object.entries(extra.hearts ?? {})) hearts.set(norm(w), Math.min(hearts.get(norm(w)) ?? 99, Number(lv) || 1));
  const own = new Map();
  for (const [w, v] of Object.entries(extra.words ?? {})) if (v && typeof v.spec === "string") own.set(norm(w), { spec: v.spec.replace(/^~/, ""), syl: !!v.syl || v.spec.startsWith("~"), level: Number(v.level) || 7 });
  const book = new Map(); // Letter Lane's hand-made words, with the level of their lesson
  const lvlOf = (id) => (/^k-short|^k-ck|^k-plural/.test(id) ? 1 : /^k-sh|^g1-blends/.test(id) ? 2 : /^g1-magic|tch/.test(id) ? 3 : /^g2-ai|^g2-oa|^g2-y|^g3-oo/.test(id) ? 4 : /^g2-r|^g2-oi|^g2-soft|^g3-silent/.test(id) ? 5
    : /^g4-/.test(id) ? 8 : /^g5-/.test(id) ? 9 : 6);
  for (const pat of P.PATTERNS ?? []) {
    if (pat.wordParts && !/^g[45]-/.test(pat.id)) continue; // 4th and 5th grade word parts are hand-checked: use them
    for (const spec of [...pat.pictures.map((x) => x[0]), ...pat.words]) {
      const w = P.wordOf(spec).toLowerCase();
      if (!book.has(w)) book.set(w, { spec, syl: !!pat.syllables, level: lvlOf(pat.id) });
    }
  }
  const cache = new Map();
  const cleanSyl = (spec) => spec.replace(/^~/, "");

  function analyze(w) {
    if (own.has(w)) return { kind: "chunks", ...own.get(w) };
    const o = OVERRIDES[w] ?? OVERRIDES[w[0].toUpperCase() + w.slice(1)];
    if (o) return { kind: "chunks", spec: cleanSyl(o[0]), syl: o[0].startsWith("~"), level: o[1] };
    if (IRREGULAR.has(w) || (w.endsWith("s") && IRREGULAR.has(w.slice(0, -1)))) {
      const b = book.get(w); // a Letter Lane lesson that teaches this one (heavy, cough) has it hand-checked
      return b ? { kind: "chunks", spec: b.spec, syl: b.syl, level: b.level } : { kind: "unknown", why: "irregular" };
    }
    // possessive: Mom's → mom + 's
    const poss = /^(.*)'s$/.exec(w);
    if (poss) {
      const b = analyze(poss[1]);
      if (b.kind === "chunks") return { ...b, spec: `${b.spec}|'s:${/(p|t|k|f|th)$/.test(poss[1]) ? "sss" : "zzz"}` };
      return { kind: "unknown", why: "possessive" };
    }
    if (!/^[a-z]+$/.test(w)) return { kind: "unknown", why: "letters" };
    const one = parseOne(w);
    if (one) return { kind: "chunks", spec: one.parts.join("|"), syl: false, level: one.level };
    const b = book.get(w);
    if (b) {
      // a 4th or 5th grade lesson word that the rules could already read earlier keeps that earlier level (tiger, visit)
      const r = b.level > 7 ? rules(w) : null;
      return { kind: "chunks", spec: b.spec, syl: b.syl, level: r?.kind === "chunks" ? Math.min(b.level, r.level) : b.level };
    }
    return rules(w);
  }
  function rules(w) {
    const sy = syllabify(w);
    if (sy.length > 1) {
      let level = 6;
      const parts = [];
      for (let i = 0; i < sy.length; i++) {
        const r = i < sy.head ? PREFIX.get(sy[i]) : syllableOk(sy[i]);
        if (!r) return { kind: "unknown", why: `syllable ${sy[i]}`, guess: sy.join("|") };
        parts.push(sy.magic && `${sy[i]}e` === sy.magic && r.spec === sy[i] ? `${sy[i]}:${sy.magic}` : r.spec); level = Math.max(level, r.level);
      }
      // -s at the end of a longer word is part of the last syllable; -ed says t, d or id
      return { kind: "chunks", spec: fixEd(parts, sy), syl: true, level };
    }
    return { kind: "unknown", why: "rules" };
  }
  function fixEd(parts, sy) {
    const k = parts.length - 1;
    if (sy[k] === "ed" || /^.ed$/.test(sy[k])) {
      const stem = sy.slice(0, k).join("");
      const sound = /[td]$/.test(stem) ? "id" : /(p|k|f|s|x|sh|ch|th|c)$/.test(stem) ? "t" : "d";
      parts[k] = `${sy[k]}:${sy[k].length > 2 ? sy[k][0] + (sound === "id" ? "id" : sound) : sound === "id" ? "id" : sound === "t" ? "tuh" : "duh"}`;
    }
    return parts.join("|");
  }
  /** What to do with `word` in a passage at `level`. */
  function lookup(word, level = MAX_LEVEL) {
    const w = norm(word);
    let h = hearts.get(w);
    if (h === undefined && w.length > 3 && w.endsWith("s")) h = hearts.get(w.slice(0, -1)); // neighbors, words
    if (h === undefined && w.endsWith("'s")) h = hearts.get(w.slice(0, -2)); // the angel's song
    const g = GRADUATE[w];
    if (h !== undefined && h <= level && !(g !== undefined && g <= level)) return { kind: "heart", level: h };
    if (!cache.has(w)) cache.set(w, analyze(w));
    const r = cache.get(w);
    if (r.kind === "chunks" && r.level > level) {
      // a word to know by sight at this level counts even if it is a higher-level pattern (it was caught above); else too hard
      return { kind: "hard", level: r.level, spec: r.spec, syl: r.syl };
    }
    return r;
  }
  return { lookup, hearts, analyze: (w) => analyze(norm(w)), has: (w) => hearts.has(norm(w)) };
}

// ── passage text → words ──
/** "Sam sat." → [{ w: "Sam", key: "sam", i }, { text: "." } …] : pieces in order. */
export function pieces(text) {
  const out = [];
  for (const m of String(text).matchAll(/[A-Za-z]+(?:['’][A-Za-z]+)*|[^A-Za-z\s]+|\s+/g)) {
    const t = m[0];
    if (/^[A-Za-z]/.test(t)) out.push({ word: t, key: norm(t) });
    else out.push({ text: t });
  }
  return out;
}
/** Sentences of a page, keeping their punctuation: "Hi. Go!" → ["Hi.", "Go!"]. */
export const sentences = (text) => String(text).trim().match(/[^.!?]+[.!?”"]*(?:\s|$)/g)?.map((s) => s.trim()).filter(Boolean) ?? [String(text).trim()];
export const wordsOf = (text) => pieces(text).filter((p) => p.word).map((p) => p.key);
