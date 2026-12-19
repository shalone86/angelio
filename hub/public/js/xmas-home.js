// The Christmas banner on the home page, beside Today's Lesson (where the Jesse Tree's is in Advent): shown from
// Christmas Day through the Baptism of the Lord (season.js), so it covers Epiphany and Theophany. It opens Watch & Sing,
// whose "It's Christmas!" shelf has the lessons in story order. ?season=2026-12-26 previews another day.
import { seasonOn } from "./season.js";

const banner = document.getElementById("xmas-btn");
const preview = new URLSearchParams(location.search).get("season");
if (banner && seasonOn(preview || new Date()).id === "christmas") {
  if (preview) banner.href = `/watch/?date=${encodeURIComponent(preview)}`;
  banner.hidden = false;
}
