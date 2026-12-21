// The season card on the home page, beside Today's Lesson. Dec 17 to Christmas Eve: "Christmas is coming!" (the
// lessons to know before the feast); Christmas Day through the Baptism of the Lord: "It's Christmas!"; then
// "It's Lent!", "It's Holy Week!" and "It's Easter!" (to Pentecost). Advent has the Jesse Tree card instead.
// Each opens that season's lessons as a course in Watch & Sing (/watch/#/course/<id>, built there from season.js:
// Shalone, Dec 21, "make sure they actually go to their course areas"). A season with no lessons shows no card.
// ?season=2027-03-01 previews a day.
import { seasonOn, christmasComing, seasonLessons, COMING } from "./season.js";

export const CARDS = {
  christmas: { title: "It's Christmas!", line: "Jesus is born! Watch the Christmas lessons." },
  lent: { title: "It's Lent!", line: "Get ready for Easter. Watch the Lent lessons." },
  holyweek: { title: "It's Holy Week!", line: "Walk with Jesus this week. Watch the lessons." },
  easter: { title: "It's Easter!", line: "Jesus is risen! Watch the Easter lessons." },
};

/** What the card shows on a day: { course, emoji, title, line, needs } or null. `needs` = check the library has lessons. */
export function seasonCard(day) {
  if (christmasComing(day)) return { course: "christmas-coming", emoji: COMING.emoji, title: COMING.label, line: "Get ready! Watch what Christmas is.", needs: false };
  const se = seasonOn(day), c = CARDS[se.id];
  return c ? { course: se.id, emoji: se.emoji, ...c, needs: true } : null;
}

const banner = typeof document === "undefined" ? null : document.getElementById("xmas-btn");
if (banner) {
  const preview = new URLSearchParams(location.search).get("season");
  const card = seasonCard(preview || new Date());
  const show = () => {
    document.getElementById("xmas-em").textContent = card.emoji;
    document.getElementById("xmas-title").textContent = card.title;
    document.getElementById("xmas-line").textContent = card.line;
    banner.dataset.season = card.course;
    banner.href = `/watch/${preview ? `?date=${encodeURIComponent(preview)}` : ""}#/course/${card.course}`;
    banner.hidden = false;
  };
  if (card && !card.needs) show();
  else if (card) fetch("/watch/data/library.json").then((r) => r.json())
    .then((lib) => { if (seasonLessons(lib.lessons, card.course).length) show(); })
    .catch(() => { /* offline or no library: no card, rather than one that opens nothing */ });
}
