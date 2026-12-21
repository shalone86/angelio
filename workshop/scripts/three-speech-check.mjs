// The speech check for a 3D lesson's computer voice (his rule: run it on every new line, docs/lesson-fixes.md):
// Whisper listens to each tts/<line>.m4a and what it hears is compared with the script, word by word.
//   node scripts/three-speech-check.mjs grown-ups-3d/01-confession
// Prints only the lines where a word differs: "said" is the script, "heard" is Whisper. Whisper mishears too (names,
// "ch", and it can skip a small word), so a difference is a line to listen to, not proof the voice is wrong: listen
// to that stretch again by itself (cut it with ffmpeg, then whisper-cli -ml 1 -sow prints it word by word). A word the
// voice really gets wrong is fixed with `voice: { respell: { Word: Wurd } }` in the lesson (three/voice.py).
// Needs whisper-cli and its model on this Mac: the ones the studio uses to listen to his recordings (voice.mjs).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {lessonDir, loadSite} from './lib.mjs';

const NUM = {0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten'};
/** Words as they sound: no capitals or marks, small numbers as words, Saviour and Savior the same (Whisper spells the American way). */
export const sounds = (t) => String(t ?? '').toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)
  .map((w) => NUM[w] ?? (w.length > 5 ? w.replace(/our$/, 'or') : w));

/** Where two lists of words differ: [{said: [...], heard: [...]}], each a run between words both have. */
export function differences(said, heard) {
  const n = said.length, m = heard.length, L = Array.from({length: n + 1}, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = said[i] === heard[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out = []; let i = 0, j = 0, cur = null;
  const open = () => (cur ??= (out.push({said: [], heard: []}), out[out.length - 1]));
  while (i < n || j < m) {
    if (i < n && j < m && said[i] === heard[j]) { cur = null; i++; j++; }
    else if (j < m && (i === n || L[i][j + 1] >= L[i + 1][j])) open().heard.push(heard[j++]);
    else open().said.push(said[i++]);
  }
  return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const dir = lessonDir(process.argv[2]), tts = path.join(dir, 'tts');
  const book = JSON.parse(fs.readFileSync(path.join(tts, 'voice.json'), 'utf8'));
  const model = process.env.WHISPER_MODEL || loadSite().whisperModel || path.join(os.homedir(), 'Library/Application Support/LyricsTranscriber/models/ggml-small.bin');
  if (!fs.existsSync(model)) throw new Error(`No Whisper model at ${model} (set WHISPER_MODEL).`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'speech-check-'));
  let off = 0, all = 0;
  try {
    for (const [name, line] of Object.entries(book.lines)) {
      const m4a = path.join(tts, `${name}.m4a`);
      if (!fs.existsSync(m4a)) continue;
      const wav = path.join(tmp, 'line.wav'), of = path.join(tmp, 'line');
      execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', m4a, '-ac', '1', '-ar', '16000', wav]);
      execFileSync('whisper-cli', ['-m', model, '-f', wav, '-l', 'en', '-np', '-otxt', '-of', of], {stdio: ['ignore', 'ignore', 'ignore']});
      const heard = fs.readFileSync(`${of}.txt`, 'utf8'), diff = differences(sounds(line.text), sounds(heard));
      all++;
      if (!diff.length) continue;
      off++;
      console.log(`\n${name}: ${diff.map((d) => `said "${d.said.join(' ')}" heard "${d.heard.join(' ')}"`).join('; ')}`);
      console.log(`  heard: ${heard.replace(/\s+/g, ' ').trim()}`);
    }
  } finally { fs.rmSync(tmp, {recursive: true, force: true}); }
  console.log(`\n${book.speaker}: ${all} lines listened to, ${all - off} word for word, ${off} to listen to.`);
}
