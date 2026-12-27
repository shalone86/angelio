// One round in the tower: plays each part of a run (floors.js planRun) with the rules (ring.js), the sounds
// (audio.js) and the screen (tower.js). Follow: the tower rings, you ring it back. Timed: ring as the lights reach
// the bells or the notes reach the reading line. Hold: the choir sings, you hold the pads. Endless: rows or hymns
// until the slips run out.
import * as A from "./audio.js";
import { newScore, newHymn, addPar, hit, miss, grace, amen, multFor, feasting, buildChart, judge, sweep, heldFor, follow, windowsFor, melodyNotes, WIN } from "./ring.js";
import { BOARD, EIGHT, ENDLESS, callChange, rounds, medleyHymns, medleyPart } from "./floors.js";
import { hymnById, wordsOf } from "./hymns.js";
import { nameOf } from "./notes.js";
import { vary } from "./kit/vary.js";
import { splitBells, partNotes, pairScore, statesOf, shapeGrace } from "./pair.js";

const LISTEN = ["Listen!", "Listen to the bells!", "The tower rings first.", "Listen closely!"];
const YOUR_TURN = ["Your turn!", "Now you ring it!", "Ring it back!", "Your turn to ring!"];
const NICE = ["Lovely ringing!", "Just right!", "Beautiful!", "The town can hear you!", "Ding-dong, well done!"];
const TUNE_NOW = ["Now a real hymn!", "Here comes a hymn!", "Listen, it's a hymn!"];
const FEAST = ["Feast Peal! Double points!", "A Feast Peal! Every bell rings a chord!", "Feast Peal!"];
const AMEN = ["Amen!", "Amen! You brought it home!", "Amen! Right on the home bell!"];
const ROUNDS = ["Rounds: every bell, highest to lowest!", "Start with rounds!"];
const CHANGE = ["Change!", "Swap!", "A new order!", "Listen for the swap!"];
const QUALITY = { perfect: "Perfect!", good: "Good!", ok: "OK" };

const SOFT = { soft: true }; // small lines (Listen!, Your turn!, Amen!) wait their turn instead of cutting the voice off
/** The words of a hymn's first line, read before it's rung: "Joyful, joyful, we adore Thee…" */
export const firstLine = (h) => (h?.lines?.[0]?.w ? wordsOf(h.lines[0]).map((w) => w.text).join(" ") : "");
/** What a hymn's part says before it's rung: its title, then the words of its first line. */
export const titleLine = (h) => `${h.title}.${firstLine(h) ? ` ${firstLine(h)}` : ""}`;

/**
 * The next note to ring in a timed part, for the pointing hand: the first one not rung or missed yet that can still be
 * caught at time `now`. Golden extra notes are left out (they're a bonus), and so is a hidden last note (finding the
 * home bell is the puzzle). null when there's nothing left.
 */
export function nextToRing(chart, now, win = WIN) {
  for (const n of chart.notes) if (!n.state && !n.grace && !n.hidden && now <= n.t + win.ok) return n;
  return null;
}

/**
 * Every line a run might say (its stock lines, its hymns, and the book pages not found yet), so the voice can be made
 * before it's needed. learned: the ids of the book pages already found; pageLine(id): a page's line; medley: the
 * medley's hymns.
 */
export function runLines(run, { learned = [], pageLine = () => null, medley = [] } = {}) {
  const out = [...LISTEN, ...YOUR_TURN, ...NICE, ...TUNE_NOW, ...FEAST, ...AMEN];
  const page = (id) => { if (id && !learned.includes(id)) out.push(pageLine(id)); };
  ["tune", "chord", "home-do"].forEach(page);
  for (const part of run.parts) {
    page(part.fact);
    const h = part.hymn ? hymnById(part.hymn) : null;
    if (part.kind === "follow" && h) out.push(`You just rang ${h.title}!`);
    else if (h && !part.quietTitle) out.push(titleLine(h));
    if (part.label) out.push(part.label);
    if (part.kind === "change") out.push(...ROUNDS, ...CHANGE);
    if (part.kind === "medley") for (const m of medley) out.push(titleLine(m));
  }
  return [...new Set(out.filter(Boolean))];
}

