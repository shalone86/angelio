// The Jesse Tree's narrator: the family's own recordings first, the computer voice only for what nobody recorded.
// The same pick as every game (localStorage "angelio:voice": "f" Mom, "m" Dad, "v-…" family and friends, or "robot");
// a sentence that voice didn't record is read by Mom, else Dad, else the games' voice (/snap/api/tts), else the
// device's own voice. Lines are found by their exact words, one sentence each, with the same id the recorder uses
// (lineId, as in kit/tts.js), so recording "Abraham." and the day's line at angelio.org/admin/sounds ("Jesse Tree"
// group) is all it takes. Kept small on purpose: kit/tts.js would bring the games' whole store onto the home page.
//
//   const voice = jesseVoice(); await voice.say("Abraham. God called Abraham…"); voice.stop();
//   voice.pause(); voice.resume();   // hold the reading and pick it up again (the story player's ⏸)

import { STORY } from "./jesse-tree.js";

/** The id of a line: "line-" + a short hash of its words (the same as kit/tts.js and the recorder). */
export function lineId(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text).replace(/\s+/g, " ").trim()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return `line-${h.toString(36)}`;
}

/** Split after . ! ? and the spaces that follow (written without a regex lookbehind: old Safari cannot parse one). */
const splitSentences = (s) => { const out = []; let from = 0; for (const m of s.matchAll(/[.!?]\s+/g)) { out.push(s.slice(from, m.index + 1)); from = m.index + m[0].length; } out.push(s.slice(from)); return out; };

/** One sentence each, as they are recorded. */
export const sentences = (t) => splitSentences(String(t ?? "")).map((s) => s.trim()).filter((s) => /\p{L}/u.test(s));

/** What a day says: its name, its story and how it points to Jesus; when its box opens, first the reminder that the
 *  Jesse Tree is one story (STORY). */
export const narration = (o, { story = false } = {}) => `${story ? `${STORY} ` : ""}${o.name}. ${o.line} ${o.jesus}`;

const SILENCE = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
const local = (k) => { try { return localStorage.getItem(k); } catch { return null; } };

/** A recording of this sentence: its /api/clip URL in the chosen voice (or Mom's, then Dad's), else null. */
export function clipUrl(index, sentence, want = local("angelio:voice") || "f", code = local("angelio:code")) {
  if (!index || want === "robot") return null;
  for (const s of [sentence, sentence.replace(/\.$/, "")]) {
    const id = lineId(s);
    for (const set of [...new Set([want, "f", "m"])]) {
      const v = index[set]?.[id];
      if (v != null) return `/api/clip?set=${set}&id=${id}&v=${v}${set.startsWith("v-") && code ? `&code=${encodeURIComponent(code)}` : ""}`;
    }
  }
  return null;
}

/**
 * The narrator. say(text) reads it sentence by sentence and resolves when it's done (or stopped); stop() ends it.
 * opts.online: false to use only the device voice (the preview page off angelio.org).
 * opts.onSilent(): called when nothing could be heard (no voice on this device, or it wouldn't start), so the page can
 * say so; opts.onSound(): called when a line starts playing.
 */
