// Talks to the Cloudflare Worker (only used for the read-aloud voice; the game itself is offline).

import { settings } from "./store.js";

const headers = () => (settings().passcode ? { "x-app-passcode": settings().passcode } : {});

let healthCache, healthFailedAt = 0;
export const HEALTH_RETRY_MS = 30000; // a failed check is remembered for 30 s only (a flaky moment must not silence the voice all session)
/** { tts: bool, voices: string[] }. Never throws. */
export async function health(force = false) {
  if (healthCache && !force && !(healthFailedAt && Date.now() - healthFailedAt >= HEALTH_RETRY_MS)) return healthCache;
  healthFailedAt = 0;
  try {
    const r = await fetch("api/health", { headers: headers() });
    if (r.ok) healthCache = await r.json();
    else { healthCache = { tts: false, error: `HTTP ${r.status}` }; healthFailedAt = Date.now(); }
  } catch {
    healthCache = { tts: false, error: "No backend reachable (static hosting?)" };
    healthFailedAt = Date.now();
  }
  return healthCache;
}

/** Fetch server TTS audio as a Blob (or throw). */
export async function serverTts(text, voice) {
  // Audio is cached for a month; bump v when the server's voice output changes.
  const q = new URLSearchParams({ text, voice: voice || "", v: "4" });
  const r = await fetch(`api/tts?${q}`, { headers: headers() });
  if (!r.ok) throw new Error(`TTS ${r.status}`);
  return r.blob();
}
