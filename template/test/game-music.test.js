// The arcade games' music (kit/game-music.js + kit/arcade-music.js): every chant in every style is a real song,
// and the shuffle never plays the same chant twice in a row.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickNext, partsOf, musicOn, songName } from "../public/js/kit/game-music.js";

const AM = globalThis.ArcadeMusic;

test("13 chants, 3 styles, each a song with bars and a sane tempo", () => {
  assert.equal(AM.CHANTS.length, 13);
  assert.deepEqual(Object.keys(AM.CHANT_STYLES), ["lofi", "warm", "bright"]);
  for (const id of AM.CHANTS) for (const st of Object.keys(AM.CHANT_STYLES)) {
    const vid = AM.chantVersion(id, st), song = AM.SONGS[vid];
    assert.ok(song && song.bars.length >= 4, vid);
    assert.ok(song.bpm >= 70 && song.bpm <= 124, vid);
    assert.ok(AM.loopLength(vid) > 10 && AM.loopLength(vid) < 90, vid);
  }
});

test("the shuffle never repeats a chant back to back, and uses every chant, all in his upbeat style at 110 to 120 BPM, leads taking turns", () => {
  let last = null, lastLead = null; const ids = new Set(), styles = new Set(), leads = new Set();
  for (let i = 0; i < 1000; i++) {
    const n = pickNext(last, Math.random, lastLead);
    assert.notEqual(n.id, last); assert.notEqual(n.lead, lastLead); lastLead = n.lead; leads.add(n.lead);
    assert.ok(AM.SONGS[n.vid]);
    ids.add(n.id); styles.add(n.style); last = n.id;
  }
  assert.equal(ids.size, 13); assert.deepEqual([...styles], ["bright"]); assert.equal(leads.size, 5);
  for (const id of AM.CHANTS) { const bpm = AM.SONGS[AM.chantVersion(id, "bright")].bpm; assert.ok(bpm >= 110 && bpm <= 120, id + " " + bpm); }
});

test("a song is the theme, two solos, the theme; solos never repeat back to back, even across songs", () => {
  let last = null; const seen = new Set();
  for (let i = 0; i < 500; i++) {
    const p = partsOf(last);
    assert.equal(p.length, 4); assert.equal(p[0], "melody"); assert.equal(p[3], "melody");
    assert.notEqual(p[1], last); assert.notEqual(p[1], p[2]);
    for (const x of [p[1], p[2]]) { assert.ok(AM.SOLOS.includes(x), x); seen.add(x); }
    last = p[2];
  }
  assert.equal(seen.size, AM.SOLOS.length);
});

test("every chant has a short name for the music menu", () => {
  for (const id of AM.CHANTS) { const n = songName(id); assert.ok(n && !n.includes(" · "), id + ": " + n); }
  assert.equal(songName("nope"), "");
});

test("music is on unless switched off", () => assert.equal(musicOn(), true));

test("each arcade game starts the music and its offline list has both files", async () => {
  const fs = await import("node:fs");
  for (const g of ["candles", "usher", "porter", "match", "garden", "procession", "kitchen"]) {
    const app = fs.readFileSync(`../apps/${g}/public/js/app.js`, "utf8"), sw = fs.readFileSync(`../apps/${g}/public/sw.js`, "utf8");
    assert.match(app, /startGameMusic\(/, g);
    assert.match(sw, /"js\/kit\/game-music\.js"/, g);
    assert.match(sw, /"js\/kit\/arcade-music\.js"/, g);
  }
});
