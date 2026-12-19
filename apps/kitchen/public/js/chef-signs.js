// A chef's SIGN (what the saint is known for) hangs in the kitchen's back wall, in one fixed spot, the same for every chef.
// His review (Dec 19, 2026): the chefs held their things up beside the head ("floating"); "maybe we can put all their items in the
// backdrop and not as idling with them". So the chefs hold nothing (tools/char-variation.py kitchen_chef) and the item is a small
// wooden plaque on the wall: setChef (scene.js) swaps it when the chef changes. St. Brigid has no plaque: she keeps her own cross
// of rushes in her model (he marked her GOOD). Made of blocks, like the decor (decor-kit.js); nothing is a light, nothing moves.
import { makeKit } from "./decor-kit.js";

/** Colors of the pictures ('.' is empty). */
const C = {
  W: "#d9a65a", w: "#8a5a2a", I: "#3c4048", i: "#8a909c", s: "#cfd6dc", S: "#f6f6f2", R: "#d92b3a", r: "#f06a7a", G: "#3f9a45", g: "#7fd070",
  Y: "#e8b838", B: "#c9a548", L: "#c98a32", l: "#e8b04f", P: "#8e5fd0", p: "#c9a0f0", C: "#f5ebd0", F: "#ff9a2a", O: "#ffd23a", D: "#7a5230",
  d: "#a8743c", N: "#b8222a", Q: "#b8662e", q: "#e0894a", n: "#f2f2ee",
};
export const BOARD = "#6a4a2a", PAPER = "#efe2c0";
export const COLS = 8, ROWS = 10; // the picture; the plaque adds one cell of frame around it

// Each picture: rows from the top, exactly 8 wide.
export const SIGN_ART = {
  // Sister Teresa: her big wooden spoon
  sister: ["..WWWW..", ".WWWWWW.", ".WWWWWW.", ".WWWWWW.", "..WWWW..", "...ww...", "...ww...", "...ww...", "...ww...", "...ww..."],
  // Brother Lawrence: the stew pot he prays beside, over a fire
  novice: ["..s..s..", ".s..s...", ".iiiiii.", "IIIIIIII", "IIIIIIII", "IIIIIIII", ".IIIIII.", "..F..F..", ".FOFOFO.", ".OOOOOO."],
  // St. Euphrosynos: the three apples from paradise, on a leafy branch
  autochop: ["....gGgG", "..gGRRG.", ".gRRRGg.", ".RRRwRR.", "RRRwwRR.", ".gGww...", "..Gw....", "..ww....", ".ww.....", "ww......"],
  // St. Paschal: the shepherd's crook
  fastcook: ["..wwww..", ".wwWWww.", ".ww..ww.", ".ww...w.", ".ww.....", ".ww.....", ".ww.....", ".ww.....", ".ww.....", ".ww....."],
  // St. Lawrence: the gridiron
  autoskillet: ["F.O.F.O.", "IIIIIIII", "II.II.II", "II.II.II", "IIIIIIII", "II.II.II", "II.II.II", "IIIIIIII", "...II...", "...II..."],
  // St. Hildegard: healing herbs and lavender, tied with a cord
  automeasure: ["pP..g.G.", "PpP.gGg.", ".PGgGGgG", "..GgGGG.", "...GGG..", "..YYYY..", "...ww...", "...ww...", "...ww...", "...ww..."],
  // St. Zita: her round loaf and her keys
  autobake: ["..llll..", ".lllLLl.", "lLLLLLLL", "LLLLLLLL", ".LLLLLL.", "........", ".BB.....", "B..BBBBB", ".BB.B.B.", "........"],
  // St. Martha: her ladle
  autoplate: ["..qqqq..", ".qQQQQq.", ".QQQQQQ.", "..QQQQ..", "...ww...", "...ww...", "...ww...", "...ww...", "...ww...", "...ww..."],
  // St. Benedict: his Rule (a red book with a gold cross)
  patient: ["NNNNNNNN", "NNNYYNNN", "NNYYYYNN", "NNNYYNNN", "NNNYYNNN", "NNNNNNNN", "NNNNNNNN", "CCCCCCCC", "CCCCCCCC", "NNNNNNNN"],
  // St. Elizabeth of Hungary: the bread in her basket turned to roses
  elizabeth: ["..R..r..", ".RRr.RRr", ".RRRrRRR", "..G.G.G.", "...G.G..", "DDDDDDDD", "DdDdDdDD", "DDDDDDDD", ".DDDDDD.", "..DDDD.."],
  // St. Honoratus: the baker's long peel with a loaf on it
  honoratus: ["..lll...", ".lLLLl..", ".WWWWWW.", "WWWWWWWW", ".WWWWWW.", "...ww...", "...ww...", "...ww...", "...ww...", "...ww..."],
  // St. Anthony of Padua: the lily and "St. Anthony's Bread"
  anthony: [".S.S.S..", "..SSS...", "..SYS...", "...G....", "..gG....", "...G.G..", "...G.LL.", "....LLLL", "....LLLL", "........"],
};

/** The sign of a chef id, or null (St. Brigid: she keeps her cross in her model). */
export const signOf = (id) => SIGN_ART[id] ?? null;
/** The ids that have a plaque. */
export const SIGN_IDS = Object.keys(SIGN_ART);

/** Where the plaque hangs (x/y of its bottom-center), the same for every chef. In play it hangs on the awning's front, right of the cook
 * (the one place every screen shape shows: the back wall is full of windows, shelf and the cook's head on a phone held upright, and the roof
 * is off the top of a wide screen). In the close view the camera stands low in front of the cook, so the awning is out of the picture:
 * there it hangs on the back wall beside the right window (`closeUp`). */
export const SIGN_AT = { x: 2.4, y: 5.0, z: -1.47 };
export const SIGN_AT_CLOSE = { x: 0.95, y: 3.6, z: -3.78 };
export const CELL = 0.11;

/** Builds a chef's plaque into `scene`; null for a chef with none. Returns { group, dispose }. */
export function buildChefSign(THREE, scene, id, { closeUp = false } = {}) {
  const art = signOf(id);
  if (!art) return null;
  const group = new THREE.Group(); group.name = `chef-sign:${id}`;
  const at = closeUp ? SIGN_AT_CLOSE : SIGN_AT;
  group.position.set(at.x, at.y, at.z); scene.add(group);
  const k = makeKit({ THREE, group, id: `sign-${id}` });
  const w = COLS + 2, h = ROWS + 2, c = CELL;
  k.S(w * c, h * c, c * 0.8, 0, 0, 0, BOARD);                      // the plaque
  k.S((w - 2) * c, (h - 2) * c, c * 0.3, 0, c, c * 0.5, PAPER);    // its cream face
  k.S(0.1, 0.1, 0.08, 0, h * c, 0, "#3a2c20");                      // the nail
  art.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === "." || !C[ch]) return;
    k.S(c, c, c * 0.6, (i - COLS / 2 + 0.5) * c, (ROWS - j) * c, c * 0.6, C[ch]);
  }));
  k.finish();
  return { group, dispose: () => { scene.remove(group); k.dispose(); } };
}
