// "Did you know?" at the top of For grown-ups on the home page: one card, a different feature each visit, so parents
// find what's deeper in the menus without the page getting longer. Visits are counted per device in localStorage
// "angelio:dyk". Add a feature by adding a line to FACTS (keep each one sentence; `href` or `skill: true` for the button).
//
//   const f = nextFact(localStorage) → { id, em, text, go, href? , skill? }

export const DYK_KEY = "angelio:dyk";

export const FACTS = [
  { id: "builder", em: "📅", text: "You can pick exactly which lessons your child practices in Today's Lesson, for a day or a whole week.", go: "Lesson builder", href: "/today/build/" },
  { id: "math-grade", em: "🔢", text: "Math can be on a different grade than reading: on Today's Lesson, tap the grade, then pick one for Math.", go: "Today's Lesson", href: "/today/" },
  { id: "catechism", em: "✝️", text: "Today's Lesson has one Catechism lesson a day, in order, and the season's own lessons in Advent, Christmas, Lent and Easter.", go: "Today's Lesson", href: "/today/" },
  { id: "three-stars", em: "⭐", text: "Today's Lesson moves a kid up a grade only after every lesson at that grade gets 3 stars twice.", go: "Today's Lesson", href: "/today/" },
  { id: "quiz-video", em: "🎬", text: "During a Watch & Sing quiz, kids can tap 🎬 to watch the video again in a small box.", go: "Watch & Sing", href: "/watch/" },
  { id: "quiz-review", em: "📝", text: "You can see every Watch & Sing quiz with the answers shown, to check them before your child does.", go: "Every quiz", href: "/watch/#/review" },
  { id: "sync", em: "🔄", text: "A kid's progress can move to another device, or stay in sync on two.", go: "Kids & devices", href: "/kids/" },
  { id: "trip", em: "✈️", text: "Going somewhere with no internet? Save the apps, games and videos on this device first.", go: "Get ready for a trip", href: "/trip/" },
  { id: "skill-search", em: "🔍", text: "Looking for one skill, like commas or telling time? Skill Search finds the right game or video.", go: "Skill Search", skill: true },
  { id: "read-together", em: "📖", text: "Read Together is reading practice for you and your child, with short stories at their level.", go: "Read Together", href: "/read-together/" },
];

/** The fact for this visit (a different one each time, in order, round and round), and counts the visit. */
export function nextFact(store, facts = FACTS) {
  let n = 0;
  try { n = Math.max(0, parseInt(store?.getItem(DYK_KEY) ?? "0", 10) || 0); } catch { /* blocked */ }
  try { store?.setItem(DYK_KEY, String(n + 1)); } catch { /* blocked */ }
  return facts[n % facts.length];
}

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ESC[c]);

/** The card's inside. */
export const factHtml = (f) => `<span class="dyk-em" aria-hidden="true">${esc(f.em)}</span>
  <span class="dyk-body"><b>Did you know?</b> ${esc(f.text)}</span>
  ${f.skill ? `<button type="button" class="dyk-go" data-skill-open aria-haspopup="dialog">${esc(f.go)} ▸</button>`
    : `<a class="dyk-go" href="${esc(f.href)}">${esc(f.go)} ▸</a>`}`;
