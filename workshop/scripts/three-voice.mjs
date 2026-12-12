// The free computer voice (Kokoro) for the lines of a 3D lesson he hasn't recorded: tts/<line>.m4a and tts/voice.json,
// made by three/voice.py. The studio runs it from the Video & approval tab ("Make the computer voice"); by hand:
//   node scripts/three-voice.mjs celebrate-3d/02-philips-fast
// Needs python3 with numpy, PyYAML and kokoro-onnx 0.4.9, and the two model files in three/models/ (three/README.md).
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {ROOT, lessonDir, loadLesson} from './lib.mjs';

const dir = lessonDir(process.argv[2]);
if (!loadLesson(dir).three) throw new Error('This lesson isn\'t a 3D lesson; its voice is his recording.');
const models = process.env.KOKORO_MODELS || path.join(ROOT, 'three', 'models');
if (!fs.existsSync(path.join(models, 'kokoro-v1.0.int8.onnx')) || !fs.existsSync(path.join(models, 'voices-v1.0.bin'))) {
  throw new Error(`The computer voice (Kokoro) isn't set up on this Mac yet: its two model files go in ${models} (see three/README.md).`);
}
const r = spawnSync('python3', [path.join(ROOT, 'three', 'voice.py'), dir, models], {stdio: 'inherit'});
if (r.error) throw new Error(`Couldn't start python3: ${r.error.message}`);
if (r.status !== 0) process.exit(r.status ?? 1);
