// How to say the Songbook's Slavonic, for whoever is recording it (his ask, Dec 29, 2026): each word sounded out in
// plain English letters with the strong syllable in capitals. No DOM.
// Sounds: "Pronunciation of Slavonic" in the Byzantine Catholic Hymnal (Metropolitan Cantor Institute, Pittsburgh, 2007)
// and the Institute's Carpatho-Rusyn alphabet sheet. Where a parish says it differently, the parish is right.

/** The sounds that aren't what English letters suggest: [as written, as sounded out here, like]. */
export const SOUNDS = [
  ["a", "ah", "father"], ["e", "eh", "bet"], ["i", "ee", "eve"], ["o", "oh", "more"], ["u", "oo", "moon"], ["y", "ih", "till"],
  ["j", "y", "yes"], ["c", "ts", "wits"], ["č", "ch", "church"], ["š", "sh", "show"], ["šč", "shch", "parish church"], ["ž", "zh", "pleasure"],
  ["ch", "kh", "loch"], ["h", "h", "happy, always breathed"], ["r", "r", "rolled"], ["ľ ň ď ť", "ly ny d' t'", "a tiny y after it: union"],
];

// The strong syllable of each word. BOOK: as marked in that hymnal's liturgy. ALSO: not marked there, so from the usual
// Church Slavonic accents (and Rusyn for the carol): the ones to check first if something sounds off.
const BOOK = `dostójno voístinnu blažíti bohoródicu prisnoblažénnuju preneporóčnuju máter bóha čestníjšuju cheruvím slávnijšuju sravnénija serafím istlínija
  slóva róždšuju súščuju veličájem allilúja amíň bezsmértnyj blahodarím blahoslovén blahoslovénno blahoslovím bláhaja bóhu bóže bóžij búdet búdi christé christós christú
  cárstvije darováv dolžnikóm dólhi dúcha hrjadýj hrobích hóspod hóspodi hóspodne iskušénije ispólň izbávi javísja jehó jehóže jesí jáko
  kripkíj lukávaho líta mnóhaja mértvych nasúščnyj nebesí nebesích nebés náša nášeho nášemu nébo nýni ostavľájem ostávi osánna pojém pojúščija
  poklonímsja pomíluj popráv pripadém sláva slávy smértiju spasí svjatáho svjatítsja svjatýj sýne sýnu tebé tebí tvojejá tvojá tvojé voskresýj
  voskrése vozrádujemsja víka vóľa výšnich zemlí zemľá ímja íže ótče živót žízni`;
const ALSO = `abý bižát blahích bláže bóžemu carjú dúše dúšy ispolňájaj javléj licá lovcý narodílsja nebésnyj nenavídjaščiji nisposláv nášim
  otdájmo očísti podáteľu poklón predvíčny premúdry pridíte prijdét prijdí prijšól rastočátsja savaót skvérny sokróvišče sotvorí spásu
  súščim tími ulovívyj utíšilsja utíšiteľu vezdí voskrísnit vovedí hóspoď vozveselímsja vrazí vselénnuju vselísja vsjákija zaspivájme ístiny
  čelovikoljúbče
  carjá cheruvími trójci ánhelskimi dorinosíma nevídimo nýňi obrazújušče otvéržim pečáľ podímem prinosjášče tájno trisvjatúju vsjákuju čínmi
  žitéjskuju životvorjáščej bohoródicy dúchu jedinoródnyj márii otcú slóve trójcy bezsmérten izvólivyj jedín neprelóžno prísno prisnoďívy rádi
  ráspnyjsja spasénija sproslavľájemyj svjatómu svjatýja víki vikóv voplotítisja vočelovíčivyjsja jordáňi sýna trójčeskoje holubíňi imenúja
  izvístvovaše javléjsja kreščájuščusja poklonénije prosviščéj rodíteľev slovesé svidíteľstvovaše utverždénije víďi vozľúblennaho`;
const ACUTE = { á: "a", é: "e", í: "i", ó: "o", ú: "u", ý: "y" };
const strong = new Map();
for (const w of `${ALSO} ${BOOK}`.trim().split(/\s+/)) {
  const vowels = [...w].filter((c) => /[aeiouyáéíóúý]/.test(c));
  strong.set([...w].map((c) => ACUTE[c] ?? c).join(""), vowels.findLastIndex((c) => ACUTE[c]));
}
// The 1958 carol sheet was printed without its hooks: "Prijsol" is prijšol, "Cest" is česť, "lud" is ľud.
const PRINTED = { prijsol: ["prij", "šol"], cest: ["česť"], lud: ["ľud"] };

const LETTERS = [["šč", "shch"], ["ch", "kh"], ["ij", "ee"], ["ľ", "ly"], ["ň", "ny"], ["ď", "dy"], ["ť", "ty"], ["č", "ch"], ["š", "sh"], ["ž", "zh"], ["c", "ts"],
  ["j", "y"], ["a", "ah"], ["e", "eh"], ["i", "ee"], ["o", "oh"], ["u", "oo"], ["y", "ih"]];
/** One syllable sounded out: "svja" → "svyah", "tyj" → "tihy". */
export function sayOne(syl) {
  let s = syl.toLowerCase().replace(/[^\p{L}]/gu, ""), out = "";
  while (s) {
    if (/^[ľňďť](?![aeiouy])/.test(s)) { out += `${{ ľ: "l", ň: "n", ď: "d", ť: "t" }[s[0]]}'`; s = s.slice(1); continue; } // no vowel after it: barely said
    const hit = LETTERS.find(([a]) => s.startsWith(a));
    out += hit ? hit[1] : s[0];
    s = s.slice(hit ? hit[0].length : 1);
  }
  return out;
}
/** A word's place of stress (which syllable, 0 first); -1 when it isn't known. One syllable: nothing to mark. */
export const strongOf = (syls) => {
  const w = syls.join("").toLowerCase().replace(/[^\p{L}]/gu, "");
  return strong.get(PRINTED[w]?.join("") ?? w) ?? -1;
};
/** A word from its syllables: ["Svja", "tyj"] → "svyah-TIHY". */
export function sayWord(syls) {
  const at = strongOf(syls), as = PRINTED[syls.join("").toLowerCase().replace(/[^\p{L}]/gu, "")] ?? syls;
  return as.map(sayOne).map((s, i) => (i === at && as.length > 1 ? s.toUpperCase() : s)).join("-");
}
/** A line's words as syllables, from the Songbook's own syllables(line) (songs hold a note with a null). */
export function wordsIn(sylls) {
  const out = [];
  for (const s of sylls ?? []) if (s.syl !== null) (out[s.word] ??= []).push(s.syl);
  return out.filter(Boolean).flatMap((w) => (/[ ~]/.test(w[0]) ? [[w[0].split(/[ ~]/)[0]], [w[0].split(/[ ~]/)[1], ...w.slice(1)]] : [w]));
}
/** The whole line sounded out. */
export const sayLine = (sylls) => wordsIn(sylls).map(sayWord).join("  ");
