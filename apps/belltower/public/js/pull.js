// The ringer's rope pull: arms reach up, the body stretches, then pulls down and squashes, then comes back to standing,
// about 0.4 seconds, in time with the bell. The pictures are baked from his model (portraits.js POSES: the body squashed
// and stretched, his head carried rigidly); this file only says WHEN to show which, and swaps them in.

export const PULL_MS = 400;
/** The steps of one pull: [{ at (ms), pose }]: pose is a key of the portrait's `poses`, or null for his idle picture. Big (low) bells pull deeper. */
export const pullPlan = ({ big = false } = {}) => [
  { at: 0, pose: "reach" }, { at: 110, pose: big ? "pullBig" : "pull" }, { at: 290, pose: "reach" }, { at: PULL_MS, pose: null },
];
/** Is this the low, heavy end of the hung bells (the lowest third)? `bells` sorted, low to high. */
export const isBig = (d, bells) => { const i = bells.indexOf(d); return i >= 0 && i < Math.max(1, Math.floor(bells.length / 3)); };

/**
 * One ringer on screen (el: the .bt-ringer box): his idle pictures cycling, a pull on demand, a cheer on Amen.
 * still(): reduced motion (no pull, no idle cycling). Without baked poses (a stand-in, or the emoji) a small CSS dip stands in.
 */
export function makeActor(el, { still = () => false } = {}) {
  const pic = el.querySelector(".rg-pic");
  let img = null, frames = [], poses = null, k = 0, cycle = 0, timers = [], pulling = false;
  const rest = () => { if (img && frames.length) img.src = frames[k % frames.length]; };
  const clear = () => { timers.forEach(clearTimeout); timers = []; };
  function set(p) {
    if (!p?.frames?.length) return;
    frames = p.frames; poses = p.poses ?? null; k = 0; pulling = false; clear();
    pic.innerHTML = `<img class="ringer-face" src="${frames[0]}" alt="">`;
    img = pic.firstChild;
    clearInterval(cycle);
    if (frames.length > 1 && !still()) cycle = setInterval(() => { if (!pulling) { k++; rest(); } }, 1000 / Math.min(4, p.fps || 2));
  }
  function pull({ big = false } = {}) {
    if (still()) return;
    if (!poses || !img) { el.classList.remove("tug"); void el.offsetWidth; el.classList.add("tug"); return; }
    clear(); pulling = true;
    for (const { at, pose } of pullPlan({ big })) {
      timers.push(setTimeout(() => {
        if (pose) img.src = poses[pose] ?? frames[k % frames.length]; else { pulling = false; rest(); }
        img.dataset.pose = pose ?? "";
      }, at));
    }
  }
  function cheer() { if (still()) return; el.classList.remove("cheer"); void el.offsetWidth; el.classList.add("cheer"); }
  const stop = () => { clearInterval(cycle); clear(); };
  return { set, pull, cheer, stop, get poses() { return poses; } };
}
