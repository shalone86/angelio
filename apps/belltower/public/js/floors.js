// Bell Tower's floors: which bells hang there, how they're read (Follow, Ropes, Staff in color, Staff in ink, Hold),
// which hymns ring and how fast. planRun turns a floor into the parts of one round. Pure (no DOM, no sound).
import { notesOf, hymnById, inSeason, HYMNS } from "./hymns.js";

export const FLOORS = [
  { id: "ding-dong", name: "Ding-Dong", icon: "🔔", tag: "Follow", sub: "Copy the bells" },
  { id: "clock", name: "The Clock", icon: "🕰️", tag: "Ropes", sub: "Ring the quarter hours", after: "ding-dong" },
  { id: "eastern", name: "The Eastern Belfry", icon: "☦️", tag: "Rhythm", sub: "Big bell, little bells, the wooden board", after: "clock", side: true },
  { id: "guido", name: "Brother Guido's Six", icon: "📖", tag: "Ropes", sub: "The bells get their names", after: "clock" },
  { id: "eight", name: "Ring of Eight", icon: "🎶", tag: "Staff", sub: "Read the notes in color", after: "guido" },
  { id: "lights-out", name: "Lights Out", icon: "🕯️", tag: "Staff", sub: "Black notes only", after: "eight" },
  { id: "carillon", name: "The Carillon", icon: "🎹", tag: "Staff", sub: "The big hymns, whole", after: "lights-out" },
  { id: "change", name: "Change Ringing", icon: "🔁", tag: "Endless", sub: "Ring the new order each row", after: "clock", endless: true },
  { id: "medley", name: "Hymn Medley", icon: "🎼", tag: "Endless", sub: "Every hymn, faster and faster", after: "lights-out", endless: true },
];
export const floorById = (id) => FLOORS.find((f) => f.id === id) ?? FLOORS[0];
/** The metronome ticks the beat in a run's timed parts (ropes, staff, board, choir); a run of only follow-me phrases has none. */
export const hasBeat = (run) => run.parts.some((p) => ["timed", "hold", "medley"].includes(p.kind));
/** It remembers each hymn (or, with no hymn, the floor): on for one they haven't rung yet, off once they've chosen to ring it without. */
export const metroKey = (run, floor) => run.sing ?? floor.id;
export const metroOn = (prefs, key) => (prefs ?? {})[key] !== false;
/** The first floor is open; every other opens with 2★ on the floor it comes `after`. starsOf(floor) → stars. */
export const isOpen = (i, starsOf) => !FLOORS[i]?.after || (starsOf(floorById(FLOORS[i].after)) ?? 0) >= 2;

export const EIGHT = [0, 1, 2, 3, 4, 5, 6, 7];
export const BOARD = 99; // the Eastern floor's wooden board (semantron): one lane, a knock, not a bell
export const ENDLESS = {
  change: { star2: 6, star3: 12, slips: 3 }, // rows rung
  medley: { star2: 2, star3: 4, misses: 10 }, // hymns rung
};

/** A small seeded random number generator, so Today's Challenge rings the same for everyone. */
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Every bell from a tune's lowest note to its highest, so the row has no gaps: a carillon hangs them all. */
export function rangeOf(notes) {
  const ds = notes.map((n) => n.d).filter((d) => d !== null && d !== BOARD);
  const lo = Math.min(...ds), hi = Math.max(...ds);
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
}
const pickOf = (rand, list) => list[Math.floor(rand() * list.length)];
const even = (ds, beats = 1) => ds.map((d) => ({ d, beats }));

/** A phrase of n bells to copy, starting on `start`, never the same bell three times running. */
export function randomPhrase(rand, bells, n, start = null) {
  const out = [];
  for (let i = 0; i < n; i++) {
    let d = i === 0 && start !== null ? start : pickOf(rand, bells);
    if (i >= 2 && out[i - 1] === d && out[i - 2] === d) d = bells.find((b) => b !== d);
    out.push(d);
  }
  return even(out);
}

/** Westminster Quarters: the quarter, half, three quarters and the hour, built from its five changes. */
export const QUARTERS = [[0], [1, 2], [3, 4, 0], [1, 2, 3, 4]];
export function quarterNotes(q) {
  const w = hymnById("westminster");
  return QUARTERS[q].flatMap((c) => notesOf({ ...w, lines: [{ n: w.changes[c] }] }));
}

