// The Lesson Studio's side of 3D lessons (three/README.md): the 3D player page (Preview tab, and the page that makes
// the video), the lesson's files for it, the video export (the page draws each frame, ffmpeg here makes lesson.mp4),
// and his pictures. server.mjs calls makeThree() with its own helpers.
import fs from 'node:fs';
import path from 'node:path';
import {spawn, execFile} from 'node:child_process';
import {once} from 'node:events';
import {promisify} from 'node:util';
import {ROOT, ffprobeDuration, loadLesson} from '../scripts/lib.mjs';
import {threeLines} from '../scripts/three-lines.mjs';
import {kitNames, playerLesson, readChecked, readTts, voiceSummary} from '../scripts/three.mjs';
import {cachedWords, trimVoice} from '../scripts/voice.mjs';

const run = promisify(execFile);
const THREE_DIR = path.join(ROOT, 'three');
const mtime = (f) => (fs.existsSync(f) ? Math.round(fs.statSync(f).mtimeMs) : 0);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);

export function makeThree({lessonPath, audioFile, sendFile, json, readBody, httpError, distDir, heard}) {
  const fileUrl = (id, rel, file) => `/three-file?id=${encodeURIComponent(id)}&f=${encodeURIComponent(rel)}&v=${mtime(file)}`;
  const trimmed = (id, name) => path.join(ROOT, 'video', 'public', id, `${name}.wav`);

  /** The lesson as the 3D player plays it, with what each line's voice is and notes for him. */
  function build(id, {preview}) {
    const dir = lessonPath(id);
    const info = loadLesson(dir);
    if (!info.three) throw httpError(400, 'Not a 3D lesson');
    const deps = {
      // His recording: the trimmed copy Whisper listened to (its word times fit that one), else the recording itself.
      recording(name) {
        const src = audioFile(dir, name);
        if (!src) return null;
        const words = cachedWords(src);
        if (words) {
          const t = trimVoice(src, trimmed(id, name));
          return {url: fileUrl(id, `trim/${name}.wav`, t), words, seconds: 0};
        }
        return {url: fileUrl(id, `audio/${path.basename(src)}`, src), words: null, seconds: ffprobeDuration(src)};
      },
      ttsUrl(name) { const f = path.join(dir, 'tts', `${name}.m4a`); return fs.existsSync(f) ? fileUrl(id, `tts/${name}.m4a`, f) : null; },
      fileUrl(rel) {
        if (!/^images\/[\w.-]+$/.test(rel)) return null;
        const f = path.join(dir, rel);
        return fs.existsSync(f) ? fileUrl(id, rel, f) : null;
      },
    };
    const out = playerLesson(info.lesson, readTts(dir), deps, {preview, checked: readChecked(dir)});
    return {...out, info, dir};
  }

  /** The Script tab's sections and the Preview tab's facts for a 3D lesson (server.mjs detail()). */
  function detail(id, extra) {
    const {lesson: L, voices, notes, info, dir} = build(id, {preview: true});
    const lines = threeLines(info.lesson);
    const sections = info.segments.map((s) => {
      const file = audioFile(dir, s.name);
      const audio = file ? {seconds: ffprobeDuration(file), at: mtime(file), ext: path.extname(file)} : null;
      return {key: s.name, kind: s.kind, index: s.index, heading: s.heading, text: s.text, words: s.text.split(/\s+/).filter(Boolean).length,
        audio, heard: heard(id, s, file), isQuote: s.isQuote, quote: s.isQuote ? s.text : '', cite: s.cite, recap: s.recap,
        choices: s.choices, answer: s.answer, voice: voices.find((v) => v.name === s.name)?.voice ?? 'none', three: true};
    });
    const ttsFiles = fs.existsSync(path.join(dir, 'tts')) ? fs.readdirSync(path.join(dir, 'tts')).map((f) => path.join(dir, 'tts', f)) : [];
    const imageFiles = Object.values(info.lesson.images ?? {}).map((im) => im?.file && path.join(dir, im.file)).filter(Boolean);
    const mp4 = path.join(distDir(id), 'lesson.mp4');
    const inputs = [path.join(dir, 'lesson.yml'), path.join(dir, '..', 'course.yml'), ...sections.map((s) => audioFile(dir, s.key)).filter(Boolean), ...ttsFiles, ...imageFiles];
    const video = fs.existsSync(mp4)
      ? {size: fs.statSync(mp4).size, at: mtime(mp4), stale: Math.max(...inputs.map(mtime)) > mtime(mp4), poster: fs.existsSync(path.join(distDir(id), 'poster.jpg'))}
      : null;
    const cast = Object.entries(info.lesson.stage?.cast ?? {}).map(([name, c]) => ({name, body: c?.body ?? '', standin: !!c?.standin}));
    const images = Object.entries(info.lesson.images ?? {}).map(([name, im]) => ({name, file: im?.file ?? '', credit: im?.credit ?? '', have: !!(im?.file && fs.existsSync(path.join(dir, im.file))), at: im?.file ? mtime(path.join(dir, im.file)) : 0}));
    return {
      id, course: info.course.title, number: info.lesson.number, title: info.lesson.title, status: info.lesson.status,
      three: {notes, voice: voiceSummary(voices, lines), cast, images, duration: null, kicker: L.kicker ?? ''},
      sections, video, kids: null, voxels: null, ...extra,
    };
  }

  /** The 3D player page: the studio's Preview tab, and (with export=1) the page that makes the video. */
  function page(id, {exporting, poster = false, as = null}) {
    const {lesson} = build(id, {preview: !exporting && !poster});
    if (poster) lesson.badge = '';
    // a course's thumbnail (his wish, Dec 22, 2026: "we also need course thumbnails"): one of its lessons at a
    // chosen second, with the course's name large in place of the lesson's (/three?poster=1&title=…&kicker=…&at=…&side=…)
    if (poster && as) {
      if (as.title) lesson.title = as.title;
      if (as.kicker != null) lesson.kicker = as.kicker;
      if (as.at != null) lesson.poster = {...lesson.poster, at: as.at, ...(as.side ? {side: as.side} : {})};
    }
    const json = JSON.stringify(lesson).replace(/</g, '\\u003c');
    const kits = kitNames(lesson).filter((k) => fs.existsSync(path.join(THREE_DIR, 'kits', `${k}.js`)))
      .map((k) => `<script src="/three/kits/${k}.js?v=${mtime(path.join(THREE_DIR, 'kits', `${k}.js`))}"></script>`).join('\n');
    const v = (f) => mtime(path.join(THREE_DIR, f));
    return fs.readFileSync(path.join(THREE_DIR, poster && lesson.thumb ? 'thumb.html' : 'page.html'), 'utf8')
      .replace('{{TITLE}}', esc(lesson.title ?? ''))
      .replace('{{MODE}}', poster ? 'app poster' : exporting ? 'export' : 'preview')
      .replace('{{LESSON_JSON}}', () => json)
      .replace('{{KITS}}', () => kits)
      .replace('{{V_CORE}}', v('core.js')).replace('{{V_BOBA}}', v('boba-synth.js')).replace('{{V_VCSL}}', v('vcsl-pack.js')).replace('{{V_PLAYER}}', v('player.js')).replace('{{V_EXPORT}}', v('export.js')).replace('{{V_MUSIC}}', v('music.js'));
  }

  /** A file a /three-file address points at (or null). */
  function fileOf(id, rel) {
    const dir = lessonPath(id);
    if (/^(audio|tts|images)\/[\w.-]+$/.test(rel)) return path.join(dir, rel);
    if (/^trim\/[a-z0-9-]+\.wav$/.test(rel)) return trimmed(id, path.basename(rel, '.wav'));
    return null;
  }

  /**
   * The click-along page as one file to keep or put on a website: the child plays along, with no studio buttons and no
   * stand-in labels. Its scripts, voice and pictures are inside it; three.js and the fonts still come from the internet.
   */
  /** The lesson as the click-along plays it outside the studio: its voice and pictures inside it (data: addresses). */
  async function inlined(id) {
    const {lesson} = build(id, {preview: false});
    const MIME = {'.m4a': 'audio/mp4', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'};
    const tmp = path.join(distDir(id), `.click-along-${process.pid}.m4a`);
    fs.mkdirSync(path.dirname(tmp), {recursive: true});
    const inline = async (url) => {
      const file = url && fileOf(id, new URL(url, 'http://x').searchParams.get('f') ?? '');
      if (!file || !fs.existsSync(file)) return null;
      let f = file;
      // his recordings are WAVs: a small m4a instead
      if (!MIME[path.extname(f).toLowerCase()]) { await run('ffmpeg', ['-y', '-v', 'error', '-i', file, '-c:a', 'aac', '-b:a', '96k', tmp]); f = tmp; }
      return `data:${MIME[path.extname(f).toLowerCase()]};base64,${fs.readFileSync(f).toString('base64')}`;
    };
    try {
      for (const s of lesson.sections) {
        for (const t of [s, s.ask?.recap].filter(Boolean)) if (t.audio) { const d = await inline(t.audio); if (d) t.audio = d; else delete t.audio; }
      }
      for (const im of Object.values(lesson.images ?? {})) if (im?.file) { const d = await inline(im.file); if (d) im.file = d; else delete im.file; }
    } finally { fs.rmSync(tmp, {force: true}); }
    return lesson;
  }

  /**
   * The click-along for Watch & Sing (one JSON file, its voice and pictures inside): what "Approve and send" uploads for
   * a 3D lesson instead of a video. Watch & Sing has the engine (apps/watch/public/js/lesson3d/, from tools/lesson3d-sync.mjs).
   * Written to dist/…/click-along.json.
   */
  async function bundle(id) {
    const lesson = await inlined(id);
    const kits = kitNames(lesson).filter((k) => fs.existsSync(path.join(THREE_DIR, 'kits', `${k}.js`)));
    const file = path.join(distDir(id), 'click-along.json');
    fs.mkdirSync(path.dirname(file), {recursive: true});
    fs.writeFileSync(file, JSON.stringify({v: 1, lesson, kits}));
    return file;
  }

  async function standalone(id) {
    const lesson = await inlined(id);
    const js = (f) => `<script>\n${fs.readFileSync(path.join(THREE_DIR, f), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`;
    const kits = kitNames(lesson).filter((k) => fs.existsSync(path.join(THREE_DIR, 'kits', `${k}.js`))).map((k) => js(`kits/${k}.js`)).join('\n');
    const html = fs.readFileSync(path.join(THREE_DIR, 'page.html'), 'utf8')
      .replace('{{TITLE}}', esc(lesson.title ?? ''))
      .replace('{{MODE}}', 'app')
      .replace('{{LESSON_JSON}}', () => JSON.stringify(lesson).replace(/</g, '\\u003c'))
      .replace(/<script src="\/three\/core\.js[^"]*"><\/script>/, () => js('core.js'))
      .replace(/<script src="\/three\/boba-synth\.js[^"]*"><\/script>/, () => js('boba-synth.js'))
      .replace(/<script src="\/three\/vcsl-pack\.js[^"]*"><\/script>/, () => js('vcsl-pack.js'))
      .replace(/<script src="\/three\/music\.js[^"]*"><\/script>/, () => js('music.js'))
      .replace('{{KITS}}', () => kits)
      .replace(/<script src="\/three\/player\.js[^"]*"><\/script>/, () => js('player.js'))
      .replace(/<script src="\/three\/export\.js[^"]*"><\/script>\n?/, '');
    const name = String(lesson.slug || path.basename(lessonPath(id))).replace(/[^a-z0-9-]/gi, '') || 'lesson';
    return {html, name: `${name}.html`};
  }

  // ---------- the video: frames from the page, the sound as a WAV, made into lesson.mp4 by ffmpeg ----------
  let exp = null; // {id, ff, out, wav, frames, total, log, closed}
  const stop = () => { if (exp && exp.ff.exitCode === null) exp.ff.kill('SIGKILL'); exp = null; };

  async function exportStart(id, body, frames, fps) {
    lessonPath(id);
    if (!(frames > 0 && frames < 30 * 60 * 30) || ![24, 25, 30].includes(fps)) throw httpError(400, 'Bad video size');
    if (exp && exp.id !== id && exp.ff.exitCode === null) throw httpError(409, 'Another lesson\'s video is being made; wait for it to finish.');
    stop();
    const dist = distDir(id);
    fs.mkdirSync(dist, {recursive: true});
    const wav = path.join(dist, '.three-voice.wav');
    const out = path.join(dist, '.three-new.mp4');
    fs.writeFileSync(wav, body);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-i', wav,
      '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(fps),
      '-c:a', 'aac', '-b:a', '128k', '-ar', '48000', '-shortest', '-movflags', '+faststart', out]);
    exp = {id, ff, out, wav, frames: 0, total: frames, log: ''};
    ff.stderr.on('data', (d) => { exp && (exp.log = (exp.log + d).slice(-4000)); });
    ff.stdin.on('error', () => {});
    exp.closed = once(ff, 'close').then(([code]) => code);
    return {ok: true};
  }

  async function exportFrames(id, body) {
    if (!exp || exp.id !== id) throw httpError(409, 'The video was stopped. Start it again.');
    if (exp.ff.exitCode !== null) throw httpError(500, `ffmpeg stopped: ${exp.log.trim().split('\n').pop()}`);
    for (let at = 0; at + 4 <= body.length;) {
      const n = body.readUInt32BE(at);
      const jpg = body.subarray(at + 4, at + 4 + n);
      if (jpg.length !== n || jpg[0] !== 0xff || jpg[1] !== 0xd8) throw httpError(400, 'Bad frame');
      if (!exp.ff.stdin.write(jpg)) await once(exp.ff.stdin, 'drain');
      exp.frames++;
      at += 4 + n;
    }
    return {frames: exp.frames};
  }

  async function exportFinish(id) {
    if (!exp || exp.id !== id) throw httpError(409, 'The video was stopped. Start it again.');
    const e = exp;
    e.ff.stdin.end();
    const code = await e.closed;
    exp = null;
    fs.rmSync(e.wav, {force: true});
    if (code !== 0 || !fs.existsSync(e.out)) throw httpError(500, `The video couldn't be made: ${e.log.trim().split('\n').slice(-3).join(' ') || 'ffmpeg stopped'}`);
    const dist = distDir(id);
    const mp4 = path.join(dist, 'lesson.mp4');
    fs.renameSync(e.out, mp4);
    // The thumbnail: the title card, a moment in.
    await run('ffmpeg', ['-y', '-v', 'error', '-ss', '1.5', '-i', mp4, '-frames:v', '1', '-q:v', '3', path.join(dist, 'poster.jpg')]);
    return {ok: true, frames: e.frames, size: fs.statSync(mp4).size};
  }

  /** His picture for one of the lesson's pictures (images: in lesson.yml), saved as the file it names (a JPEG). */
  async function savePicture(id, name, body) {
    const dir = lessonPath(id);
    const im = loadLesson(dir).lesson.images?.[name];
    if (!im?.file || !/^images\/[\w.-]+\.jpe?g$/.test(im.file)) throw httpError(400, `No picture "${name}" in this lesson`);
    if (!body.length) throw httpError(400, 'Empty picture');
    const tmp = path.join(dir, 'images', `.upload-${process.pid}`);
    fs.mkdirSync(path.dirname(tmp), {recursive: true});
    fs.writeFileSync(tmp, body);
    try {
      // At most 1600 wide; any picture ffmpeg can read (JPEG, PNG, WebP…) becomes the JPEG the lesson names.
      await run('ffmpeg', ['-y', '-v', 'error', '-i', tmp, '-vf', "scale='min(1600,iw)':-2", '-frames:v', '1', '-q:v', '3', path.join(dir, im.file)]);
    } catch { throw httpError(400, 'That file isn\'t a picture the studio can read (try a JPEG or PNG).'); }
    finally { fs.rmSync(tmp, {force: true}); }
    return {ok: true};
  }

  /** GET routes for 3D lessons; true when handled. */
  async function get(req, res, url) {
    const p = url.pathname;
    const id = url.searchParams.get('id') ?? '';
    if (p === '/three' && url.searchParams.get('download') === '1') {
      const {html, name} = await standalone(id);
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Disposition': `attachment; filename="${name}"`});
      res.end(html);
      return true;
    }
    if (p === '/three') {
      const q = url.searchParams, num = (v) => (v != null && Number.isFinite(+v) ? +v : null);
      const as = q.has('title') || q.has('at') ? {title: q.get('title'), kicker: q.get('kicker'), at: num(q.get('at')), side: q.get('side') === 'right' ? 'right' : q.get('side') === 'left' ? 'left' : null} : null;
      const html = page(id, {exporting: q.get('export') === '1', poster: q.get('poster') === '1', as});
      res.writeHead(200, {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'});
      res.end(html);
      return true;
    }
    const m = /^\/three\/(core\.js|player\.js|export\.js|music\.js|boba-synth\.js|vcsl-pack\.js|kits\/[a-z0-9-]+\.js)$/.exec(p);
    if (m) { sendFile(req, res, path.join(THREE_DIR, m[1])); return true; }
    if (p === '/three-file') {
      const file = fileOf(id, url.searchParams.get('f') ?? '');
      if (!file) throw httpError(400, 'Bad file');
      sendFile(req, res, file);
      return true;
    }
    return false;
  }

  /** POST routes for 3D lessons; true when handled. */
  async function post(req, res, url) {
    const p = url.pathname;
    const id = url.searchParams.get('id') ?? '';
    if (p === '/api/three/export/start') { json(res, 200, await exportStart(id, await readBody(req, 400e6), Number(url.searchParams.get('frames')), Number(url.searchParams.get('fps')))); return true; }
    if (p === '/api/three/export/frames') { json(res, 200, await exportFrames(id, await readBody(req, 200e6))); return true; }
    if (p === '/api/three/export/finish') { json(res, 200, await exportFinish(id)); return true; }
    if (p === '/api/three/export/cancel') { if (exp?.id === id) { fs.rmSync(exp.wav, {force: true}); stop(); } json(res, 200, {ok: true}); return true; }
    if (p === '/api/three/picture') { json(res, 200, await savePicture(id, url.searchParams.get('name') ?? '', await readBody(req, 40e6))); return true; }
    return false;
  }

  return {detail, get, post, bundle};
}
