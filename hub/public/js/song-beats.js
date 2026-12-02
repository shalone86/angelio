// Finds the beat of a song, for animated songs (see song-data.js). Pure: give it mono sound (numbers between -1 and 1)
// and its sample rate. The browser (the Studio) decodes the MP3 with Web Audio; tools/song-beats.mjs decodes with ffmpeg.
//   detectBeats(pcm, rate) → { bpm, offset, beats: [seconds…], duration }
// How: loudness every ~23 ms, its rises ("onsets"), the tempo by autocorrelation (70–180 BPM, gently preferring ~110),
// then the exact tempo and the beat position that line up best with the onsets over the WHOLE song (a fine search, so
// a song doesn't drift off the beat after a minute). Good enough to land animation on the beat; it isn't a DJ.

const HOP = 256;

export function detectBeats(pcm, rate = 11025) {
  const n = Math.floor(pcm.length / HOP);
  const duration = pcm.length / rate;
  if (n < 64) return { bpm: 100, offset: 0, beats: [], duration: Math.round(duration * 1000) / 1000 };
  const loud = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let j = i * HOP; j < (i + 1) * HOP; j++) s += pcm[j] * pcm[j];
    loud[i] = Math.log(1e-6 + Math.sqrt(s / HOP));
  }
  const onset = new Float32Array(n);
  for (let i = 1; i < n; i++) onset[i] = Math.max(0, loud[i] - loud[i - 1]);
  let mean = 0;
  for (let i = 0; i < n; i++) mean += onset[i];
  mean /= n;
  for (let i = 0; i < n; i++) onset[i] = Math.max(0, onset[i] - mean);

  const fps = rate / HOP;
  // Tempo, roughly: autocorrelation over the lags of 70–180 BPM, weighted toward ~110.
  let best = { lag: Math.round((60 / 110) * fps), score: -1 };
  for (let lag = Math.round((60 / 180) * fps); lag <= Math.round((60 / 70) * fps); lag++) {
    let s = 0;
    for (let i = lag; i < n; i++) s += onset[i] * onset[i - lag];
    const bpm = (60 * fps) / lag;
    s *= Math.exp(-0.5 * Math.pow(Math.log2(bpm / 110) / 0.6, 2));
    if (s > best.score) best = { lag, score: s };
  }
  // Exactly: try periods around it (in hops, fractional) and every start position; the grid collecting the most onset wins.
  const at = (x) => { // onset energy near position x (hops), spread over its neighbours
    const i = Math.round(x);
    return i < 0 || i >= n ? 0 : onset[i] + 0.5 * ((onset[i - 1] ?? 0) + (onset[i + 1] ?? 0));
  };
  let top = { period: best.lag, off: 0, score: -1 };
  for (let period = best.lag - 1.2; period <= best.lag + 1.2; period += 0.02) {
    for (let off = 0; off < period; off += 0.5) {
      let s = 0;
      for (let x = off; x < n; x += period) s += at(x);
      if (s > top.score) top = { period, off, score: s };
    }
  }
  const step = top.period / fps;
  const beats = [];
  for (let t = top.off / fps; t < duration; t += step) beats.push(Math.round(t * 1000) / 1000);
  return { bpm: Math.round((60 / step) * 100) / 100, offset: beats[0] ?? 0, beats, duration: Math.round(duration * 1000) / 1000 };
}

/** The sound of an audio file as mono numbers at 11,025 Hz, in the browser (Web Audio). */
export async function decodeMono(arrayBuffer) {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  const first = await new Ctx().decodeAudioData(arrayBuffer.slice(0));
  const rate = 11025;
  const off = new OfflineAudioContext(1, Math.max(1, Math.ceil(first.duration * rate)), rate);
  const src = off.createBufferSource();
  src.buffer = first;
  src.connect(off.destination);
  src.start();
  const done = await off.startRendering();
  return { pcm: done.getChannelData(0), rate };
}