/** Change ringing: rounds (high to low), then the caller swaps two neighbouring bells each row. Endless, by rule. */
export function rounds(n = 8) { return Array.from({ length: n }, (_, i) => n - 1 - i); }
export function callChange(row, rand, lastSwap = -1) {
  let i;
  do i = Math.floor(rand() * (row.length - 1)); while (i === lastSwap && row.length > 2);
  const next = row.slice();
  [next[i], next[i + 1]] = [next[i + 1], next[i]];
  return { row: next, swap: i };
}

/** The Angelus: the big bell three, three and three, then a peal down the bells. */
export function angelusNotes(bells) {
  const big = Math.min(...bells), peal = [...bells].sort((a, b) => b - a);
  const three = [{ d: big, beats: 1 }, { d: big, beats: 1 }, { d: big, beats: 2 }];
  return { threes: [three, three, three], peal: even(peal, 0.5) };
}

const lineIdx = (h, ns) => ns.map((n) => n - 1).filter((i) => i < h.lines.length);
const speedOf = (ctx, k) => k * (ctx.speed ?? 1) * (ctx.ringer?.speedScale ?? 1);

/**
 * One round on a floor: { parts, sing, title }. ctx: { tags (season names), rand, plays, hour (1–12), speed (Today's
 * twist), ringer, angelus (near noon), openHymns (for the medley) }. A part is one of:
 *   { kind: "follow", bells, phrases: [[{ d, beats }]], bpm, label, fact? }   the tower rings it, you ring it back
 *   { kind: "timed", style: ropes|color|ink|board, bells, notes, bpm, speed, label, hymn?, endsHymn?, grace?, fact?, names? }
 *   { kind: "hold", bells, notes, bpm, speed, label, hymn }                   the choir sings, you hold the pads
 *   { kind: "demo", bells, notes, bpm, label, fact }                          the tower rings it, you listen
 */
