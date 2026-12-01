// The small pieces every non-mat question shares: saying things, waiting, a number pad, and answer buttons.
// (The mat itself, Game, has its own.) A runner has run() → { mistakes, hints } (or null if left early), destroy(),
// lastSaid, and setBlocks(), like Game, so the stage player treats them all the same.

import * as B from "./board.js";
import { speak, stop } from "./kit/tts.js";
import { sfx } from "./kit/sound.js";
import { tryAgain } from "./kit/vary.js";
import { spoken } from "./spoken.js";

export class Abort extends Error {}

export class Runner {
  constructor(els) {
    this.els = els;
    this.dead = false;
    this.pending = null;
    this.mistakes = 0;
    this.hints = 0;
    this.lastSaid = "";
  }

  destroy() {
    this.dead = true;
    stop();
    this.pending?.reject(new Abort());
    this.offKeys?.();
    B.clearFx();
  }

  setBlocks() {}

  wait(ms) { return B.sleep(ms).then(() => { if (this.dead) throw new Abort(); }); }

  input(setup) {
    return new Promise((resolve, reject) => {
      this.pending = { reject };
      setup((v) => { this.pending = null; resolve(v); });
    }).then((v) => { if (this.dead) throw new Abort(); return v; });
  }

  /** Show a line in the bubble and read it aloud (never holds the kid up). */
  say(html, { wait = 0 } = {}) {
    if (this.dead) throw new Abort();
    this.els.bubble.querySelector(".say").innerHTML = html;
    B.pop(this.els.bubble, 1.03);
    this.lastSaid = spoken(html);
    speak(this.lastSaid);
    return wait ? this.wait(wait) : Promise.resolve();
  }

  dock(html, place = "") {
    this.offKeys?.();
    this.offKeys = null;
    this.els.dock.innerHTML = html;
    this.els.dock.dataset.place = place;
  }

  /** Big answer buttons; resolves with the tapped option's value. */
  choose(options, { place = "" } = {}) {
    this.dock(`<div class="choices">${options.map((o, k) => `<button class="btn big choice" data-k="${k}">${o.label}</button>`).join("")}</div>`, place);
    return this.input((done) => {
      this.els.dock.querySelectorAll("[data-k]").forEach((b) => {
        b.onclick = () => { sfx.select(); this.dock(""); done(options[+b.dataset.k].value); };
      });
    });
  }

  /**
   * The number pad. `show(typed, state)` draws what has been typed (state: "", "ok", "bad").
   * A wrong answer is gentle: a hint, then a second try, then the answer is written in for the kid.
   */
  askNumber({ len, correct, hint, show, shakeEl, place = "" }) {
    let typed = "", tries = 0, timer = 0;
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0];
    this.dock(`<div class="pad">${keys.map((n) => `<button class="key" data-n="${n}">${n}</button>`).join("")}
      <button class="key back" data-back aria-label="Delete">⌫</button><button class="key ok" data-ok aria-label="Check">✓</button></div>`, place);
    show("", "");
    return this.input((done) => {
      const finish = (v) => { clearTimeout(timer); this.dock(""); done(v); };
      const check = async () => {
        clearTimeout(timer);
        if (!typed) return;
        if (Number(typed) === correct) { sfx.right(); show(typed, "ok"); finish(correct); return; }
        tries++;
        this.mistakes++;
        sfx.oops();
        B.shake(shakeEl);
        typed = "";
        show("", "");
        if (tries >= 2) {
          this.say(`It's ${correct}. Let's write it in!`);
          await this.wait(1600).catch(() => {});
          show(String(correct), "ok");
          finish(correct);
        } else this.say(hint ?? tryAgain());
      };
      const press = (n) => {
        clearTimeout(timer);
        sfx.key(n);
        if (typed.length >= len) typed = "";
        typed += n;
        show(typed, "");
        if (typed.length >= len) timer = setTimeout(check, 350);
      };
      this.els.dock.querySelectorAll("[data-n]").forEach((b) => { b.onclick = () => press(b.dataset.n); });
      this.els.dock.querySelector("[data-back]").onclick = () => { sfx.back(); typed = typed.slice(0, -1); show(typed, ""); };
      this.els.dock.querySelector("[data-ok]").onclick = () => { sfx.submit(); check(); };
      const onKey = (e) => {
        if (/^\d$/.test(e.key)) press(e.key);
        else if (e.key === "Backspace") { typed = typed.slice(0, -1); show(typed, ""); }
        else if (e.key === "Enter") check();
      };
      document.addEventListener("keydown", onKey);
      this.offKeys = () => document.removeEventListener("keydown", onKey);
    });
  }
}
