// The Studio's "3D song" card for a song: turn Watch & Sing's animated player on, pick his characters and a color, find
// the beat, paste the words and time them by tapping. Everything is saved in the song's `player` data (rules and helpers:
// /js/song-data.js; the player itself: /watch/js/song3d/). Nothing here needs code or AI.
import { cleanPlayer, playable, timedLines, linesFromTaps, splitLines, clock, MOVES, MOVE_NAMES, DEFAULT_COLOR, MAX_CHARACTERS } from "/js/song-data.js";
import { detectBeats, decodeMono } from "/js/song-beats.js";
import { readVox } from "/js/vox.js";

const COLORS = ["#ffb23f", "#ff7a59", "#ff6b9d", "#b57cff", "#4aa8ff", "#3fcf8e", "#ffd23f"];
/** The song's sound: the player's own audio, else its "🎧 Song (audio)" download. */
export const audioOf = (x) => x.player?.audio ?? (x.downloads ?? []).find((d) => /Song \(audio\)/.test(d?.kind ?? "") && /\.(mp3|m4a|wav)$/i.test(d?.url ?? ""))?.url ?? "";

let artList = null;                 // { slug: { saved, frames, … } } from /api/art, asked once
const thumbs = new Map();           // slug → canvas drawn from the model (front view, first frame)
let stopKeys = null;                // removes the Space-bar listener of the card before it

async function models() {
  artList ??= fetch("/api/art").then((r) => r.json()).then((j) => j.voxels ?? {}).catch(() => ({}));
  return artList;
}
/** A small pixel picture of a model, seen from the front (what the dancers show the audience). */
export async function thumbOf(slug, saved) {
  if (thumbs.has(slug)) return thumbs.get(slug);
  const p = (async () => {
    const vox = readVox(await (await fetch(`/api/art/vox?slug=${encodeURIComponent(slug)}&v=${encodeURIComponent(saved ?? "")}`)).arrayBuffer());
    const { size, voxels } = vox.frames[0];
    const c = document.createElement("canvas");
    c.width = size[0]; c.height = size[2];
    const g = c.getContext("2d"), front = new Map();
    for (const [x, y, z, col] of voxels) { const k = x + z * 256; if (!front.has(k) || front.get(k)[0] > y) front.set(k, [y, col]); }
    for (const [k, [, col]] of front) { g.fillStyle = vox.palette[col] ?? "#f0f"; g.fillRect(k % 256, size[2] - 1 - Math.floor(k / 256), 1, 1); }
    return c;
  })().catch(() => null);
  thumbs.set(slug, p);
  return p;
}
const paint = (box, canvas) => { if (canvas) { const c = canvas.cloneNode(); c.getContext("2d").drawImage(canvas, 0, 0); c.className = "px"; box.replaceChildren(c); } };

/**
 * env: { h, card, media, changed, rerender, toast } from studio.js. Returns the card.
 */
