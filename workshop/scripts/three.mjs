// 3D lessons in the Lesson Studio (three/README.md): the lesson the 3D player plays, made from lesson.yml and the
// voice for each line. His recording wins; then the computer voice (tts/, made by three/voice.py on his Mac) while
// its words still match the line; else the player beeps where the voice goes. Pure where it can be (tested).
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import {clean, threeLines} from './three-lines.mjs';
import {key, lcs} from './voice.mjs';
import {readVox, toScene} from './vox.mjs';
import {withLook} from '../video/voxel-draw.js';
import {FOOD_CATALOG, buildFood} from '../../hub/public/js/food-voxels.js';
import {pickSupper} from '../../hub/public/js/dinner-voxels.js';
import {tonsure} from './tonsure.mjs';
import {gardenVox} from '../../hub/public/games/diorama/garden-props.js';
import {usherVox} from '../../hub/public/games/diorama/usher-props.js';
import {belltowerVox} from '../../hub/public/games/diorama/belltower-props.js';
import {processionVox} from '../../hub/public/games/diorama/procession-props.js';

const r3 = (x) => Math.round(x * 1000) / 1000;

// His characters for 3D lessons (a cast member's `figure: <slug>`): his own uploads (voxels/, `npm run voxels`), then
// the variations made from them (Angelio's hub/public/studio/variations/), each with the lesson's `look` on his markers.
const VOX_DIRS = [path.join(import.meta.dirname, '..', 'voxels'), path.join(import.meta.dirname, '..', '..', 'hub', 'public', 'studio', 'variations'), path.join(import.meta.dirname, '..', '..', 'art', 'vox')];   // art/vox: his library (houses, churches…)
/** His character's idle frames for the 3D player, in a look, or null if there is no such model here. */
// His files that paint a part in a plain color instead of its marker (his boy's poses: a white shirt, black shoes),
// read as the markers so each lesson's look still dresses them.
const AS_MARKERS = { 'child-poses': { '#dddddd': '#ffcc99', '#111111': '#ffcccc' } };
const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(String(hex).slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');

// The library's things that are drawn in code and have no file: the Convent Kitchen's dishes and food (dish-…, food-…),
// and the diorama's garden, church and bell tower things (garden-…, usher-…, belltower-…).
const CODE_MODELS = [['garden-', gardenVox], ['usher-', usherVox], ['belltower-', belltowerVox], ['procession-', processionVox]];
function codeModel(slug) {
  const food = FOOD_CATALOG.find((f) => f.slug === slug), hit = CODE_MODELS.find(([p]) => slug.startsWith(p));
  const m = food ? buildFood(food.id) : hit ? hit[1](slug.slice(hit[0].length)) : null;
  if (!m) return null;
  const nums = new Map(), out = [];
  for (const [x, y, z, c] of m.voxels) { if (!nums.has(c)) nums.set(c, nums.size + 1); out.push(x, y, z, nums.get(c)); }
  return { size: m.size, pal: Object.fromEntries([...nums].map(([c, i]) => [i, c])), glass: [], data: Buffer.from(out).toString('base64') };
}
// Library models a set places itself (it reads them from `opts.models`).
const SET_MODELS = {
  'sisters-garden': ['usher-rose-bushes', 'usher-flower-pots', 'garden-beehive', 'garden-bee', 'garden-butterfly', 'garden-songbird', 'garden-sunflower'],
  'sisters-party': ['usher-rose-bushes', 'usher-flower-pots', 'garden-beehive', 'garden-bee', 'garden-butterfly', 'garden-songbird', 'garden-sunflower', 'procession-garland-gate', 'procession-lantern-string', 'belltower-feast-bunting',
    'supper-strawberry-cake', 'supper-fruit-bowl', 'supper-braided-bread', 'supper-berry-pie', 'supper-varenyky', 'dish-hildegard-tea', 'dish-citrus-spritzer', 'lesson-milk-jug', 'lesson-flower-vase', 'lesson-bread-basket', 'lesson-prayer-rope', 'lesson-big-rosary', 'lesson-holy-water-font', 'lesson-christ-icon'],
  'believe-party': ['lesson-christ-icon', 'town-house-cottage', 'town-house-corner', 'town-house-twin-chimney', 'town-house-tall', 'garden-butterfly', 'supper-pizza', 'supper-tacos', 'supper-corn', 'supper-braided-bread', 'supper-fruit-bowl', 'lesson-flower-vase', 'dish-citrus-spritzer',
    'lesson-lake-boat', 'lesson-peters-keys', 'lesson-loaves-fish', 'lesson-bread-basket'],
  'live-party': ['garden-mary-shrine', 'usher-rose-bushes', 'usher-flower-pots', 'garden-beehive', 'garden-bee', 'garden-butterfly', 'garden-songbird', 'garden-sunflower', 'belltower-ivy-wall',
    'supper-borscht', 'supper-tacos', 'supper-varenyky', 'supper-braided-bread', 'supper-fruit-bowl', 'supper-berry-pie', 'supper-spaghetti', 'supper-corn', 'supper-roast-chicken', 'dish-citrus-spritzer', 'lesson-milk-jug', 'lesson-flower-vase', 'lesson-bread-basket'],
  'mission-party': ['supper-braided-bread', 'supper-fruit-bowl', 'supper-berry-pie', 'lesson-milk-jug', 'lesson-flower-vase', 'lesson-bread-basket'],
  'world-party': ['lesson-wooden-church', 'lesson-round-hut', 'lesson-georgian-church', 'lesson-thomas-church', 'lesson-domed-church', 'lesson-rome-basilica', 'supper-strawberry-cake', 'supper-varenyky', 'supper-tacos', 'supper-braided-bread', 'supper-fruit-bowl', 'lesson-milk-jug'],
  'art-square': ['town-house-tall', 'town-house-cottage', 'town-house-corner', 'town-house-twin-chimney', 'lesson-domed-church', 'lesson-rome-basilica', 'supper-berry-pie', 'supper-braided-bread', 'supper-fruit-bowl', 'supper-varenyky', 'supper-strawberry-cake', 'lesson-milk-jug'],
  'cathedral-party': ['supper-braided-bread', 'supper-fruit-bowl', 'supper-berry-pie', 'supper-varenyky', 'lesson-milk-jug', 'lesson-flower-vase', 'lesson-bread-basket'],
  'harbor-party': ['supper-braided-bread', 'supper-fruit-bowl', 'supper-berry-pie', 'supper-varenyky', 'lesson-milk-jug', 'lesson-flower-vase', 'lesson-loaves-fish', 'lesson-bread-basket'],
  'knights-party': ['supper-braided-bread', 'supper-roast-chicken', 'supper-fruit-bowl', 'supper-berry-pie', 'lesson-soul-cakes', 'lesson-milk-jug', 'lesson-flower-vase', 'dish-citrus-spritzer', 'lesson-bread-basket'],
  'nations-party': ['learn-elephant', 'supper-varenyky', 'supper-tacos', 'supper-braided-bread', 'supper-fruit-bowl', 'supper-spaghetti', 'lesson-soul-cakes', 'lesson-milk-jug', 'lesson-flower-vase', 'dish-citrus-spritzer', 'lesson-bread-basket'],
  'saints-party': ['supper-braided-bread', 'supper-fruit-bowl', 'supper-berry-pie', 'lesson-loaves-fish', 'lesson-soul-cakes', 'lesson-milk-jug', 'lesson-flower-vase', 'dish-citrus-spritzer', 'lesson-bread-basket'],
  'celebrate-party': ['town-house-corner', 'diorama-nativity-mary', 'diorama-nativity-joseph', 'diorama-nativity-baby-jesus', 'diorama-nativity-shepherd', 'diorama-nativity-wise-man'],
  'celebrate-party:christmas': ['garden-snowman', 'garden-present', 'lesson-king-cake', 'supper-berry-pie', 'supper-braided-bread', 'lesson-soul-cakes'],   // more, for a yard in one season
  'celebrate-party:easter': ['lesson-blossom-cross', 'garden-chick', 'garden-butterfly', 'lesson-party-balloon'],
  'cloister-class': ['garden-mary-shrine', 'usher-rose-bushes', 'usher-flower-pots', 'garden-beehive', 'garden-bee', 'garden-butterfly', 'garden-songbird', 'garden-sunflower', 'belltower-ivy-wall'],
  'dunstan-school': ['garden-mary-shrine', 'usher-rose-bushes', 'usher-flower-pots', 'garden-beehive', 'garden-bee', 'garden-butterfly', 'garden-songbird', 'garden-sunflower', 'belltower-ivy-wall'],
  'pau-cloister': ['garden-mary-shrine', 'usher-rose-bushes', 'usher-flower-pots', 'garden-beehive', 'garden-bee', 'garden-butterfly', 'garden-songbird', 'garden-sunflower', 'belltower-ivy-wall'],
  'spring-garden': ['garden-mary-shrine', 'usher-rose-bushes', 'usher-flower-pots', 'garden-beehive', 'garden-bee', 'garden-butterfly', 'garden-songbird', 'garden-sunflower', 'belltower-ivy-wall'],
  'vilnius-shop': ['town-house-narrow-box', 'town-house-twin-chimney', 'town-house-cottage', 'town-house-tall', 'town-house-corner'],
  'easter-village': ['town-house-cottage', 'town-house-tall', 'town-house-corner', 'town-house-twin-chimney', 'lesson-fir-tree', 'lesson-fruit-tree', 'lesson-birch-tree'],
  'river-flood': ['church-byzantine', 'lesson-latin-parish', 'town-house-cottage', 'town-house-tall', 'town-house-corner', 'lesson-fir-tree', 'lesson-fruit-tree', 'lesson-birch-tree'],
  'life-road': ['town-house-cottage', 'town-house-long', 'lesson-domed-church', 'lesson-latin-parish', 'lesson-fir-tree', 'lesson-fruit-tree', 'lesson-birch-tree'],
  'snow-flight': ['town-house-cottage', 'town-house-long'],
  'broken-bridge': ['town-house-cottage', 'town-house-long', 'lesson-latin-parish', 'lesson-fir-tree', 'lesson-fruit-tree', 'lesson-birch-tree'],
  'mercy-street': ['town-house-cottage', 'town-house-twin-chimney', 'town-house-narrow-box', 'town-house-stacked-annex', 'town-house-corner'],
};

// A very big crowd a set draws itself (`opts.crowd`): each kind of person, dressed; the set stands many copies of each.
const VEIL = '#f4efe6', MAN = ['#b8863b', '#3f6b4a'], man = (hair, skin, a, b) => ({ figure: 'joseph-idle', look: { hair, eyes: '#2a1a10', skin }, recolor: { [MAN[0]]: a, [MAN[1]]: b } }), lady = (hair, skin, veil, dress) => ({ figure: 'woman-veil-idle', look: { hair, eyes: '#2a1a10', skin, dress, belt: '#3a2a20', shoes: '#3a2a20' }, recolor: { [VEIL]: veil } });
const EYE = '#2a1a10', SKINC = '#3399cc';
const guy = (hair, skin, shirt, shoes = '#3a2a20', o = {}) => ({ figure: 'man-idle', look: { hair, eyes: EYE, skin, shirt, belt: '#4a3626', shoes }, recolor: { [SKINC]: skin }, ...o }), beard = (...a) => ({ ...guy(...a), figure: 'man-beard-idle' }), gent = (...a) => ({ ...guy(...a), figure: 'old-man-idle' });
const gal = (hair, skin, dress, o = {}) => ({ figure: 'woman-idle', look: { hair, eyes: EYE, skin, dress, belt: '#3a2820', shoes: '#2e2420' }, recolor: { [SKINC]: skin }, ...o }), nana = (...a) => ({ ...gal(...a), figure: 'old-woman-idle' }), boy = (hair, skin, shirt, o = {}) => ({ small: true, figure: 'child-idle', look: { hair, eyes: EYE, skin, shirt, shoes: '#3a2a20' }, recolor: { [SKINC]: skin }, ...o }), girl = (hair, skin, dress, o = {}) => ({ small: true, figure: 'child-girl-idle', look: { hair, eyes: EYE, skin, dress, shoes: '#3a2a20' }, recolor: { [SKINC]: skin }, ...o });
const hatted = (hair, skin, dress, hat, band) => ({ ...gal(hair, skin, dress), figure: 'woman-hat-idle', hat: true, recolor: { [SKINC]: skin, '#efe5cc': hat, '#e6d8b5': hat, '#c85a72': band } }), clergy = (figure, hair, skin) => ({ figure, look: { hair, eyes: EYE, skin }, recolor: { '#ffff33': '#e0b44a', '#ffcc66': '#e0b44a' } }), up = { up: true };
const SET_CROWDS = {
  // Modern (history-modern-3d): his own people, never stand-ins (his note, Dec 26, 2026)
  'cova-october': [lady('#33200f', '#c89060', '#3a3640', '#5a3a4a'), guy('#1a1210', '#d8a878', '#4a5264'), hatted('#33200f', '#e0b48c', '#4a5a4a', '#4a3a32', '#7a3a44'), beard('#33241a', '#c89060', '#6a4a3a'), nana('#8a8a8a', '#d8a878', '#3e3a48'), lady('#1a1410', '#e0b48c', '#c8b088', '#7a3a44'), gent('#b4b4b4', '#c89060', '#5a5a4a'), guy('#5a3018', '#f0c69a', '#7a5a3a'), gal('#1a1210', '#c89060', '#3a5a6a'), { small: true, figure: 'stocking-boy-idle', look: { hair: '#1a1210', eyes: EYE, skin: '#d8a878' } }, girl('#33200f', '#e0b48c', '#8a5a4a')],
  // choir dress, as they sat at the Council: purple, cardinals in red, the bishops of the East in black; no mitres (his note, Dec 26)
  'vatican-council': [clergy('bishop-choir-idle', '#8a8a8a', '#f0c69a'), clergy('bishop-choir-idle', '#1c1410', '#6f4329'), clergy('east-bishop-idle', '#5a4030', '#e0b48c'), clergy('bishop-choir-idle', '#33241a', '#c89060'), clergy('cardinal-choir-idle', '#b4b4b4', '#f0c69a'), clergy('bishop-choir-idle', '#1c1410', '#8a5a36'), clergy('bishop-choir-idle', '#c8c8c4', '#e0b48c'), clergy('east-bishop-idle', '#b4b4b0', '#a8703e'), clergy('bishop-choir-idle', '#1c1410', '#e0b080'), clergy('cardinal-choir-idle', '#33241a', '#d8a878'), clergy('bishop-choir-idle', '#5a3018', '#f0c69a')],
  'moon-square': [guy('#33200f', '#e0b48c', '#4a5a7a'), gal('#1a1210', '#d8a878', '#7a4a5a'), gent('#b4b4b4', '#f0c69a', '#5a5a48'), lady('#33200f', '#e0b48c', '#5a5468', '#4a4458'), guy('#5a3018', '#f0c69a', '#7a4a3a'), gal('#c8903a', '#f0c69a', '#4a6a5a'), beard('#1a1210', '#c89060', '#5a4a6a'), nana('#a0a0a0', '#e0b48c', '#6a4a4a'), boy('#1a1210', '#8a5a36', '#8a6a3a'), girl('#5a3018', '#f0c69a', '#4a6a9a')],
  'peters-loggia': [guy('#33200f', '#e0b48c', '#4a90d0'), gal('#c8903a', '#f0c69a', '#d8503e'), guy('#1a1210', '#8a5a36', '#f0c040', undefined, up), gal('#1a1210', '#d8a878', '#5aa860', up), gent('#b4b4b4', '#f0c69a', '#8a5aa8'), gal('#5a3018', '#e0b48c', '#e88a4a'), guy('#8a4a24', '#f0c69a', '#3a5a8a', undefined, up), nana('#a0a0a0', '#c89060', '#7a5a8a')],
  'youth-field': [guy('#1a1210', '#6f4329', '#f0c040', undefined, up), gal('#c8903a', '#f0c69a', '#4a90d0'), guy('#33200f', '#e0b48c', '#d8503e'), gal('#1a1210', '#8a5a36', '#e88a4a', up), guy('#8a4a24', '#f0c69a', '#5aa860', undefined, up), gal('#1a1210', '#e8c090', '#d85a8a'), guy('#1a1210', '#c89060', '#f4f0e6'), gal('#5a3018', '#d8a878', '#8a5aa8', up), guy('#c8903a', '#f0c69a', '#3a6ac0', undefined, up), clergy('nun-idle', '#17171c', '#e0b48c'), gal('#33200f', '#f0c69a', '#3aa8a0')],
  'five-hundred': [man('#3a2414', '#b07a4a', '#7a5a3a', '#c8a878'), lady('#33200f', '#c89060', '#6a4a7a', '#8a6a9a'), man('#8a8a8a', '#c89060', '#4a7a7a', '#d8c8a0'), lady('#1a1410', '#8a5a3a', '#e0c890', '#7a4a3a'), man('#1a1210', '#7a4a2a', '#8a3a3a', '#e0d0a8'), lady('#6a3a1e', '#d8b080', '#6a7a9a', '#4a5a7a'),
    { small: true, figure: 'samuel-idle', look: { hair: '#3a2414', eyes: '#2a1a10', skin: '#c89060' } }, { small: true, figure: 'manna-girl-idle', look: { hair: '#33200f', eyes: '#2a1a10', skin: '#b07a4a' }, recolor: { '#3399cc': '#b07a4a' } }],
};

/** A voxel model for the `model` prop, packed small: its size, the colors it uses, which are glass, and the voxels
 * (x, y, z, color number, as MagicaVoxel has them) in base64. */
export function modelVox(slug, dirs = [path.join(import.meta.dirname, '..', '..', 'hub', 'public', 'studio', 'lesson3d'), ...VOX_DIRS]) {
  if (!/^[\w-]+$/.test(slug ?? '')) return null;
  const file = dirs.map((d) => path.join(d, `${slug}.vox`)).find((f) => fs.existsSync(f));
  if (!file) return codeModel(slug);
  const u8 = fs.readFileSync(file), raw = readVox(u8), f = raw.frames[0];
  const used = [...new Set(f.voxels.map((v) => v[3]))].sort((a, b) => a - b);
  // MATL chunks: the color numbers whose material is glass
  const glass = [], dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), str = (o) => { const n = dv.getUint32(o, true); return [u8.subarray(o + 4, o + 4 + n).toString('latin1'), o + 4 + n]; };
  for (let o = 20; o + 12 <= u8.length;) {
    const id = u8.subarray(o, o + 4).toString('latin1'), n = dv.getUint32(o + 4, true);
    if (id === 'MATL') { let q = o + 12; const mid = dv.getInt32(q, true), cnt = dv.getUint32(q + 4, true); q += 8; for (let k = 0; k < cnt; k++) { let key, val; [key, q] = str(q); [val, q] = str(q); if (key === '_type' && val === '_glass' && used.includes(mid)) glass.push(mid); } }
    o += 12 + n;
  }
  return { size: f.size, pal: Object.fromEntries(used.map((i) => [i, raw.palette[i]])), glass, data: Buffer.from(f.voxels.flat()).toString('base64') };
}

