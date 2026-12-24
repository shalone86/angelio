import { hero } from "../hero.mjs";
const one = "cubes(1,1,1,gold)", ones = (n) => `${n}*cubes(1,1,1,gold)`, ten = "cubes(1,10,1,blue)", hun = "cubes(10,10,1,red)", tho = "cubes(10,10,10,green)";
const word = { 1: "fruit-tree boy", 2: "market-stall girl", 3: "latin-parish-big", 4: "study-globe old-ship", 5: "market-crates coin(25)@.8" };
const o = {
  hero: hero({ kids: ["boy2", "girl2"], things: [["cubes(1,10,1,blue)", -0.45, 0.1, 1.5, -20], ["cubes(1,10,1,blue)", -0.15, 0.2, 1.5, -20], ["cubes(10,10,1,red)", 0.35, -0.45, 1.25, -8], ["cubes(1,1,1,gold)", 0.05, 0.8, 0.24, 20], ["cubes(1,1,1,gold)", 0.4, 0.85, 0.24, -10], ["cubes(1,1,1,gold)", -0.35, 0.8, 0.24, 5], ["market-crates", 2.75, 0.25, 0.75, -20], ["windmill", -2.7, -0.35, 2.1, 18]] }),
  "topic-1": `2*${ten} ${ones(3)}`, "topic-2": `${hun} 2*${ten} ${ones(2)}`, "topic-3": `${tho} ${hun}`, "topic-4": "'100,000'/purple", "topic-5": "bill(1) coin(10) coin(1)", "topic-sense": '"3"/red "4"/blue "7"/gold',
  "1-meet": `10*^cubes(1,1,1,gold) = ${ten}`, "2-meet": `3*${ten} → ${hun}`, "3-meet": `${hun} → ${tho}`, "4-meet": "'10,000'/purple", "5-meet": "parts(10,1,blue) '0.1'/blue@.8",
  "est-round-10": "frog '40'/blue", "est-round-100": "cow '300'/red", "est-sum": "apple-bowl :?/purple", "est-any": "'9,870'/blue → '10,000'/red", "4-zeros": "'5,000'/red - '1'/gold", "5-align": "'2.50'/blue + '1.75'/red",
  "sense-2": `${ten} ${ones(4)}`, "sense-cmp2": '"52"/red > "25"/blue', "sense-3": `2*${hun} ${ten}`, "sense-cmp3": '"109"/blue < "190"/red', "sense-evenodd": "2*block(green,1) block(red,1)", "sense-4": `${tho} 2*${hun}`, "sense-6": "'205,340'/purple", "sense-cmp": "'45,000'/blue < '54,000'/red", "sense-x10": `${ten} → ${hun}`, "sense-dec": "coin(1) coin(10) bill(1)", "sense-dcmp": "'0.5'/red > '0.45'/blue", "sense-tenth": `parts(10,1,gold) '÷10'/red`,
  "tool-mat": `${hun} ${ten} ${ones(1)}`, "tool-show": '"3"/red "4"/blue "7"/gold',
};
const N = { 1: ["24", "13", "4"], 2: ["156", "238", "7"], 3: ["1,482", "2,365", "9"], 4: ["48,120", "35,900", "6"], 5: ["3.75", "1.50", "8"] }, C = ["blue", "red", "green", "purple", "orange"];
for (const g of [1, 2, 3, 4, 5]) {
  const [a, b, d] = N[g], c = C[g - 1], piece = { 1: `2*${ten}`, 2: hun, 3: tho, 4: `2*${tho}`, 5: "bill(1)" }[g];
  Object.assign(o, {
    [`${g}-warm`]: `${piece} shape(circle,gold)`, [`${g}-need`]: `${piece} :?/purple`, [`${g}-add`]: `'${a}'/${c} + '${b}'/gold`, [`${g}-sub`]: `'${a}'/${c} - '${d}'/red`, [`${g}-mix`]: `:+/green@1.6 ${piece} :-/red@1.6`,
    [`${g}-missing`]: `'${a.slice(0, -1)}?'/${c} + '${d}'/gold`, [`${g}-check`]: `'${a}'/${c} ✓/green@1.7`, [`${g}-word`]: word[g], [`${g}-add3`]: `'${g === 1 ? "12" : g === 2 ? "120" : "1,200"}'/blue + '${g === 1 ? "5" : "34"}'/red + '${g === 1 ? "3" : "6"}'/gold`,
    [`${g}-review`]: ["present shape(star,gold)", "king-cake shape(star,blue)", "treat-bowl shape(star,green)", "wedding-crown shape(star,gold)", "strawberry-cake shape(star,purple)"][g - 1],
  });
}
for (const id of ["4-add3", "5-add3", "4-warm", "5-warm", "4-missing", "5-missing"]) delete o[id]; // those grades have no such lesson
export default o;
