// Sound for Read Together: the grown-ups' recorded sounds first (Mom's set f or Dad's set m, chosen on the Angelio pages:
// localStorage "angelio:voice"), the games' voice for everything else (/regroup/api/tts, like the Who's playing page), and the
// device's own voice when offline. One <audio> element is reused (iPads only let a page play after a tap). Every play settles (true: it played; false: it couldn't, so the next voice takes over).
const CLIPS = "/api/clips", CLIP = "/api/clip", TTS = "/regroup/api/tts?voice=helena&text=";
let index = { f: {}, m: {} };
let player = null;
const blobs = new Map(); // spoken text → object URL
let run = 0; // a newer request cancels the one playing

export const clipUrl = (sound, set = "f") => {
  for (const s of [set, set === "m" ? "f" : "m"]) { const v = index[s]?.[sound]; if (v != null) return `${CLIP}?set=${s}&id=${encodeURIComponent(sound)}&v=${v}`; }
  return null;
};
const chosenSet = () => { try { return localStorage.getItem("angelio:voice") === "m" ? "m" : "f"; } catch { return "f"; } };

export function loadClips() {
  return fetch(CLIPS).then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.clips) index = { f: {}, m: {}, ...j.clips }; }).catch(() => {});
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function play(url) {
  player ??= new Audio();
  return new Promise((resolve) => {
    const done = (ok) => { player.onended = player.onerror = null; clearTimeout(t); resolve(ok === true); };
    const t = setTimeout(() => done(false), 6000);
    player.onended = () => done(true);
    player.onerror = () => done(false);
    player.src = url;
    const p = player.play();
    if (p?.catch) p.catch(() => done(false));
  });
}
async function speak(text) {
  try {
    let url = blobs.get(text);
    if (!url) {
      const r = await fetch(TTS + encodeURIComponent(text));
      if (!r.ok) throw new Error("no voice");
      url = URL.createObjectURL(await r.blob());
      blobs.set(text, url);
    }
    if (!(await play(url))) throw new Error("couldn't play");
  } catch {
    try { await new Promise((res) => { const u = new SpeechSynthesisUtterance(text); u.rate = 0.9; u.onend = u.onerror = res; speechSynthesis.cancel(); speechSynthesis.speak(u); setTimeout(res, 5000); }); } catch { /* no voice at all */ }
  }
}
/** One sound: the recording if there is one, else the voice says it. */
export async function say(item) {
  const url = item.clip ? clipUrl(item.clip, chosenSet()) : null;
  if (url) { try { if (await play(url)) return; } catch { /* fall through to the voice */ } } // a clip that fails to load or play is spoken instead
  await speak(item.text ?? item.clip);
}
/** Stop what is playing now. */
export function stop() { run++; try { player?.pause(); speechSynthesis.cancel(); } catch { /* nothing playing */ } }

/**
 * Play items in order, each { clip?: "shh", text?: "ship" } (a clip falls back to being spoken), with a short gap.
 * onStep(i) fires as each starts. A newer sequence() or stop() cancels this one.
 */
export async function sequence(items, onStep = () => {}, gap = 140) {
  const mine = ++run;
  try { speechSynthesis.cancel(); player?.pause(); } catch { /* ignore */ }
  for (let i = 0; i < items.length; i++) {
    if (mine !== run) return false;
    onStep(i);
    await say(items[i]);
    if (i < items.length - 1) await wait(gap);
  }
  return mine === run;
}