export function planRun(floor, ctx = {}) {
  const rand = ctx.rand ?? Math.random, tags = ctx.tags ?? [], plays = ctx.plays ?? 0;
  const christmas = tags.includes("christmas"), pascha = tags.includes("pascha");
  const grace = (bells) => (ctx.ringer?.noGrace ? null : { every: ctx.ringer?.graceMore ? 2 : 3, bells, rand }); // (St. Gregory: no golden notes)
  const parts = [];
  let sing = null;
  const timed = (style, bells, hymnId, lines, k, extra = {}) => {
    const h = hymnById(hymnId);
    return { kind: "timed", style, bells, notes: notesOf(h, lines), bpm: h.bpm, speed: speedOf(ctx, k), label: h.title, hymn: h.id, endsHymn: true, grace: style === "board" ? null : grace(bells), ...extra };
  };
  const angelus = (bells) => {
    if (!ctx.angelus) return;
    const a = angelusNotes(bells);
    parts.push({ kind: "follow", bells, phrases: a.threes, bpm: 70, label: "The noon Angelus", fact: "angelus", angelus: true });
    parts.push({ kind: "demo", bells, notes: a.peal, bpm: 160, label: "The noon Angelus" });
  };

  switch (floor.id) {
    case "ding-dong": {
      const tune = christmas ? hymnById("silent-night-start") : hymnById("holy");
      const bells = christmas ? [2, 4, 5] : [0, 2, 4];
      const first = tune.lines[0] && notesOf(tune, [0]);
      const two = [4, 2]; // sol and mi hang first: "ding-dong"
      angelus(bells);
      parts.push({ kind: "follow", bells: two, phrases: [even([4, 2])], bpm: 80, label: "Ding-dong" });
      const tuneLines = christmas ? [notesOf(tune, [0]), notesOf(tune, [0, 1])] : [first];
      parts.push({
        kind: "follow", bells, bpm: tune.bpm, label: christmas ? "Silent Night" : "Holy, Holy, Holy", fact: "big-small", hymn: tune.id,
        phrases: [randomPhrase(rand, bells, 3, first[0].d), ...(christmas ? [] : [randomPhrase(rand, bells, 4, first[0].d)]), ...tuneLines],
        tuneAt: christmas ? 1 : 2, // from this phrase on it's the hymn: "You just rang …!"
      });
      sing = christmas ? "silent-night" : "holy";
      break;
    }
    case "clock": {
      const bells = [0, 2, 3, 4, 5];
      const w = hymnById("westminster");
      angelus(bells);
      parts.push({ kind: "follow", bells, phrases: [quarterNotes(0)], bpm: w.bpm, label: "Quarter past", fact: "clock-1793" });
      parts.push({ kind: "follow", bells, phrases: [quarterNotes(1)], bpm: w.bpm, label: "Half past" });
      parts.push({ kind: "timed", style: "ropes", bells, notes: quarterNotes(2), bpm: w.bpm, speed: speedOf(ctx, 1), label: "Quarter to", ropesStart: true });
      parts.push({ kind: "timed", style: "ropes", bells, notes: quarterNotes(3), bpm: w.bpm, speed: speedOf(ctx, 1), label: "The hour" });
      const hour = ctx.hour ?? 12;
      if (!ctx.two) parts.push({ kind: "timed", style: "ropes", bells, notes: Array.from({ length: hour }, () => ({ d: 0, beats: 2 })), bpm: 100, speed: speedOf(ctx, 1), label: `${hour} o'clock`, strike: hour }); // (the strikes are one big bell: a pair skips them)
      parts.push(timed("ropes", bells, "holy", null, 0.7));
      sing = "holy";
      break;
    }
    case "eastern": {
      const big = -3, little = [7, 9], bells = [big, ...little];
      angelus([big]);
      parts.push({ kind: "timed", style: "ropes", bells: [big], notes: Array.from({ length: 6 }, () => ({ d: big, beats: 2 })), bpm: 90, speed: speedOf(ctx, 1), label: "The big bell calls", fact: "eastern-rhythm" });
      const chatter = [3, 5, 7].map((n) => {
        const out = [{ d: big, beats: 1 }];
        for (let i = 1; i < n; i++) out.push(i % 4 === 0 ? { d: big, beats: 1 } : { d: pickOf(rand, little), beats: 0.5 });
        return out;
      });
      parts.push({ kind: "follow", bells, phrases: chatter, bpm: 100, label: "Big bell, little bells" });
      parts.push({ kind: "timed", style: "board", bells: [BOARD], notes: boardKnocks(), bpm: 80, speed: speedOf(ctx, 1), label: "The wooden board", fact: "semantron" });
      if (pascha) {
        const h = hymnById("christ-risen"), lines = [0, 1, 7, 8];
        parts.push({ kind: "hold", bells: rangeOf(notesOf(h, lines)), notes: notesOf(h, lines), bpm: h.bpm, speed: speedOf(ctx, 0.75), label: h.title, hymn: h.id, endsHymn: true, fact: "eight-tones" });
        sing = h.id;
      }
      break;
    }
    case "guido": {
      const bells = [0, 1, 2, 3, 4, 5];
      angelus(bells);
      parts.push(timed("ropes", bells, "guido", null, 0.75, { fact: "guido", names: "reveal", staff: "faint" }));
      parts.push(timed("ropes", bells, "joyful-short", null, 0.75, { fact: "staff-lines", names: true, staff: "faint" }));
      sing = "joyful";
      break;
    }
    case "eight": {
      angelus(EIGHT);
      parts.push({ kind: "demo", bells: EIGHT, notes: [{ d: 6, beats: 2 }, { d: null, beats: 1 }, { d: 7, beats: 2 }], bpm: 80, label: "Ti and do", fact: "ti-home" });
      parts.push({ kind: "demo", bells: EIGHT, notes: [{ d: 0, beats: 1 }, { d: 7, beats: 1 }, { d: 0, beats: 2, chord: [0, 7] }], bpm: 80, label: "An octave", fact: "octave" });
      parts.push({ kind: "timed", style: "color", bells: EIGHT, notes: [...even(rounds()), ...even(rounds())], bpm: 120, speed: speedOf(ctx, 0.9), label: "Rounds", fact: "rounds", names: true, grace: null });
      parts.push(timed("color", EIGHT, "joy-world", null, 0.9, { names: true }));
      parts.push(timed("color", EIGHT, "joyful-short", null, 0.9, { names: true }));
      sing = "joy-world";
      break;
    }
    case "lights-out": {
      const id = plays % 2 ? "joy-world" : "joyful-short";
      angelus(EIGHT);
      parts.push(timed("ink", EIGHT, id, null, 1, { fact: "lights-out", label: `${hymnById(id).title} · verse 1`, storm: true }));
      parts.push(timed("ink", EIGHT, id, null, 1.1, { label: `${hymnById(id).title} · verse 2`, storm: true }));
      sing = id === "joy-world" ? "joy-world" : "joyful";
      break;
    }
    case "carillon": {
      const pool = carillonHymns(tags);
      const h = hymnById(pool[plays % pool.length]);
      const all = notesOf(h), bells = rangeOf(all);
      angelus(bells);
      if (all.length < 40) {
        parts.push(timed("color", bells, h.id, null, 0.9, { fact: "carillon", names: true, label: `${h.title} · in color`, endsHymn: false }));
        parts.push(timed("ink", bells, h.id, null, 1, { fact: "ledgers", names: true, label: `${h.title} · in ink` }));
      } else {
        const half = Math.ceil(h.lines.length / 2), a = [...Array(half).keys()], b = [...Array(h.lines.length - half).keys()].map((i) => i + half);
        parts.push(timed("color", bells, h.id, a, 0.9, { fact: "carillon", names: true, label: `${h.title} · first half`, endsHymn: false }));
        parts.push(timed("ink", bells, h.id, b, 1, { fact: "ledgers", names: true, label: `${h.title} · second half` }));
      }
      sing = h.id;
      break;
    }
    case "change": {
      parts.push({ kind: "change", bells: EIGHT, bpm: 110, label: "Rounds", fact: "rounds" });
      break;
    }
    case "medley": {
      parts.push({ kind: "medley", label: "Hymn Medley" });
      break;
    }
  }
  return { parts, sing, title: floor.name };
}