/**
 * Play a run. env: { view, run, ringer, ctx (floors ctx), say(line, { soft }) → speaks and shows (a soft line is skipped if
 * the voice is busy), quiet() → resolves when the
 * voice is done, learn(id) → the page's line the first time (else null), alive(), coach, onAmen(), onStat("perfects" | "hymns" | "families") → counts for the looks, metro() → is the
 * metronome on right now (it can be switched mid-round) }.
 * Returns { st, rows, hymns, endless, metro, by } once the run ends (or the kid leaves); metro: the metronome ticked in it.
 * env.two (a round for two, pair.js): { onHit(side, by) }: each part's bells are split, the lower ones Blue's and the higher ones
 * Red's; `by` counts the bells each one rang right. env.rings: { blue, red } each one's ringer (their rules for their bells and their
 * own streak and Feast Peal; the score is one total); `ringer` is then only what the plan needs (the shared tempo).
 */
export async function playRun(env) {
  const { view, run, ringer, say, quiet, learn, alive } = env;
  const two = !!env.two, rings = env.rings;
  const st = two ? pairScore(rings) : newScore(ringer);
  let tap = () => {}, release = () => {}, skip = () => {};
  let want = () => null; // the bell to ring next, for the pointing hand when the kid waits (null: nothing to ring now)
  env.handlers({ tap: (d, e) => tap(d, e), release: (d, e) => release(d, e), skip: () => skip(), want: () => want() });
  const out = { st, rows: 0, hymns: 0, endless: null, rang: [], metro: false, by: { blue: 0, red: 0 } };
  // two players: the part's bells are shared out (lower: Blue, higher: Red); the view tints each side's ropes and notes
  let own = null;
  const split = (part) => { if (two) own = splitBells(part.bells ?? EIGHT, partNotes(part)); return own; };
  // whose bell is it: the score state (streak, Feast Peal, rules) and the timing windows of the one who rings it (solo: the one ringer)
  const sideOf = (d) => (own ? own.owner(d) : "blue");
  const stOf = (d) => (two ? st.sides[sideOf(d)] : st);
  const rulesOf = (d) => stOf(d).r;
  const wins = two ? { blue: windowsFor(rings.blue), red: windowsFor(rings.red) } : null, win = two ? null : windowsFor(ringer);
  const winOf = (d) => (two ? wins[sideOf(d)] : win);
  const winWide = two ? { perfect: Math.max(wins.blue.perfect, wins.red.perfect), good: Math.max(wins.blue.good, wins.red.good), ok: Math.max(wins.blue.ok, wins.red.ok) } : win; // (the finger's guess of what can still be caught)
  const multOf = (s) => multFor(s.streak, s.r.maxMult ?? 4, s.r.multStep ?? 4);
  const anyFeast = (now) => statesOf(st).some((s) => feasting(s, now));
  // a rule that differs by bell (Play together) goes to the view as a function of the bell; solo stays a plain true or false
  const perBell = (key, extra = true) => (two ? (d) => !!rulesOf(d)[key] && extra : !!ringer[key] && extra);
  const hangFor = (part, opts = {}) => { split(part); return two ? { ...opts, owners: own.map } : opts; };
  const credit = (d) => { if (!two || !own) return; const side = own.owner(d); out.by[side]++; env.two.onHit?.(side, out.by); };

  const wait = (sec) => new Promise((r) => setTimeout(r, sec * 1000));
  const ringIt = (d, opts = {}) => {
    if (d === BOARD) A.knock(opts); else if (opts.chord) A.chord(d, opts); else A.ring(d, opts);
    view.swing(d, (opts.vol ?? 1) < 0.6 ? "swing-soft" : "swing");
  };
  const hud = () => {
    const now = A.now();
    view.setScore(st, two ? 1 : multOf(st), anyFeast(now), two ? Object.fromEntries(Object.entries(st.sides).map(([side, s]) => [side, { mult: multOf(s), streak: s.streak, feast: feasting(s, now), bar: (s.streak % (s.r.multStep ?? 4)) / (s.r.multStep ?? 4) }])) : null);
  };
  const talk = async (line, max = 9) => {
    if (!line || !alive()) return;
    say(line);
    await Promise.race([quiet(), wait(max), new Promise((r) => { skip = r; })]);
    skip = () => {};
  };
  const intro = async (part) => {
    view.setPart(part.label ?? "");
    const fact = part.fact ? learn(part.fact) : null;
    const h = part.hymn && part.kind !== "follow" ? hymnById(part.hymn) : null;
    if (fact) await talk(fact);
    if (h && !part.quietTitle) await talk(titleLine(h), 7);
    else if (!fact && part.label) say(part.label, SOFT);
  };
  const scored = (r, d, n = null) => {
    if (r.feastStarted) {
      view.pop(two ? `${sideOf(d) === "red" ? "Red's" : "Blue's"} Feast Peal! ×2` : "Feast Peal! ×2", null, "feast");
      const f = learn("chord");
      if (f) say(f); else say(vary("feast", FEAST), SOFT);
    }
    if (r.home) view.pop("Home! +30", d, "good");
    if (r.families) { env.onStat?.("families"); view.dove(); view.pop("👨‍👩‍👧 +4", null, "good"); }
    if (n?.hidden) {
      const p = amen(stOf(d));
      view.pop(`Amen! +${p}`, d, "amen");
      say(vary("amen", AMEN), SOFT);
      const line = env.onAmen?.();
      if (line) say(line); // waits for "Amen!" to finish
    }
    hud();
  };

  // ── Follow: the tower rings a phrase, then you ring it back ──
  const demo = async (notes, bpm, speed = 1, light = true) => {
    const beat = 60 / (bpm * speed);
    let t = 0.35;
    const start = A.now();
    for (const n of notes) {
      if (n.d !== null) {
        const at = start + t;
        for (const d of n.chord ?? [n.d]) A[d === BOARD ? "knock" : "ring"](d, { at, vol: d === BOARD ? 1 : 0.9 });
        if (light) setTimeout(() => { if (!alive()) return; for (const d of n.chord ?? [n.d]) { view.swing(d); view.glow(d, true); } setTimeout(() => (n.chord ?? [n.d]).forEach((d) => view.glow(d, false)), Math.min(500, beat * n.beats * 800)); }, t * 1000);
      }
      t += n.beats * beat;
    }
    await wait(t + 0.25);
  };
  const dots = (phrase, pos, wrong = []) => view.row(`<span class="dots">${phrase.map((n, i) => `<i class="${i < pos ? (wrong.includes(i) ? "slip" : "done") : i === pos ? "now" : ""}"></i>`).join("")}</span>`);
  const copy = (phrase, part) => new Promise((resolve) => {
    let pos = 0, idle = 0;
    const wrong = [];
    const hint = () => { if (phrase[pos] && rulesOf(phrase[pos].d).glowAhead) { view.clearGlow("ahead"); view.glow(phrase[pos].d, true, "ahead"); } };
    dots(phrase, 0); hint();
    want = () => (pos < phrase.length ? phrase[pos].d : null);
    env.coach?.tip("follow", "Ring the bells the tower rang, in the same order!", () => env.spotOf(phrase[0].d));
    const nudge = () => { idle = setTimeout(() => { if (!alive() || pos >= phrase.length) return; view.glow(phrase[pos].d, true, "ahead"); nudge(); }, 7000); };
    nudge();
    tap = (d) => {
      if (pos >= phrase.length) return;
      clearTimeout(idle); nudge();
      env.coach?.done("follow");
      const r = follow(phrase, pos, d);
      const now = A.now();
      if (r.ok) {
        ringIt(d, { chord: feasting(stOf(d), now) });
        credit(d);
        scored(hit(stOf(d), "perfect", now, d), d);
        if (part?.names === "reveal" && view.reveal(d)) view.pop(nameOf(d), d, "name");
      } else {
        A.clonk(); ringIt(r.expected.d, { vol: 0.3 });
        view.glow(r.expected.d, true, "ahead"); setTimeout(() => view.glow(r.expected.d, false, "ahead"), 500);
        miss(stOf(d)); wrong.push(pos); hud();
      }
      pos++;
      dots(phrase, pos, wrong);
      if (pos >= phrase.length) { clearTimeout(idle); view.clearGlow("ahead"); tap = () => {}; want = () => null; setTimeout(() => resolve(wrong.length), 350); }
      else hint();
    };
  });
  async function followPart(part) {
    view.hang(part.bells, hangFor(part, { names: part.names }));
    view.draw(null);
    await intro(part);
    for (let p = 0; p < part.phrases.length && alive(); p++) {
      const phrase = part.phrases[p];
      if (p === part.tuneAt) say(vary("tune-now", TUNE_NOW), SOFT);
      else say(vary("listen", LISTEN), SOFT);
      view.cue("👂", "listen");
      await demo(phrase, part.bpm);
      if (!alive()) return;
      view.cue(""); // no finger here: the hand (app.js) points at the next bell only after a quiet spell with no tap
      say(vary("your-turn", YOUR_TURN), SOFT);
      addPar(st, phrase.length);
      await copy(phrase, part);
      view.cue("");
      if (!alive()) return;
      await wait(0.35);
    }
    view.row("");
    if (part.hymn) { const h = hymnById(part.hymn), f = learn("tune"); if (f) say(f); else say(`You just rang ${h.title}!`, SOFT); out.rang.push(h.id); await wait(1.2); }
    else say(vary("nice", NICE), SOFT);
  }

  // ── Timed: ropes, the staff in color or ink, the wooden board, and held notes ──
  async function timedPart(part, { missLimit = 0 } = {}) {
    const hold = part.kind === "hold";
    const style = hold ? "hold" : part.style;
    view.hang(part.bells, hangFor(part, { names: part.names, color: style !== "ink", soft: perBell("softInk", style === "ink"), pads: hold }));
    view.storm(!!part.storm);
    view.draw(null);
    await intro(part);
    if (!alive()) return;
    if (part.hymn) statesOf(st).forEach(newHymn);
    const chart = buildChart(part.notes, { bpm: part.bpm, speed: part.speed ?? 1, lead: 4, grace: hold ? null : part.grace, hideLast: !!(part.endsHymn && part.hymn) && !hold });
    if (two) chart.notes = shapeGrace(chart.notes, (d) => own.owner(d), rings, !!(rings.blue.graceMore || rings.red.graceMore)); // (each side's own golden notes)
    addPar(st, melodyNotes(chart).length);
    const look = style === "board" ? chart.beat * 3.5 : chart.beat * 3;
    const start = A.now() + 0.5;
    for (let k = 0; k < 4; k++) {
      A.tick(start + k * chart.beat, k === 0);
      setTimeout(() => alive() && view.cue(String(k + 1), "count"), (0.5 + k * chart.beat) * 1000);
    }
    setTimeout(() => alive() && view.cue(""), (0.5 + 4 * chart.beat) * 1000);
    const first = melodyNotes(chart)[0];
    env.coach?.tip(style === "ink" || style === "color" ? "staff" : "ropes",
      style === "ink" || style === "color" ? "Ring each note's bell when it reaches the yellow line!" : hold ? "Hold the glowing pad while the choir sings!" : "Ring the bell when its light reaches the bottom!",
      () => env.spotOf(first.d));
    const voices = new Map();
    const t = () => A.now() - start;
    want = () => nextToRing(chart, t(), winWide)?.d ?? null;
    // the metronome: a tock on every beat after the count-in, to the last note, scheduled a moment ahead on the audio clock
    let nextBeat = 4, shownBeat = -1;
    const metronome = () => {
      const on = !!env.metro?.(), clock = A.now();
      while (nextBeat * chart.beat <= chart.end + 0.01 && start + nextBeat * chart.beat < clock + 0.12) {
        const at = start + nextBeat * chart.beat;
        if (on && at > clock - 0.03) { A.tock(at); out.metro = true; }
        nextBeat++;
      }
      const k = Math.floor((clock - start) / chart.beat);
      if (on && k !== shownBeat && k >= 0 && k * chart.beat <= chart.end + 0.01) { shownBeat = k; view.tock?.(k); }
    };
    tap = (d, e) => {
      const T = A.eventTime(e) - start, now = A.now();
      env.coach?.done(style === "ink" || style === "color" ? "staff" : "ropes");
      if (hold) {
        const w = winOf(d), n = chart.notes.find((x) => !x.state && x.d === d && T >= x.t - w.ok && T <= x.t + Math.max(w.ok, x.dur * 0.6));
        if (!n) { ringIt(d, { vol: 0.25 }); return; }
        const dt = Math.abs(T - n.t);
        n.state = "hit"; n.holding = true;
        voices.get(n)?.lead(true); view.held(d, true);
        scored(hit(stOf(d), dt <= w.perfect ? "perfect" : dt <= w.good ? "good" : "ok", now, d), d);
        if (dt <= w.perfect) env.onStat?.("perfects");
        view.pop(QUALITY[dt <= w.perfect ? "perfect" : dt <= w.good ? "good" : "ok"], d);
        return;
      }
      const r = judge(chart, d, T, winOf(d));
      if (r?.note && !r.grace) {
        r.note.state = "hit";
        ringIt(d, { chord: feasting(stOf(d), now) });
        credit(d);
        const h = hit(stOf(d), r.quality, now, d);
        if (r.quality === "perfect") env.onStat?.("perfects"); // (the looks' counters: app.js feeds the unlock tracker)
        view.pop(`${QUALITY[r.quality]}${h.points ? ` +${h.points}` : ""}`, d, r.quality === "perfect" ? "good" : "");
        if (part.names === "reveal" && view.reveal(d)) view.pop(nameOf(d), d, "name");
        scored(h, d, r.note);
      } else if (r?.grace) {
        r.note.state = "hit"; ringIt(d, { vol: 0.8 });
        view.pop(`✨ +${grace(stOf(d))}`, d, "gold"); hud();
      } else ringIt(d, { vol: 0.45 }); // a stray tap just rings: no penalty
    };
    release = (d, e) => {
      if (!hold) return;
      const n = chart.notes.find((x) => x.holding && x.d === d);
      if (!n) return;
      endHold(n, A.eventTime(e) - start);
    };
    const endHold = (n, T) => {
      n.holding = false; voices.get(n)?.lead(false); view.held(n.d, false);
      if (heldFor(n, T) >= 1) { const p = 30 * multOf(stOf(n.d)); st.score += p; view.pop(`Held! +${p}`, n.d, "good"); hud(); }
    };
    let abandoned = false; // the medley's miss limit ended this part before its last note
    await new Promise((resolve) => {
      const frame = () => {
        if (!alive()) return resolve();
        metronome();
        const now = t();
        if (hold) for (const n of chart.notes) {
          if (!n.sung && n.t - now < 0.25) { n.sung = true; voices.set(n, A.sing(n.d, { at: start + n.t, dur: n.dur * 0.96, vol: 0.8 })); }
          if (n.holding && now >= n.t + n.dur) endHold(n, now);
        }
        for (const n of two ? [...sweep(chart, now, wins.blue, (x) => own.owner(x.d) === "blue"), ...sweep(chart, now, wins.red, (x) => own.owner(x.d) === "red")] : sweep(chart, now, win)) {
          miss(stOf(n.d)); hud();
          ringIt(n.d, { vol: 0.28 });
          if (n.hidden) view.pop(`It was ${nameOf(n.d)}`, n.d);
        }
        view.draw({ style, notes: chart.notes, time: now, look, beat: chart.beat, staff: part.staff, showHidden: perBell("showHidden"), soft: perBell("softInk", style === "ink"), glowAhead: perBell("glowAhead"), owners: own?.map });
        if (anyFeast(A.now()) !== view.el.classList.contains("feast")) hud();
        if (missLimit && st.misses >= missLimit && !chart.notes.every((n) => n.state && !n.holding)) { abandoned = true; return resolve(); }
        if (now > chart.end + 0.4 && chart.notes.every((n) => n.state && !n.holding)) return resolve();
        requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    });
    tap = () => {}; release = () => {}; want = () => null;
    view.clearGlow("ahead"); view.draw(null);
    if (part.hymn && part.endsHymn && !abandoned && alive()) { out.rang.push(part.hymn); env.onStat?.("hymns"); }
    return !abandoned;
  }

  async function demoPart(part) {
    view.hang(part.bells, hangFor(part, { names: true }));
    view.draw(null);
    view.setPart(part.label ?? "");
    const fact = part.fact ? learn(part.fact) : null;
    if (fact) say(fact);
    await demo(part.notes, part.bpm);
    if (fact) await Promise.race([quiet(), wait(6)]);
  }

  // ── Endless: Change Ringing (rows) and the Hymn Medley ──
  async function changePart(part) {
    view.hang(EIGHT, hangFor({ bells: EIGHT }, { names: true }));
    view.draw(null);
    await intro(part);
    let row = rounds(), slips = 0, swap = -1, i = 0;
    const rand = env.ctx.rand ?? Math.random;
    while (alive() && slips < ENDLESS.change.slips) {
      view.setPart(i === 0 ? "Rounds" : `Row ${i + 1}`);
      say(i === 0 ? vary("rounds", ROUNDS) : vary("change", CHANGE), SOFT);
      const phrase = row.map((d) => ({ d, beats: 0.5 }));
      await demo(phrase, part.bpm, 1.03 ** i);
      if (!alive()) return;
      say(vary("your-turn", YOUR_TURN), SOFT);
      addPar(st, phrase.length);
      const wrong = await copy(phrase, part);
      if (wrong) { slips++; view.pop(`Slip ${slips} of ${ENDLESS.change.slips}`, null, ""); }
      else { out.rows++; view.pop(`Row ${out.rows}!`, null, "good"); if (out.rows % 4 === 0) view.dove(); }
      ({ row, swap } = callChange(row, rand, swap));
      i++;
      await wait(0.4);
    }
    out.endless = { kind: "change", count: out.rows };
  }
  async function medleyPart_(part) {
    const pool = medleyHymns(env.ctx.tags ?? []);
    const rand = env.ctx.rand ?? Math.random;
    const order = pool.slice().sort(() => rand() - 0.5);
    let i = 0;
    while (alive() && st.misses < ENDLESS.medley.misses) {
      const h = order[i % order.length];
      const p = medleyPart(h, i, { ...env.ctx, ringer });
      p.label = `${h.title} · ${i + 1}`;
      const rung = await timedPart(p, { missLimit: ENDLESS.medley.misses });
      if (!alive() || !rung) break; // (a hymn the miss limit ended isn't counted)
      out.hymns++;
      view.pop(`${out.hymns} ${out.hymns === 1 ? "hymn" : "hymns"}!`, null, "good");
      i++;
    }
    out.endless = { kind: "medley", count: out.hymns };
  }

  hud();
  for (const part of run.parts) {
    if (!alive()) break;
    if (part.kind === "follow") await followPart(part);
    else if (part.kind === "timed" || part.kind === "hold") await timedPart(part);
    else if (part.kind === "demo") await demoPart(part);
    else if (part.kind === "change") await changePart(part);
    else if (part.kind === "medley") await medleyPart_(part);
  }
  view.storm(false);
  return out;
}
