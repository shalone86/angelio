// Idle poses try-out (docs/wip/idle.md): standing poses made in code from his own stand frame, the way the engine
// already makes the sign of the cross (sheetFrames in workshop/three/core.js): only the arms move, the same sleeve and
// hand colors, never longer. Cells are [x, y, z, "#color"] (whole numbers, y up, +z the face), as in the engine.
// A pose a body can't do (arms too short, a dress with no pockets, something in the way) gives null: he just stands.
const key = (x, y, z) => `${x},${y},${z}`;

/** His arms, found from his eyes: { cX, sh (shoulder row), zf (the face's plane), zb (the body's), arms: { "-1": [...], "1": [...] }, n, trousers } or null. */
export function armInfo(cells, eyes = "#0066ff") {
  const eyeC = cells.filter((c) => c[3].toLowerCase() === eyes);
  if (!eyeC.length || eyeC.length > 4) return null;
  const ex = eyeC.map((c) => c[0]), cX = (Math.min(...ex) + Math.max(...ex)) / 2, sh = Math.max(...eyeC.map((c) => c[1])) - 2, zf = Math.max(...eyeC.map((c) => c[2])), zb = zf - 1;
  const M = new Map(cells.map((c) => [key(c[0], c[1], c[2]), c])), arms = {};
  for (const s of [-1, 1]) { const a = []; for (let i = 0; i < 3 && M.get(key(cX + 2 * s, sh - i, zb)); i++) a.push(M.get(key(cX + 2 * s, sh - i, zb))); arms[s] = a; }
  const n = arms[-1].length;
  if (n < 2 || arms[1].length !== n || arms[-1][0][3] === arms[-1][n - 1][3]) return null;
  const floor = Math.min(...cells.map((c) => c[1]));
  return { cX, sh, zf, zb, arms, n, M, trousers: !M.has(key(cX, floor, zb)) };
}

// Each arm: [dx, dy, plane, kind]. dx from the middle (written for his right arm, x - 2; `both` mirrors it for the left),
// dy from the shoulder row, plane: 0 the body's, 1 the face's (just in front of the chest), 2 one further, -1 behind
// the back; kind: s sleeve, h hand. `3` = grown-ups (sleeve, sleeve, hand), `2` = children (sleeve, hand).
export const POSES = {
  hip: { name: "Hand on hip", 3: { R: [[-2, 0, 0, "s"], [-3, -1, 0, "s"], [-2, -2, 0, "h"]] } },
  pockets: { name: "Hands in pockets", trousers: true, 3: { both: [[-2, 0, 0, "s"], [-2, -1, 0, "s"]] }, 2: { both: [[-2, 0, 0, "s"]] } },
  back: { name: "Hands behind back", 3: { both: [[-2, 0, 0, "s"], [-2, -1, -1, "s"], [-1, -2, -1, "h"]] }, 2: { both: [[-2, 0, 0, "s"], [-1, -1, -1, "h"]] } },
  crossed: { name: "Arms crossed",
    3: { R: [[-2, 0, 0, "s"], [-2, -1, 0, "s"], [-1, -1, 1, "h"]], L: [[2, 0, 0, "s"], [2, -1, 0, "s"], [1, -1, 1, "s"], [0, -1, 1, "s"]] },
    2: { R: [[-2, 0, 0, "s"], [-1, 0, 1, "h"]], L: [[2, 0, 0, "s"], [1, 0, 1, "s"], [0, 0, 1, "s"]] } },
  think: { name: "Thinking", head: [-0.1, 0.3],                         // the hand sits just under the chin: on the face it would be skin on skin and vanish
    3: { R: [[-2, 0, 0, "s"], [-1, -1, 1, "s"], [-1, 0, 1, "h"]], L: [[2, 0, 0, "s"], [1, -1, 1, "s"], [0, -1, 1, "h"]] },
    2: { R: [[-2, 0, 0, "s"], [-1, 0, 1, "h"]] } },
  front: { name: "Hands together in front", 3: { both: [[-2, 0, 0, "s"], [-2, -1, 0, "s"], [-1, -2, 1, "h"]] }, 2: { both: [[-2, 0, 0, "s"], [-1, -1, 1, "h"]] } },
};

/** His stand (or idle) frame in a pose, or null when this body can't do it. */
export function poseFrame(cells, id) {
  const P = POSES[id], A = armInfo(cells);
  if (!P || !A || !P[A.n] || (P.trousers && !A.trousers)) return null;
  const spec = P[A.n], out = new Map(A.M);
  const sides = spec.both ? [[-1, spec.both], [1, spec.both.map(([dx, ...r]) => [-dx, ...r])]] : [[-1, spec.R], [1, spec.L]].filter((s) => s[1]);
  for (const [s] of sides) for (const c of A.arms[s]) out.delete(key(c[0], c[1], c[2]));
  for (const [s, pts] of sides) {
    const sleeve = A.arms[s][0], hand = A.arms[s][A.n - 1];
    for (const [dx, dy, pl, kind] of pts) {
      const x = A.cX + dx, y = A.sh + dy, z = A.zb + pl, k = key(x, y, z);
      if (out.has(k)) return null;                                     // something of his is already there
      out.set(k, [x, y, z, (kind === "h" ? hand : sleeve)[3]]);
    }
  }
  return [...out.values()];
}
