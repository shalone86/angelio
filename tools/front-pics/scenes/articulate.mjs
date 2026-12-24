import { hero } from "../hero.mjs";

export default {
  hero: hero({ kids: ["girl", "boy2"], things: [["bubble(sh)", -0.05, 0.05, 1.05, 0], ["hand-bell", -0.45, 0.8, 0.45, 10], ["songbird", 0.55, 0.8, 0.4, -20], ["sailboat", -2.6, 0.05, 1.6, 22], ["sheep", 2.45, 0.4, 0.75, -35], ["fruit-tree", 2.95, -0.65, 2]] }),
  
  consonants: '"b"/red bell', vowels: '"a"/blue "e"/red "i"/green', "r-vowels": '"ar"/purple car',
  plosive: '"p"/red pizza', fricative: '"f"/blue fish', affricate: '"ch"/orange chick', nasal: '"m"/purple mushroom', liquid: '"l"/green lit-candle', voicing: '"z"/gold bee~-65',
  digraphs: '"sh"/blue sheep', trigraphs: '"igh"/purple shape(moon,gold)', "vowel-teams": '"oa"/blue sailboat', "magic-e": '"ake"/red king-cake', "bossy-r": '"or"/orange corn', silent: '"mb"/gray sheep',
  checkup: "page(3,1,green) bubble(…)", focus: "shape(star,gold) '?'/red", review: "book pencil(green)",
  pairs: "sheep sailboat", sentences: "page(2) girl", talk: "boy bubble(Hi!) girl2", learn: "3*book", chart: "grid(4,5,blue,3,gold)", homophones: "'sea'/blue = 'see'/red", progress: "3*shape(star,gold)",
};
