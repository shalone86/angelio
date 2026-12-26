// Which Way, Lord?: one scene of the story as a lesson stage (js/lesson3d/core.js), and the cues a choice adds while it plays.
import { dress, familyOf } from "./people.js";

/** About when each word is said, before any voice is heard (as the lessons do it: workshop/scripts/three.mjs `fakeWords`). */
export function wordTimes(text) {
  let t = 0.35; const words = [];
  for (const w of String(text).split(/\s+/).filter(Boolean)) { const d = 0.16 + 0.045 * w.replace(/[^\w']/g, "").length; words.push([t, t + d * 0.92, w]); t += d + (/[,;]$/.test(w) ? 0.28 : /[.!?]$/.test(w) ? 0.5 : 0); }
  return words;
}
const norm = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, " ").replace(/\s+/g, " ").trim();
/** When these words are said, in seconds from the start of the line (0 when `at` is 0 or missing; throws when they aren't there). */
export function whenSaid(at, text) {
  if (typeof at === "number" || at == null) return at ?? 0;
  const want = norm(at).split(" "), words = wordTimes(text), got = words.map((w) => norm(w[2]));
  for (let i = 0; i + want.length <= got.length; i++) if (want.every((w, k) => got[i + k] === w)) return words[i][0];
  throw new Error(`"${at}" isn't in "${text}"`);
}
export const seconds = (text) => { const w = wordTimes(text); return w.length ? w[w.length - 1][1] + 0.35 : 0; };

/** Sets take two more options here: `spots` (more marks) and `views` (more shots). `last` is the set that was built. */
export const last = { set: null };
export function moreMarks(core) {
  for (const [name, make] of Object.entries(core.SETS)) {
    if (make.more) continue;
    core.SETS[name] = (THREE, scene, opts = {}) => {
      const set = make(THREE, scene, opts);
      if (opts.spots) set.marks = { ...set.marks, ...Object.fromEntries(Object.entries(opts.spots).map(([k, [x, z, face = 0, y = 0]]) => [k, { pos: [x, y, z], face }])) };
      if (opts.views) set.shots = { ...set.shots, ...opts.views };
      return (last.set = set);
    };
    core.SETS[name].more = true;
  }
}

/** Nobody stands on a couch (his note, Dec 26): whoever sits raises a hand, or reaches one out, sitting down. To get up, he walks. */
const SITTING = { wave: "sit-wave", reach: "sit-reach", point: "sit-reach", "hold-out": "sit-reach", "hold-low": "sit-reach", stand: "sit", think: "sit" };
export const seated = (cue, cast) => Object.fromEntries(Object.entries(cue).map(([k, v]) => [k, cast?.[k]?.pose === "sit" && SITTING[v] ? SITTING[v] : v]));

/** The scene as the engine's lesson. */
export function lessonOf(scene, data) {
  const cast = Object.fromEntries(Object.entries(scene.cast ?? {}).map(([k, c]) => [k, { ...dress(c, data.people), walks: true }]));
  const props = Object.fromEntries(Object.entries(scene.props ?? {}).map(([k, p]) => [k, p.fam != null ? { ...p, skin: familyOf(p.fam).skin, hair: familyOf(p.fam).hair } : p.model ? { ...p, vox: data.places.vox[p.model] } : p]));
  const own = { ...data.places.sets[scene.place] }; if (own.models) own.models = Object.fromEntries(own.models.map((m) => [m, data.places.models[m]]));
  const say = scene.say ?? "";
  const food = scene.opts?.food, table = food ? { supper: food, models: Object.fromEntries(food.map((f) => [f, data.places.foods[f]])) } : {};   // the dishes on the family's table
  return { title: "Which Way, Lord?", stage: { footing: true, ...own, ...table, statues: data.places.statues, ...(scene.opts ?? {}), set: scene.place, spots: scene.marks, views: scene.shots, cast, props },
    sections: [{ id: scene.id, say, words: wordTimes(say), cues: [{ at: 0, camera: scene.shotStart ?? scene.shot ?? "wide", ...(scene.start ?? {}) }, ...(scene.cues ?? []).map(({ after = 0, ...c }) => ({ ...seated(c, scene.cast), at: whenSaid(c.at, say) + after })).sort((a, b) => a.at - b.at)] }] };
}
/** A choice's cues, from now on. */
export function addCues(stage, choice, now, cast) {
  const cues = (choice.cues ?? []).map(({ at, after = 0, ...c }) => ({ ...seated(c, cast), t: now + whenSaid(at, choice.reply ?? "") + after + 0.02, from: "reply" }));
  if (choice.shot) cues.unshift({ camera: choice.shot, t: now + 0.01, from: "reply" });
  stage.timeline.cues.push(...cues); stage.timeline.cues.sort((a, b) => a.t - b.t);
}