export function jesseVoice({ online = true, onSilent = () => {}, onSound = () => {} } = {}) {
  let index = null, run = 0;
  // pause(): `held` until resume(). A recording stops where it is; the device's voice starts its sentence again
  // (phones can't pause it). `waiting`: what resume() wakes up.
  let held = false, cut = false, clipOn = null, clipEnd = null, waiting = [];
  const unheld = () => (held ? new Promise((r) => waiting.push(r)) : null);
  const synth = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;
  let voices = [];
  const loadVoices = () => { try { voices = synth.getVoices() || []; } catch { /* none */ } };
  if (synth) { loadVoices(); try { synth.addEventListener?.("voiceschanged", loadVoices); } catch { /* old */ } } // they load late on phones
  const english = () => voices.find((v) => /^en[-_]US/i.test(v.lang) && v.localService) || voices.find((v) => /^en/i.test(v.lang));
  const keep = new Set(); // phones drop an utterance's events if nothing holds it
  const player = typeof Audio !== "undefined" ? new Audio() : null;
  if (online && typeof fetch !== "undefined") {
    const code = local("angelio:code");
    fetch("/api/clips", code ? { headers: { "x-angelio-code": code } } : undefined).then((r) => (r.ok ? r.json() : null))
      .then((j) => { index = j?.clips ?? null; }).catch(() => {});
  }
  const play = (url) => new Promise((res, rej) => {
    if (!player) return rej(new Error("no audio"));
    let t = 0;
    const done = () => { player.onended = player.onpause = player.onerror = null; clearTimeout(t); clipOn = clipEnd = null; res(); };
    const arm = () => { clearTimeout(t); t = setTimeout(done, 20000); };
    arm();
    player.onended = done;
    player.onpause = () => { if (held) clearTimeout(t); else done(); };
    player.onerror = () => { done(); rej(new Error("clip")); };
    player.src = url;
    clipEnd = done;
    clipOn = () => { arm(); player.play().catch(done); }; // resume() carries on from where it stopped
    player.play().then(() => onSound()).catch((e) => { done(); rej(e); });
  });
  // the device's own voice. Started straight from the tap (no await before it), or phones won't let it speak.
  const device = (text) => new Promise((res) => {
    if (!synth || typeof SpeechSynthesisUtterance === "undefined") { onSilent(); return res("silent"); }
    let started = false;
    const u = new SpeechSynthesisUtterance(text);
    const end = (how) => { clearTimeout(t); clearTimeout(check); keep.delete(u); res(how); };
    u.lang = "en-US"; u.rate = 0.95; u.pitch = 1.05;
    const v = english(); if (v) u.voice = v;
    u.onstart = () => { started = true; onSound(); };
    u.onend = () => end();
    u.onerror = (e) => { if (/interrupted|canceled/.test(e?.error ?? "")) return end(); onSilent(); end("silent"); };
    const t = setTimeout(() => end(), 5000 + text.length * 120); // (after the check below)
    // nothing after a few seconds: this device isn't speaking (no voice installed, or the page isn't allowed to)
    // (a voice stuck "speaking" with nothing coming out counts too: it happens in desktop browsers)
    const check = setTimeout(() => { if (!started) { onSilent(); try { synth.cancel(); } catch { /* fine */ } end("silent"); } }, 4000);
    keep.add(u);
    try { synth.resume(); synth.speak(u); } catch { onSilent(); end("silent"); }
  });
  let serverOk = online, unlocked = false;
  // Phones only let a page speak after a tap: the first say() comes from a tap, so it wakes both voices up at once
  // (the clip or voice that really speaks may come after a fetch, outside the tap).
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try { if (synth && online) synth.speak(new SpeechSynthesisUtterance(" ")); } catch { /* no voice */ }
    try { if (player) { player.muted = true; player.src = SILENCE; player.play().then(() => { player.pause(); player.muted = false; }, () => { player.muted = false; }); } } catch { /* fine */ }
  }
  async function sayOne(s, id) {
    if (held) await unheld(); // (no wait otherwise: the device's voice must start inside the tap)
    if (id !== run) return;
    const clip = clipUrl(index, s);
    if (clip) { try { await play(clip); return; } catch { /* the voice below */ } }
    if (id !== run) return;
    if (serverOk) {
      try {
        const r = await fetch(`/snap/api/tts?${new URLSearchParams({ text: s, voice: "", v: "4" })}`);
        if (!r.ok) throw new Error("voice");
        const url = URL.createObjectURL(await r.blob());
        if (held) await unheld();
        if (id !== run) return;
        await play(url); return;
      } catch { serverOk = false; }
    }
    return id === run ? device(s) : undefined;
  }
  return {
    async say(text) {
      const id = ++run;
      this.stop(false); unlock();
      // (once the device voice can't be heard, the rest of this text isn't tried: the page says why instead)
      for (const s of sentences(text)) {
        let how;
        do { cut = false; if (id !== run) return; how = await sayOne(s, id); } while (cut && id === run); // paused mid-sentence: say it again
        if (how === "silent") return;
      }
    },
    /** Hold the reading (the story's ⏸); resume() picks it up. stop() and say() end a pause. */
    pause() {
      if (held) return;
      held = true;
      try { if (player && !player.paused) player.pause(); } catch { /* ignore */ }
      try { if (synth && (synth.speaking || synth.pending)) { cut = true; synth.cancel(); } } catch { /* no voice */ }
    },
    resume() {
      if (!held) return;
      held = false;
      clipOn?.();
      for (const r of waiting.splice(0)) r();
    },
    get paused() { return held; },
    stop(bump = true) {
      if (bump) run++;
      if (held) clipEnd?.(); // a paused recording is let go
      held = false; cut = false;
      for (const r of waiting.splice(0)) r();
      try { if (player && !player.paused) player.pause(); } catch { /* ignore */ }
      try { if (synth && (synth.speaking || synth.pending)) synth.cancel(); } catch { /* no voice */ }
    },
  };
}

/** Every sentence the Jesse Tree says, for the recording list (admin/lines.json, group "Jesse Tree"): [{ text, where }]. */
export function jesseLines(ornaments) {
  const out = new Map([[STORY, "Jesse Tree: every day's story starts with this"]]);
  ornaments.forEach((o, i) => { for (const s of sentences(narration(o))) if (!out.has(s)) out.set(s, `Jesse Tree day ${i + 1}: ${o.name}`); });
  return [...out].map(([text, where]) => ({ text, where }));
}