export function song3dCard(env, x) {
  const { h, card, media, changed, rerender, toast } = env;
  stopKeys?.(); stopKeys = null;
  const note = `3D song of “${x.title}”`;
  const touch = (editor = false) => changed(note, { list: false, editor });
  const audio = audioOf(x);

  // Off: one button.
  if (!x.player) {
    return card("✨ 3D song",
      h("p", { class: "muted", style: "margin:0 0 8px" }, "An animated version of the song: his characters dance on the beat, the words light up as it's sung. The song is only about 2 MB (a video is 20 to 60 MB), so it downloads for trips too."),
      audio ? null : h("p", { class: "muted", style: "color:var(--warn);margin:0 0 8px" }, "⚠️ This song needs a “🎧 Song (audio)” download first (see Downloads below)."),
      h("button", { class: "blue", onclick: () => { x.player = { color: DEFAULT_COLOR }; touch(true); } }, "✨ Make an animated version"));
  }
  const p = x.player;
  const status = h("div", { class: "row s3-status", style: "flex-wrap:wrap;gap:6px;margin-bottom:8px" });
  const drawStatus = () => {
    const lines = (p.lines ?? []), timed = timedLines(lines).length;
    status.replaceChildren(
      h("span", { class: `chip ${audio ? "" : "warn"}` }, audio ? "🎧 sound ✓" : "🎧 needs a Song (audio) download"),
      h("span", { class: `chip ${playable(p) ? "" : "warn"}` }, playable(p) ? `🥁 ${p.bpm ?? "?"} BPM ✓` : "🥁 no beat yet"),
      h("span", { class: `chip ${(p.characters ?? []).length ? "" : "warn"}` }, `🧍 ${(p.characters ?? []).length} dancer${(p.characters ?? []).length === 1 ? "" : "s"}`),
      h("span", { class: `chip ${lines.length ? (timed === lines.length ? "" : "warn") : "warn"}` }, lines.length ? `📝 ${timed} of ${lines.length} lines timed` : "📝 no words yet (optional)"));
  };

  // The beat.
  const beatMsg = h("span", { class: "muted" });
  const beatBtn = h("button", { class: "blue", onclick: async () => {
    if (!audio) { toast("Add a “🎧 Song (audio)” download first."); return; }
    beatBtn.disabled = true; beatMsg.textContent = "Listening to the song…";
    try {
      const buf = await (await fetch(media(audio))).arrayBuffer();
      const { pcm, rate } = await decodeMono(buf);
      const found = detectBeats(pcm, rate);
      Object.assign(p, { bpm: found.bpm, offset: found.offset, beats: found.beats, duration: Math.round(found.duration * 10) / 10 });
      beatMsg.textContent = `Found ${found.bpm} BPM. Check it in the preview: the dancers should land on the beat.`;
      touch(); drawStatus();
    } catch { beatMsg.textContent = "Couldn't listen to the song (is the file there?)."; }
    beatBtn.disabled = false;
  } }, playable(p) ? "🥁 Find the beat again" : "🥁 Find the beat");
  if (playable(p)) beatMsg.textContent = `${p.bpm} BPM. If the dancers feel off the beat, find it again.`;

  // Color.
  const colorIn = h("input", { type: "color", value: p.color ?? DEFAULT_COLOR, "aria-label": "The song's color", style: "width:48px;height:36px;padding:0;border:0;background:none" });
  colorIn.oninput = () => { p.color = colorIn.value; touch(); };
  const swatches = COLORS.map((c) => h("button", { class: "small", style: `background:${c};width:30px;min-height:30px;padding:0;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px var(--line)`, "aria-label": c, onclick: () => { p.color = c; colorIn.value = c; touch(); } }));

  // Characters.
  const chosen = h("div", { class: "s3-chosen" });
  const grid = h("div", { class: "s3-grid" });
  const drawChosen = () => {
    chosen.replaceChildren();
    if (!(p.characters ?? []).length) chosen.append(h("p", { class: "muted", style: "margin:0" }, "No dancers yet. Pick some below: they're the characters you drew."));
    (p.characters ?? []).forEach((c, i) => {
      const t = h("span", { class: "s3-thumb" });
      models().then((list) => list[c.slug] ? thumbOf(c.slug, list[c.slug].saved).then((cv) => paint(t, cv)) : (t.textContent = "?"));
      const mv = h("select", { onchange: (e) => { c.move = e.target.value; touch(); } }, ...MOVES.map((m) => h("option", { value: m, selected: m === c.move }, MOVE_NAMES[m])));
      chosen.append(h("div", { class: "row s3-char" }, t, h("b", { class: "grow" }, c.slug), mv,
        h("button", { class: "small", "aria-label": "Move left", disabled: i === 0, onclick: () => { [p.characters[i - 1], p.characters[i]] = [p.characters[i], p.characters[i - 1]]; touch(); drawChosen(); drawGrid(); } }, "◀"),
        h("button", { class: "small", "aria-label": "Move right", disabled: i === p.characters.length - 1, onclick: () => { [p.characters[i + 1], p.characters[i]] = [p.characters[i], p.characters[i + 1]]; touch(); drawChosen(); drawGrid(); } }, "▶"),
        h("button", { class: "small danger", "aria-label": `Remove ${c.slug}`, onclick: () => { p.characters.splice(i, 1); if (!p.characters.length) delete p.characters; touch(); drawChosen(); drawGrid(); } }, "✕")));
    });
  };
  let filter = "";
  const drawGrid = async () => {
    const list = await models();
    const slugs = Object.keys(list).filter((s) => s.includes(filter)).sort();
    grid.replaceChildren(...(slugs.length ? slugs : []).map((slug) => {
      const on = (p.characters ?? []).some((c) => c.slug === slug), t = h("span", { class: "s3-thumb big" });
      thumbOf(slug, list[slug].saved).then((cv) => paint(t, cv));
      return h("button", { class: `s3-pick${on ? " on" : ""}`, "aria-pressed": on, title: slug, onclick: () => {
        p.characters ??= [];
        const at = p.characters.findIndex((c) => c.slug === slug);
        if (at >= 0) { p.characters.splice(at, 1); if (!p.characters.length) delete p.characters; }
        else if (p.characters.length >= MAX_CHARACTERS) { toast(`Up to ${MAX_CHARACTERS} dancers.`); return; }
        else p.characters.push({ slug, move: MOVES[p.characters.length % MOVES.length] });
        touch(); drawChosen(); drawGrid();
      } }, t, h("span", {}, slug));
    }));
    if (!slugs.length) grid.append(h("p", { class: "muted" }, Object.keys(list).length ? "Nothing matches." : "Couldn't load his drawings."));
  };
  const picker = h("details", { class: "s3-picker", ontoggle: (e) => { if (e.target.open) drawGrid(); } },
    h("summary", {}, "➕ Pick dancers from your drawings"),
    h("input", { type: "search", placeholder: "Find a character…", oninput: (e) => { filter = e.target.value.trim().toLowerCase(); drawGrid(); }, style: "margin:8px 0" }), grid);

  // Words and tap timing.
  const words = h("textarea", { rows: 6, placeholder: "Paste the words here, one line per line.\nThe song plays fine without them." });
  words.value = (p.lines ?? []).map((l) => l.text).join("\n");
  const lineList = h("div", { class: "s3-lines" });
  const sound = h("audio", { controls: true, preload: "auto", src: audio ? media(audio) : "", style: "width:100%;margin:6px 0" });
  const tapMsg = h("div", { class: "s3-next" });
  let tapping = false, nextAt = 0;
  const lines = () => p.lines ?? [];
  const save = () => { if (p.lines?.length === 0) delete p.lines; touch(); drawStatus(); };
  const firstUntimed = () => lines().findIndex((l) => !Number.isFinite(l.at));
  const drawLines = () => {
    lineList.replaceChildren(...lines().map((l, i) => {
      const t = h("input", { type: "number", step: "0.1", min: "0", placeholder: "—", value: Number.isFinite(l.at) ? l.at : "", "aria-label": `Start of line ${i + 1}, in seconds`, style: "width:84px" });
      t.onchange = () => { const v = parseFloat(t.value); if (Number.isFinite(v) && v >= 0) { l.at = Math.round(v * 1000) / 1000; delete l.times; } else { delete l.at; delete l.times; } save(); };
      return h("div", { class: `row s3-line${Number.isFinite(l.at) ? "" : " untimed"}` }, h("span", { class: "muted", style: "width:2.2em;text-align:right" }, i + 1), t,
        h("button", { class: "small", "aria-label": "Listen from here", disabled: !Number.isFinite(l.at), onclick: () => { sound.currentTime = Math.max(0, l.at - 0.5); sound.play(); } }, "▶"),
        h("span", { class: "grow" }, l.text));
    }));
    const n = firstUntimed();
    tapMsg.textContent = !lines().length ? "Paste the words first." : tapping ? (n >= 0 ? `Tap when this line starts: “${lines()[n].text}”` : "All the lines are timed. Check it in the preview!") : "Press Start, then tap as each line begins.";
  };
  words.oninput = () => { p.lines = linesFromTaps(words.value, [], p.lines); if (!p.lines.length) delete p.lines; save(); drawLines(); };
  const tap = () => {
    if (!tapping) return;
    const n = firstUntimed();
    if (n < 0) return;
    // people tap a moment after they hear it, so the time is nudged 0.1 s earlier
    lines()[n].at = Math.max(0, Math.round((sound.currentTime - 0.1) * 1000) / 1000); delete lines()[n].times;
    save(); drawLines();
    if (firstUntimed() < 0) { tapping = false; sound.pause(); drawLines(); toast("All lines timed ✓"); startBtn.textContent = "▶ Start tapping again"; }
  };
  const startBtn = h("button", { class: "blue", onclick: () => {
    if (tapping) { tapping = false; sound.pause(); startBtn.textContent = "▶ Start tapping"; drawLines(); return; }
    if (!lines().length) { toast("Paste the words first."); return; }
    if (!audio) { toast("This song has no audio download yet."); return; }
    // tapping carries on with the untimed lines; if everything is timed already, start over
    if (firstUntimed() < 0) lines().forEach((l) => { delete l.at; delete l.times; });
    const n = firstUntimed();
    tapping = true; sound.currentTime = n > 0 && Number.isFinite(lines()[n - 1]?.at) ? Math.max(0, lines()[n - 1].at - 1) : 0; sound.play();
    startBtn.textContent = "⏸ Stop tapping"; save(); drawLines();
  } }, "▶ Start tapping");
  const tapBtn = h("button", { class: "s3-tap", onpointerdown: (e) => { e.preventDefault(); tap(); } }, "👆 Tap: the line starts now");
  const onKey = (e) => { if (e.code === "Space" && tapping && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? "")) { e.preventDefault(); tap(); } };
  addEventListener("keydown", onKey);
  stopKeys = () => removeEventListener("keydown", onKey);
  const undoBtn = h("button", { class: "small", onclick: () => { const done = lines().map((l, i) => [l, i]).filter(([l]) => Number.isFinite(l.at)); if (done.length) { delete done[done.length - 1][0].at; delete done[done.length - 1][0].times; save(); drawLines(); } } }, "↩ Undo last tap");
  const clearBtn = h("button", { class: "small danger", onclick: () => { if (!lines().some((l) => Number.isFinite(l.at)) || confirm("Clear all the times? The words stay.")) { lines().forEach((l) => { delete l.at; delete l.times; }); save(); drawLines(); } } }, "Clear times");

  const off = h("button", { class: "small danger", onclick: () => { if (confirm("Go back to the plain video for this song? Its words, dancers and beat will be removed.")) { delete x.player; touch(true); } } }, "Turn off the animated version");

  drawStatus(); drawChosen(); drawLines();
  return card("✨ 3D song", status,
    h("p", { class: "muted", style: "margin:0 0 10px" }, "Changes show in the preview. The dancers change scene every 16 beats by themselves."),
    h("div", { class: "s3-sec" }, h("b", {}, "🥁 The beat"), h("div", { class: "row", style: "flex-wrap:wrap" }, beatBtn, beatMsg)),
    h("div", { class: "s3-sec" }, h("b", {}, "🎨 Color"), h("div", { class: "row", style: "flex-wrap:wrap;gap:6px" }, colorIn, ...swatches)),
    h("div", { class: "s3-sec" }, h("b", {}, "🧍 Dancers"), chosen, picker),
    h("div", { class: "s3-sec" }, h("b", {}, "📝 Words"), h("p", { class: "muted", style: "margin:2px 0 6px" }, "Your words, one line per line (optional). Then tap along to time them."), words,
      h("div", { class: "s3-tapbox" }, sound, tapMsg, h("div", { class: "row", style: "flex-wrap:wrap;margin:6px 0" }, startBtn, undoBtn, clearBtn), tapBtn,
        h("p", { class: "muted", style: "margin:6px 0 0" }, "On a computer you can press the Space bar instead of tapping. Tap a hair after the line starts; it's nudged 0.1 s earlier.")),
      lineList),
    h("div", { class: "s3-sec" }, off));
}

export { cleanPlayer, splitLines, clock };
