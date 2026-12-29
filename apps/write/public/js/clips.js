// Grown-up recordings of the sounds ("tuh", "shh"), made at angelio.org/admin/sounds: Mom's set (f) and
// Dad's set (m). The voice plays them wherever a sound is marked {{like this}}: the chosen set first, then
// the other one; a sound nobody recorded is read by the robot voice. (The same file as Spelling's, without the pickers.)
import { setClips } from "./kit/tts.js";
import * as S from "./kit/store.js";

const pickVoice = () => S.settings().soundVoice ?? (typeof localStorage !== "undefined" && localStorage.getItem("angelio:voice") === "m" ? "m" : "f");

let index = { f: {}, m: {} };
setClips((s) => {
  const want = pickVoice() === "m" ? "m" : "f";
  for (const set of [want, want === "m" ? "f" : "m"]) {
    const v = index[set]?.[s];
    if (v != null) return `/api/clip?set=${set}&id=${encodeURIComponent(s)}&v=${v}`;
  }
  return null;
});
fetch("/api/clips").then((r) => (r.ok ? r.json() : null)).then((j) => { if (j?.clips) index = { f: {}, m: {}, ...j.clips }; }).catch(() => {});
