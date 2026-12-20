// Bell Tower's voice in play: one line at a time. A line waits for the one before it to finish instead of cutting it
// off, and a small line ("Listen!", "Your turn!") is let go when the voice is busy, since it would come too late.
// The kit's voice (kit/tts.js) does the speaking; this only decides when. app.js makes one for the whole game.

/** Split after . ! ? and the spaces that follow (written without a regex lookbehind: old Safari cannot parse one). */
const splitSentences = (s) => { const out = []; let from = 0; for (const m of s.matchAll(/[.!?]\s+/g)) { out.push(s.slice(from, m.index + 1)); from = m.index + m[0].length; } out.push(s.slice(from)); return out; };

/**
 * speak(line) → a promise that settles when the line has been said (kit/tts.js speak). most: how many lines may wait
 * (more, and the oldest waiting one goes). Returns { say, drop, clear, quiet, busy }.
 */
export function voiceLine(speak, { most = 2 } = {}) {
  let busy = false, now = Promise.resolve(), queue = [], gen = 0;
  const next = () => {
    const item = queue.shift();
    if (!item) { busy = false; return; }
    busy = true;
    const g = gen;
    let said;
    try { said = Promise.resolve(speak(item.line)); } catch { said = Promise.resolve(); }
    now = said.catch(() => {}).finally(() => { if (g === gen) next(); });
  };
  return {
    /** Say it after what's being said. soft: only if the voice is free. key: a newer line with the same key replaces a waiting one. */
    say(line, { soft = false, key } = {}) {
      if (!line) return false;
      if (soft && (busy || queue.length)) return false;
      if (key) queue = queue.filter((q) => q.key !== key);
      if (queue.some((q) => q.line === line)) return false;
      queue.push({ line, key });
      while (queue.length > most) queue.shift();
      if (!busy) next();
      return true;
    },
    /** Let the line being said finish, but forget the ones waiting (the round they were about is over). */
    drop() { queue = []; },
    /** Forget everything (the screen is leaving; the kit's stop() ends the line being said). */
    clear() { gen++; queue = []; busy = false; now = Promise.resolve(); },
    /** Resolves once the line being said and every line waiting have been said. */
    async quiet() { let p; do { p = now; await p; } while (p !== now); },
    get busy() { return busy || queue.length > 0; },
  };
}

/**
 * The sentences of these lines, one each, as the kit's voice makes them (it makes and keeps each sentence on its own,
 * so a stock sentence is made once): what to hand to the kit's preload() so they're ready before they're said.
 */
export const sentences = (lines) => [...new Set(lines.flatMap((t) => splitSentences(String(t ?? "").replace(/\s+/g, " ").trim()))
  .map((s) => s.replace(/^[\s,;:]+/, "").trim()).filter((s) => /[\p{L}\p{N}]/u.test(s)))];
