// The big picture on a front page: a green hill with two children and that app's own things on it. Used by every app.
const hash = (x, y, z) => { const n = Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5; return n - Math.floor(n); };
const HILL = [];
for (let x = -46; x < 46; x++) for (let z = -15; z < 15; z++) {
  const e = Math.hypot((x + 0.5) / 46, (z + 0.5) / 15);
  if (e > 1 + hash(x >> 1, 1, z >> 1) * 0.03 - 0.03) continue;
  const h = e < 0.72 ? 0 : e < 0.9 ? -1 : -2;
  HILL.push([x, h, z, ["#7cbf5a", "#74b653", "#86c863", "#6fb04e"][Math.floor(hash(x >> 1, 0, z >> 1) * 4)]]);
  if (e > 0.86) for (let y = h - 1; y > -8; y--) HILL.push([x, y, z, y > h - 2 ? "#5f9c45" : ["#b98d5e", "#a97f53", "#c49a6a"][Math.floor(hash(x >> 1, y, z >> 1) * 3)]]);
  if (e < 0.95 && hash(x, 5, z) < 0.022) { HILL.push([x, h + 1, z, "#5f9c45"]); HILL.push([x, h + 2, z, ["#ff8fb0", "#ffd34d", "#ffffff", "#ff7a5c"][Math.floor(hash(z, 3, x) * 4)]]); }
}
const V = 0.075, TOP = 9 * V;
/**
 * kids = two names; things = [word, x, z, height, turn].
 * x runs −3 … 3, z −0.8 (back) … 0.9 (front).
 */
export const hero = ({ kids = ["boy", "girl"], things }) => ({ word }) => ({
  w: 1140, h: 510, fit: 1.92, span: 5, shadow: false, fov: 22, cam: [0, 3.1, 10.6], look: [0, 1.22, 0],
  items: [{ cells: HILL, v: V, at: [0, 0, 0] },
    ...[[kids[0], -1.42, 0.42], [kids[1], 1.45, -0.42]].map(([k, x, ry]) => ({ ...word(k)[0], v: 0.17, eyes: "#2a1a10", ry, at: [x, TOP, 0.25] })),
    ...things.map(([w, x, z, h, turn = 0, y = 0]) => { const t = word(w)[0]; return { ...t, v: t.v / t.high * h, ry: turn / 57.3, at: [x, TOP + y, z] }; })],
});
