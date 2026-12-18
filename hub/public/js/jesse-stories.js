// The Jesse Tree page's story player (angelio.org/jesse-tree/): pick any of the 28 days and watch its verse scene
// (jesse-play.js storyScene) while the story, and how it points to Jesus, is read aloud. Like a short video, but drawn
// live: his own uploads (people and ornaments, jesse-* slugs) stand in the scene when he has made them.
import { ORNAMENTS } from "./jesse-tree.js";
import { storyScene } from "./jesse-play.js";
import { loadHis } from "./jesse-view.js";
import { narration } from "./jesse-voice.js";

const T = () => globalThis.THREE;
const words = (t) => String(t).split(/\s+/).length;

/**
 * A player in `box` (an element with a fixed height). play(id) shows that day's scene and reads it; stop() ends it;
 * pause() / resume() hold the picture and the voice where they are.
 * voice: jesseVoice(). onEnd(id): called when a story finishes by itself.
 */
export async function storyPlayer(box, voice, { onEnd = () => {} } = {}) {
  const THREE = T();
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  box.prepend(renderer.domElement);
  const his = await loadHis();
  let view = null, t0 = 0, dur = 10, raf = 0, spoken = false, cur = null, run = 0, heldAt = 0;

  const size = () => {
    const w = box.clientWidth, h = box.clientHeight;
    renderer.setSize(w, h, false);
    if (view) { view.camera.aspect = w / h; view.camera.fov = w / h < 0.9 ? 54 : 40; view.camera.updateProjectionMatrix(); }
  };
  addEventListener("resize", size);

  const frame = (now) => {
    if (!view) return;
    const s = (now - t0) / 1000;
    view.update(Math.min(1, s / dur), s);
    renderer.render(view.scene, view.camera);
    if (spoken && s >= Math.min(dur, 6)) { const id = cur; end(); onEnd(id); return; }
    raf = requestAnimationFrame(frame);
  };
  function end() {
    cancelAnimationFrame(raf);
    view?.dispose(); view = null; cur = null; heldAt = 0;
  }
  return {
    /** Play one day's story (call it from a tap, so the phone lets it speak). */
    play(id) {
      const o = ORNAMENTS.find((x) => x.id === id);
      if (!o) return false;
      end(); voice.stop();
      view = storyScene(id, his);
      if (!view) return false;
      cur = id; spoken = false; t0 = performance.now();
      const text = narration(o, { story: true });
      dur = Math.min(22, 4 + words(text) * 0.38);
      size();
      const mine = ++run;
      voice.say(text).then(() => { if (mine === run) spoken = true; });
      raf = requestAnimationFrame(frame);
      return true;
    },
    stop() { run++; voice.stop(); end(); },
    pause() {
      if (!cur || heldAt) return;
      heldAt = performance.now(); cancelAnimationFrame(raf); voice.pause();
    },
    resume() {
      if (!cur || !heldAt) return;
      t0 += performance.now() - heldAt; heldAt = 0;
      voice.resume(); raf = requestAnimationFrame(frame);
    },
    get paused() { return !!heldAt; },
    get playing() { return cur; },
  };
}

/**
 * Still pictures of the scenes, for the list of stories (like Watch & Sing's lesson pictures, but drawn here so his own
 * people show up as soon as he uploads them): thumb(id) → a JPEG data URL of the scene near its end, or null.
 * One small renderer draws them all, one at a time.
 */
export async function sceneThumbs(w = 320, h = 180) {
  const THREE = T();
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1); renderer.setSize(w, h, false);
  const his = await loadHis();
  return (id) => {
    const view = storyScene(id, his);
    if (!view) return null;
    view.camera.aspect = w / h; view.camera.fov = 40; view.camera.updateProjectionMatrix();
    view.update(0.95, 3);
    renderer.render(view.scene, view.camera);
    const url = renderer.domElement.toDataURL("image/jpeg", 0.8);
    view.dispose();
    return url;
  };
}