const nextTo = (hex) => { const n = parseInt(String(hex).slice(1), 16); return '#' + ((n & 255) < 255 ? n + 1 : n - 1).toString(16).padStart(6, '0'); };
/** When somebody in the story talks: [[from, to, who, name on stage]], from a section's `voices:` (as voice.py cuts them:
 *  from those words to the end of the sentence). The player draws a speech bubble over his head. */
export function speaksOf(sec, words, cast = {}) {
  const out = [], keys = Object.entries(sec.voices ?? {}).map(([k, who]) => [clean(k).split(' '), who]), W = (words ?? []).map((w) => clean(w[2]));
  for (let i = 0; i < W.length;) {
    let end = i; while (end < W.length - 1 && !/[.!?]["'”’)]*$/.test(words[end][2])) end++;
    for (let j = i; j <= end; j++) {
      const hit = keys.find(([k]) => k.every((x, n) => (n < k.length - 1 ? W[j + n] === x : W[j + n]?.startsWith(x))));
      if (hit && cast?.[hit[1]]?.host) break;   // the host himself in his excited voice (`cast: { happy: { speaker, host: true } }`): no bubble, his own mouth
      if (hit) { out.push([words[j][0], words[end][1], hit[1], cast?.[hit[1]]?.on_stage ?? hit[1]]); break; }
    }
    i = end + 1;
  }
  return out;
}
export function figureCells(slug, look, dirs = VOX_DIRS) {
  if (!/^[\w-]+$/.test(slug ?? '')) return null;
  const file = dirs.map((d) => path.join(d, `${slug}.vox`)).find((f) => fs.existsSync(f));
  if (!file) return null;
  const raw = readVox(fs.readFileSync(file));
  if (AS_MARKERS[slug]) raw.palette = raw.palette.map((c) => AS_MARKERS[slug][String(c).toLowerCase()] ?? c);
  const v = withLook(raw, look);
  return v.frames.map((_, i) => toScene(v, i).map(([x, y, z, c]) => [r3(x), r3(y), r3(z), c]));
}

/** Made-up word timings for a line with no voice yet (the same rule as the 3D samples' make_data.py). */
export function fakeWords(text, rate = 1) {
  let t = 0.35;
  const words = [];
  for (const w of String(text).split(/\s+/).filter(Boolean)) {
    const dur = (0.16 + 0.045 * w.replace(/[^\w']/g, '').length) / rate;
    words.push([r3(t), r3(t + dur * 0.92), w]);
    t += dur + (/[,;]$/.test(w) ? 0.28 : /[.!?]$/.test(w) ? 0.5 : 0);
  }
  return words;
}

/** Made-up timings spread over a recording's length (while Whisper is still listening to it). */
export function stretchWords(words, seconds) {
  const end = words.length ? words[words.length - 1][1] : 0;
  if (!end || !(seconds > 0.5)) return words;
  const k = (seconds - 0.15) / end;
  return words.map(([a, b, w]) => [r3(a * k), r3(b * k), w]);
}

/**
 * The script's words with the times he said them (Whisper's words, [{w, start, end}]): words he said differently or
 * skipped share the time around them. Cues pinned to a word of the script keep working after any take.
 */
export function alignWords(text, said) {
  const script = String(text).split(/\s+/).filter(Boolean);
  if (!script.length) return [];
  if (!said?.length) return fakeWords(text);
  const a = script.map((t, i) => ({k: key(t) || `\u0000${i}`}));
  const b = said.map((x, j) => ({k: key(x.w) || `\u0001${j}`}));
  const times = new Array(script.length).fill(null);
  for (const [i, j] of lcs(a, b)) times[i] = [said[j].start, said[j].end];
  for (let i = 0; i < script.length;) {
    if (times[i]) { i++; continue; }
    let j = i;
    while (j < script.length && !times[j]) j++;
    const from = i ? times[i - 1][1] : Math.min(said[0].start, j < script.length ? times[j][0] : Infinity);
    const to = j < script.length ? times[j][0] : Math.max(said[said.length - 1].end, from);
    const weights = script.slice(i, j).map((w) => w.replace(/[^\w']/g, '').length + 1);
    const total = weights.reduce((x, y) => x + y, 0);
    const span = Math.max(to - from, 0);
    let t = from;
    for (let k = i; k < j; k++) {
      const d = span * weights[k - i] / total;
      times[k] = [t, t + d * 0.92];
      t += d;
    }
    i = j;
  }
  return script.map((w, i) => [r3(times[i][0]), r3(Math.max(times[i][1], times[i][0])), w]);
}

// The 3D player's own rule for "at: <words>" (three/core.js findAt), so a cue whose words left the line is caught here.
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim();
export function findAt(phrase, words) {
  const want = norm(phrase).split(' ').filter(Boolean);
  const got = words.map((w) => norm(w[2]));
  for (let i = 0; want.length && i + want.length <= got.length; i++) if (want.every((w, j) => got[i + j] === w)) return words[i][0];
  return null;
}

/** A cue pinned to words the line no longer has moves to the line's start (and says so), instead of stopping the lesson. */
export function fixCues(cues, words, where) {
  const notes = [];
  for (const cue of [].concat(cues ?? [])) {
    const at = cue?.at;
    if (typeof at !== 'string' || at === 'start' || at === 'end') continue;
    if (findAt(at, words) == null) { notes.push(`${where}: the picture change at “${at}” now happens when the line starts, because the line doesn't have those words any more.`); cue.at = 0; }
  }
  return notes;
}

/** The computer voice (tts/voice.json, written by three/voice.py): {speaker, lines: {<name>: {text, words, dur}}}. */
export function readTts(dir) {
  const f = path.join(dir, 'tts', 'voice.json');
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return {lines: {}}; }
}

/** Quotes matched word for word by the 3D samples' check (sources-checked.json), keyed like check_sources.py. */
const quoteKey = (from, text) => `${from}: ${String(text).normalize('NFKD').toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9']+/g, ' ').replace(/\s+/g, ' ').trim()}`;

/**
 * The lesson the 3D player plays (its `words` and `audio` filled in), what voice each line has, and notes for him.
 * deps (the server's, or a test's):
 *   recording(name) → null | {url, words|null (Whisper's, relative to url's sound), seconds}
 *   ttsUrl(name) → the computer voice's file for a line, or null
 *   fileUrl(rel) → a lesson file's address (images/…), or null if it isn't there
 */
export function playerLesson(lesson, tts, deps, {preview = true, checked = {}} = {}) {
  const L = structuredClone(lesson);
  const lines = threeLines(L);
  const voices = [];
  const notes = [];
  for (const line of lines) {
    const sec = L.sections[line.sec];
    const tgt = line.recap ? sec.ask.recap : sec;
    const rate = line.quote ? 0.9 : 1;
    const mine = deps.recording(line.name);
    const t = tts?.lines?.[line.name];
    const ttsFile = t ? deps.ttsUrl(line.name) : null;
    let words, audio = null, voice;
    if (mine) {
      audio = mine.url;
      words = mine.words ? alignWords(line.text, mine.words) : stretchWords(fakeWords(line.text, rate), mine.seconds);
      voice = mine.words ? 'yours' : 'yours-listening';
    } else if (t && ttsFile && clean(t.text) === line.text && Array.isArray(t.words)) {
      audio = ttsFile; words = t.words; voice = 'computer';
    } else {
      words = fakeWords(line.text, rate); voice = t ? 'computer-old' : 'none';
    }
    tgt.words = words;
    if (!line.recap) { const sp = speaksOf(sec, words, L.voice?.cast); if (sp.length) sec.speaks = sp; else delete sec.speaks; }
    if (audio) tgt.audio = audio; else delete tgt.audio;
    delete tgt.dur;
    voices.push({name: line.name, voice});
    notes.push(...fixCues(tgt.cues, words, line.title));
  }
  // his characters, where the lesson names one (`figure:`): no stand-in for them
  for (const c of [...Object.values(L.stage?.cast ?? {}), ...Object.values(L.stage?.away ?? {}).flatMap((a) => Object.values(a?.cast ?? {}))]) {
    if (!c?.figure) continue;
    // hair and eyes in the very same color: his eyes couldn't be told from his hair, so no shine, no blink, no head turn
    // (John the Baptist, his note, Dec 23). The eyes go one step lighter, which nobody can see.
    if (c.look?.eyes && [c.look.hair, c.look.skin].some((x) => String(x ?? '').toLowerCase() === String(c.look.eyes).toLowerCase())) c.look = {...c.look, eyes: nextTo(c.look.eyes)};
    const cells = (deps.figure ?? figureCells)(c.figure, c.look);
    // `recolor: { "#000011": hair }`: a color of his file painted as another (a look key or a color). His Eastern
    // priest's head-down idle frame has a black cap where the other frame has hair: `recolor: { "#000011": hair }` keeps his hair.
    const recolor = (cl) => {
      if (!cl || !c.recolor) return;
      const to = Object.fromEntries(Object.entries(c.recolor).map(([k, v]) => [k.toLowerCase(), c.look?.[v] ?? v]));
      for (const f of Array.isArray(cl[0]?.[0]) ? cl : [cl]) {
        for (const cell of f) { const n = to[String(cell[3]).toLowerCase()]; if (n) cell[3] = n; }
        for (let i = f.length; i--;) if (f[i][3] === 'none') f.splice(i, 1);      // `"#d8dce2": none`: that part of his file is left off (Martha's plate, away from home)
      }
    };
    // a censer (his #ccffff voxel in a censing pose): marked before any recolor, so smoke rises from it (core.js)
    const censer = (cl) => { if (cl && /cense/.test(c.figure)) for (const f of Array.isArray(cl[0]?.[0]) ? cl : [cl]) for (const cell of f) if (String(cell[3]).toLowerCase() === '#ccffff') cell[5] = 1; };
    censer(cells);
    recolor(cells);
    const handSkin = (cl) => { for (const f of Array.isArray(cl?.[0]?.[0]) ? cl : [cl ?? []]) { const skin = c.look?.skin ?? f.find((x) => /^#(cccc99|fad689)$/i.test(String(x[3])))?.[3]; if (skin) for (const x of f) if (String(x[3]).toLowerCase() === '#00ff00') x[4] = skin; } };
    handSkin(cells);   // an armed soldier's held-out hand
    if (cells) { c.cells = cells; c.standin = false; } else notes.push(`I can't find his character "${c.figure}": a grey stand-in for now.`);
    // his walk and kneel models for the same character (<name>-walk, <name>-kneel), or the ones the lesson names
    const base = c.figure.replace(/-idle$/, '');
    const poseCells = {};
    for (const k of ['walk', 'kneel', 'bless']) {
      const slug = c.poses?.[k] ?? `${base}-${k}`;
      const pc = slug && slug !== c.figure ? (deps.figure ?? figureCells)(slug, c.look) : null;
      if (pc) { recolor(pc); handSkin(pc); poseCells[k] = pc; }   // the same robe while walking as while standing
    }
    // his poses file for the body (<body>-poses: 12 frames, three/README.md), else the walk and kneel models above
    const SHEET = { 'east-priest-phelonion': 'east-priest' };
    const sheet = c.poses?.sheet ?? `${SHEET[base] ?? base}-poses`;
    const sc = sheet !== c.figure ? (deps.figure ?? figureCells)(sheet, c.look) : null;
    if (sc && sc.length >= 12) {
      recolor(sc);
      // his #00FF00 hand voxel is drawn in the skin color (the look's skin, else whichever of his skin markers the frame has)
      for (const f of sc) {
        const skin = c.look?.skin ?? f.find((x) => /^#(cccc99|fad689)$/i.test(String(x[3])))?.[3];
        if (skin) for (const x of f) if (String(x[3]).toLowerCase() === '#00ff00') x[4] = skin;
      }
      poseCells.sheet = sc;
    }
    // `tonsure: low`: a monk or friar of the West with the crown of his head shaved, in every pose (the styles are in tonsure.mjs)
    if (c.tonsure && c.look) {
      const cut = (cl) => (!cl ? cl : Array.isArray(cl[0]?.[0]) ? cl.map((f) => tonsure(f, c.tonsure, c.look)) : tonsure(cl, c.tonsure, c.look));
      if (c.cells) c.cells = cut(c.cells);
      for (const k of Object.keys(poseCells)) poseCells[k] = cut(poseCells[k]);
    }
    if (Object.keys(poseCells).length) c.poseCells = poseCells;
    // `halo: add`: a saint whose file has no halo gets his own halo, block for block from his risen Jesus, behind the head
    // on every frame (his note on heaven, Dec 21)
    if (c.halo === 'add') {
      const HALO = '#ffd75e', EYE = '#2a1a10', from = (deps.figure ?? figureCells)('jesus-risen-idle', {eyes: EYE})?.[0] ?? [];
      const at = (f, e) => { const x = f.filter((v) => String(v[3]).toLowerCase() === e); return x.length ? [Math.min(...x.map((v) => v[0])), Math.max(...x.map((v) => v[1])), Math.max(...x.map((v) => v[2]))] : null; };
      const base = at(from, EYE), ring = from.filter((v) => String(v[3]).toLowerCase() === HALO);
      for (const cl of [c.cells, ...Object.values(poseCells)]) for (const f of !cl ? [] : Array.isArray(cl[0]?.[0]) ? cl : [cl]) {
        const e = base && at(f, String(c.look?.eyes ?? '').toLowerCase());
        const gold = f.filter((v) => String(v[3]).toLowerCase() === HALO);
        if (!e || gold.length >= 30) continue;   // he has a halo already
        for (const v of gold) v[3] = '#ffd65e';   // a few gold blocks are trim (Mary's veil): one shade off, so they stay cloth and don't turn to light
        const has = new Set(f.map((v) => v.slice(0, 3).join())), add = ring.map((v) => [v[0] + e[0] - base[0], v[1] + e[1] - base[1], v[2] + e[2] - base[2], HALO]);
        f.push(...add.filter((v) => !has.has(v.slice(0, 3).join())));
      }
    }
    // `paint: [[x, y, z, "#b3202a"], …]`: single voxels of him in another color (the hurt man's wounds), where he has them
    for (const [x, y, z, color] of c.paint ?? []) for (const f of Array.isArray(c.cells?.[0]?.[0]) ? c.cells : [c.cells ?? []]) for (const v of f) if (v[0] === x && v[1] === y && v[2] === z) v[3] = color;
    // variety in a family (his note, Dec 19), the same in every pose: `streaks: 3` (any number: which voxels) shades some
    // of the hair a little lighter or darker, so it isn't one block of color; `bow: "#e8574a"` puts a bow in a girl's hair
    if (c.streaks || c.bow) for (const cl of [c.cells, ...Object.values(poseCells)]) for (const f of !cl ? [] : Array.isArray(cl[0]?.[0]) ? cl : [cl]) {
      if (!f?.length) continue;
      const top = Math.max(...f.map((x) => x[1])), hair = String(c.look?.hair ?? '').toLowerCase();
      if (c.streaks && hair) for (const x of f) {
        if (String(x[3]).toLowerCase() !== hair) continue;
        const h = (((Math.imul(Math.round(x[0] * 2) + 11, 73856093) ^ Math.imul(Math.round((top - x[1]) * 2) + 7, 19349663) ^ Math.imul(Math.round(x[2] * 2) + 3 + c.streaks * 7, 83492791)) >>> 0) % 1000) / 1000;
        if (h < 0.34) x[3] = shade(hair, h < 0.17 ? 1.22 : 0.8);
      }
      if (c.bow) {
        const row = f.filter((x) => x[1] === top), zf = Math.max(...row.map((x) => x[2])), xr = Math.max(...row.filter((x) => x[2] === zf).map((x) => x[0]));
        f.push([xr - 2, top + 1, zf, c.bow], [xr - 1, top + 1, zf, shade(c.bow, 0.72)], [xr, top + 1, zf, c.bow]);
      }
    }
  }
  // a code-made prop he has drawn himself (his Drawings checklist, "3D lessons: props"; tools/lesson3d-props.mjs): his voxels
  const OWN_PROPS = { tetrapod: 'lesson-tetrapod', 'king-cake': 'lesson-king-cake', 'kings-sweets': 'lesson-kings-sweets',
    'john-scroll': 'lesson-john-scroll', 'andrew-cross': 'lesson-andrew-cross', 'thomas-church': 'lesson-thomas-church',
    'pilgrim-stone': 'lesson-pilgrim-stone', 'red-egg': 'lesson-red-egg', 'bread-basket': 'lesson-bread-basket', 'gold-bag': 'lesson-gold-bag' };
  for (const p of [...Object.values(L.stage?.props ?? {}), ...Object.values(L.stage?.away ?? {}).flatMap((a) => Object.values(a?.props ?? {}))]) {
    const slug = OWN_PROPS[p?.kit];
    const cells = slug ? (deps.figure ?? figureCells)(slug, null) : null;
    if (cells?.length) p.cells = Array.isArray(cells[0]?.[0]) ? cells[0] : cells;
  }
  // a voxel model as scenery: a prop `{ kit: model, model: <slug> }` (kits/town.js draws it at his people's scale).
  // The town houses (tools/town-houses.mjs) and anything in his library; glass stays glass.
  for (const p of [...Object.values(L.stage?.props ?? {}), ...Object.values(L.stage?.away ?? {}).flatMap((a) => Object.values(a?.props ?? {}))]) {
    if (!p?.model || !['model', 'open-church'].includes(p.kit)) continue;
    const m = (deps.model ?? modelVox)(p.model);
    if (m) p.vox = m; else notes.push(`I can't find the model "${p.model}".`);
  }
  // the library models a set places itself: the garden's shrine and roses; `food: kitchen`: a supper picked by chance from the kitchen's and dinner-voxels.js's dishes (the same one each time for a lesson); `food: <word>` picks another, `food: [slug, …]` names six
  for (const sp of [L.stage, ...Object.values(L.stage?.away ?? {})]) {
    const want = sp ? (SET_MODELS[sp.set] && [...SET_MODELS[sp.set], ...(SET_MODELS[`${sp.set}:${sp.season}`] ?? [])]) ?? (sp.food ? (sp.supper = Array.isArray(sp.food) ? sp.food : pickSupper(sp.food === 'kitchen' ? lesson.title : sp.food)) : null) : null;
    if (want) sp.models = Object.fromEntries(want.map((s) => [s, (deps.model ?? modelVox)(s)]).filter(([, m]) => m));
  }
  for (const sp of [L.stage, ...Object.values(L.stage?.away ?? {})]) {
    if (!SET_CROWDS[sp?.set]) continue;
    sp.crowd = SET_CROWDS[sp.set].map(({ figure, look, recolor = {}, small, up, hat }) => ({ small, up, hat, ...(lesson.stage?.mouths && { mouth: true }), eyes: look?.eyes, frames: ((deps.figure ?? figureCells)(figure, look) ?? []).map((f) => f.map(([x, y, z, c]) => [x, y, z, recolor[String(c).toLowerCase()] ?? c])) })).filter((c) => c.frames.length);
  }
  // the Latin church's statues by its doors: his Mary and Jesus (kits/latin.js; the looks his Advent lesson gives them)
  for (const sp of [L.stage, ...Object.values(L.stage?.away ?? {})]) {
    if (!sp || sp.statues) continue;                // the churches' doors; and in the home rooms and the classroom, Mary on a shelf
    const one = (slug, look) => { const c = (deps.figure ?? figureCells)(slug, look); return c?.length ? (Array.isArray(c[0]?.[0]) ? c[0] : c) : null; };
    // his posed statue (Drawings checklist, lesson-latin-statue-*) wins over the standing figure
    sp.statues = { mary: one('lesson-latin-statue-mary', null) ?? one('mary-idle', { hair: '#3a2414', eyes: '#2a1a10', skin: '#d8a878' }), jesus: one('lesson-latin-statue-jesus', null) ?? one('jesus-idle', { hair: '#3a2414', eyes: '#2a1a10', skin: '#c89060' }) };
  }
  // Thumbnail hero figures (`thumb.hero`): load his voxel characters with their look and recolor rules.
  for (const h of [].concat(L.thumb?.hero ?? [])) {
    if (!h?.figure) continue;
    let cells = (deps.figure ?? figureCells)(h.figure, h.look);
    if (cells?.length && Array.isArray(cells[0]?.[0])) cells = cells[0];
    if (cells?.length && h.recolor) {
      const to = Object.fromEntries(Object.entries(h.recolor).map(([k, v]) => [k.toLowerCase(), h.look?.[v] ?? v]));
      cells = cells.map(([x, y, z, col]) => [x, y, z, to[String(col).toLowerCase()] ?? col]);
    }
    if (cells?.length && h.tonsure) cells = tonsure(cells, h.tonsure, h.look);
    if (cells?.length) h.cells = cells;
  }
  // A section with no voice ("hold:" only) keeps its cues at 0 or numbers; nothing to fix there.
  for (const im of Object.values(L.images ?? {})) {
    const url = im?.file ? deps.fileUrl(im.file) : null;
    if (url) im.file = url; else if (im) delete im.file;
  }
  for (const c of [].concat(L.claims ?? [])) for (const q of [].concat(c?.quotes ?? [])) q.checked = checked[quoteKey(q.from, q.text)]?.checked ?? null;
  // The little mark on the preview says what's still a stand-in; the video he makes has none.
  const standins = Object.values(L.stage?.cast ?? {}).some((p) => p?.standin);
  const n = (v) => voices.filter((x) => x.voice === v).length;
  const left = [n('computer') ? 'computer voice' : '', n('none') + n('computer-old') ? 'beeps for the voice' : '', standins ? 'stand-in people' : ''].filter(Boolean);
  L.badge = preview && left.length ? left.join(' · ').replace(/^./, (c) => c.toUpperCase()) : '';
  L.badgeInVideo = false;
  delete L.sample;
  return {lesson: L, voices, notes};
}

/** The voice each line has, for the studio page (counts and the lines that need something). */
export function voiceSummary(voices, lines) {
  const by = (v) => voices.filter((x) => x.voice === v).map((x) => lines.find((l) => l.name === x.name)?.title ?? x.name);
  return {yours: by('yours').length + by('yours-listening').length, computer: by('computer').length, old: by('computer-old'), none: by('none'), total: voices.length};
}

/** sources-checked.json next to lesson.yml (the 3D samples' record of quotes matched word for word), or {}. */
export function readChecked(dir) {
  try { return JSON.parse(fs.readFileSync(path.join(dir, 'sources-checked.json'), 'utf8')); } catch { return {}; }
}

/** The kit scripts a lesson needs (three/kits/<name>.js): `kits:` in lesson.yml. */
export function kitNames(lesson) {
  const kits = [].concat(lesson.kits ?? []).map(String).filter((k) => /^[a-z0-9-]+$/.test(k));
  return !kits.includes('icon-screen') && kits.some((k) => k === 'east' || k === 'mary') ? ['icon-screen', ...kits] : kits;   // the painted icons come with every Byzantine church (his wish, Dec 23, 2026)
}

/** Parse lesson.yml (for the 3D page and tests). */
export const readLessonYml = (dir) => YAML.parse(fs.readFileSync(path.join(dir, 'lesson.yml'), 'utf8'));
