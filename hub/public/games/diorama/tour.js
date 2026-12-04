// "How to play" tour for the diorama: a big friendly hand shows the real gestures, each step is read aloud.
// Pure UI: the page gives it state getters and a voice; it never changes the scene itself.

export const TOUR_STEPS = [
  {
    id: "pick",
    lines: [
      "Pick a friend and put them in the scene! Tap one below.",
      "Tap any friend on the shelf to choose them.",
      "Hello! Let's play. Tap a friend down here.",
    ],
  },
  {
    id: "place",
    lines: [
      "Now tap a spot on the floor to put them down!",
      "Great! Tap an empty square on the board.",
      "Almost there! Tap the board to set your friend down.",
    ],
  },
  {
    id: "hop",
    lines: [
      "Tap your friend to make them hop! You can also turn them or move them.",
      "Tap your friend. Watch what they do!",
      "Give your friend a tap and see!",
    ],
  },
  {
    id: "bells",
    lines: [
      "Win Parish Bells in the games, then open the Prize Box for new friends and new worlds!",
    ],
    manual: true,
  },
];

export const TOUR_DONE_LINES = [
  "You did it! Now build your very own world.",
  "Wonderful! Fill your scene with friends.",
  "Hooray! You know how to play. Have fun!",
];

export const TOUR_IDLE_MS = 8000;

export function createTour({ say, getState, targets, onDone, onStep, root = document, idleMs = TOUR_IDLE_MS }) {
  let step = -1, active = false, timer = 0, idleAt = 0, lineIdx = 0, base = null, hideTimer = 0;
  const hand = root.createElement("div");
  hand.className = "tour-hand";
  hand.hidden = true;
  hand.innerHTML = `<span class="tour-ripple"></span><span class="tour-finger" aria-hidden="true">👆</span>`;
  const bubble = root.createElement("div");
  bubble.className = "tour-bubble";
  bubble.hidden = true;
  bubble.setAttribute("role", "status");
  bubble.setAttribute("aria-live", "polite");
  bubble.innerHTML = `<p class="tour-text"></p><div class="tour-btns">
    <button type="button" class="tour-next" hidden>Got it! ▶</button>
    <button type="button" class="tour-skip">Skip</button></div>`;
  root.body.appendChild(hand);
  (root.querySelector(".dio-stage") ?? root.body).appendChild(bubble);
  const text = bubble.querySelector(".tour-text");
  const nextBtn = bubble.querySelector(".tour-next");
  const skipBtn = bubble.querySelector(".tour-skip");

  const pick = (list, i) => list[i % list.length];

  function point() {
    const s = TOUR_STEPS[step];
    if (!s) return;
    const t = targets(s.id, base);
    if (!t) { hand.hidden = true; return; }
    hand.hidden = false;
    hand.style.left = `${t.x}px`;
    hand.style.top = `${t.y}px`;
  }

  function show() {
    const s = TOUR_STEPS[step];
    const line = pick(s.lines, lineIdx);
    text.textContent = line;
    nextBtn.hidden = !s.manual;
    bubble.hidden = false;
    hand.classList.remove("tap");
    void hand.offsetWidth; // restart the tap animation
    hand.classList.add("tap");
    point();
    idleAt = Date.now();
    say(line);
  }

  function go(n) {
    step = n;
    lineIdx = 0;
    if (step < TOUR_STEPS.length) onStep?.(TOUR_STEPS[step].id);
    base = getState();
    if (step >= TOUR_STEPS.length) return finish();
    show();
  }

  function finish() {
    active = false;
    clearInterval(timer);
    hand.hidden = true;
    const line = pick(TOUR_DONE_LINES, Math.floor(Math.random() * TOUR_DONE_LINES.length));
    text.textContent = line;
    nextBtn.hidden = true;
    skipBtn.hidden = true;
    say(line);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { if (!active) bubble.hidden = true; }, 3200);
    onDone?.();
  }

  function tick() {
    if (!active) return;
    const st = getState();
    const id = TOUR_STEPS[step]?.id;
    if (id === "pick") {
      if (st.placingId) return go(1);
    } else if (id === "place") {
      if (st.count > base.count) return go(2);
      if (!st.placingId) return go(0); // changed their mind: back to picking
    } else if (id === "hop") {
      if (st.hops > base.hops || st.count === 0) return go(3);
    }
    point();
    if (!TOUR_STEPS[step].manual && Date.now() - idleAt > idleMs) {
      lineIdx += 1;
      show();
    }
  }

  function start() {
    if (active) return;
    active = true;
    clearTimeout(hideTimer);
    skipBtn.hidden = false;
    go(0);
    timer = setInterval(tick, 250);
  }

  function stop() {
    if (!active) return;
    active = false;
    clearInterval(timer);
    hand.hidden = true;
    bubble.hidden = true;
    onDone?.();
  }

  nextBtn.onclick = () => go(step + 1);
  skipBtn.onclick = stop;
  addEventListener("resize", point);

  return { start, stop, isActive: () => active };
}