/** The wooden board: knocks start slow and speed up, then end with three strong ones, the way monks tap it. */
export function boardKnocks() {
  const out = [];
  let b = 1.6;
  while (b > 0.5) { out.push({ d: BOARD, beats: b }); b *= 0.86; }
  for (let i = 0; i < 4; i++) out.push({ d: BOARD, beats: 0.5 });
  out.push({ d: BOARD, beats: 1 }, { d: BOARD, beats: 1 }, { d: BOARD, beats: 2 });
  return out.map((n) => ({ ...n, beats: Math.round(n.beats * 100) / 100 }));
}

/** The Carillon's hymns, in the order it rings them: the season's own first (so the floor follows the church year),
 *  then the all-year ones. Left out: Silent Night's first line (Ding-Dong's) and the Songbook's Christ Is Risen
 *  (the bells ring their own). */
const CARILLON_ALL_YEAR = ["old-hundredth", "joyful"];
const NOT_IN_CARILLON = ["silent-night-start", "christ-risen-1906"];
export const carillonHymns = (tags = []) => [
  ...HYMNS.filter((h) => h.seasons && h.lines.length && inSeason(h, tags) && !NOT_IN_CARILLON.includes(h.id)).map((h) => h.id),
  ...CARILLON_ALL_YEAR,
];

/** The hymns a medley can ring: in season, with every bell inside the Carillon. */
const NOT_IN_MEDLEY = ["guido", "joyful-short", "silent-night-start", "westminster", "holy-full"]; // holy-full: the Songbook's whole hymn
export const medleyHymns = (tags) => HYMNS.filter((h) => h.lines.length && !h.songbook && !NOT_IN_MEDLEY.includes(h.id) && inSeason(h, tags));

/** One hymn of the medley, rung in ink a little faster each time (+6%). */
export function medleyPart(h, i, ctx = {}) {
  const notes = notesOf(h), r = rangeOf(notes);
  const bells = r[0] >= 0 && r[r.length - 1] <= 7 ? EIGHT : r;
  return { kind: "timed", style: "ink", bells, notes, bpm: h.bpm, speed: speedOf(ctx, 0.9 * 1.06 ** i), label: h.title, hymn: h.id, endsHymn: true, grace: ctx.ringer?.noGrace ? null : { every: ctx.ringer?.graceMore ? 2 : 3, bells, rand: ctx.rand ?? Math.random }, names: true };
}
