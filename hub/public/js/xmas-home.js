// The Christmas banner on the home page, beside Today's Lesson. Dec 17 to Christmas Eve: "Christmas is coming!" (the
// lessons to know before the feast); Christmas Day through the Baptism of the Lord (season.js, so past Epiphany and
// Theophany): "It's Christmas!". It opens those lessons as a course in Watch & Sing. ?season=2026-12-26 previews a day.
import { seasonOn, christmasComing, COMING } from "./season.js";

const banner = document.getElementById("xmas-btn");
const preview = new URLSearchParams(location.search).get("season");
const day = preview || new Date(), coming = christmasComing(day);
if (banner && (coming || seasonOn(day).id === "christmas")) {
  if (coming) {
    document.getElementById("xmas-title").textContent = COMING.label;
    document.getElementById("xmas-line").textContent = "Get ready! Watch what Christmas is.";
  }
  // straight to the Christmas lessons as a course (Watch & Sing builds "christmas-coming" and "christmas" from season.js)
  const course = coming ? "christmas-coming" : "christmas";
  banner.href = `/watch/${preview ? `?date=${encodeURIComponent(preview)}` : ""}#/course/${course}`;
  banner.hidden = false;
}
