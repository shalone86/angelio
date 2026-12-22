// Where the back pill on a lesson, song or album page goes: back to the course it was opened from,
// else back to the list or person the child came from, else (an album song) all albums, else home.
// `from` is the page hash the child was on before (for example "#/all/songs").
const LISTS = { courses: "courses", lessons: "lessons", albums: "albums", songs: "songs" };

export function backTarget({ course, album, from = "" } = {}) {
  if (course) return { href: `#/course/${course.id}`, label: `← ${course.title}` };
  const all = from.match(/^#\/all\/(courses|lessons|albums|songs)$/);
  if (all) return { href: from, label: `← All ${LISTS[all[1]]}` };
  if (from === "#/classic") return { href: from, label: "← Classic Videos" };
  if (/^#\/person\/[\w-]+$/.test(from)) return { href: from, label: "← Back" };
  if (album && !/^#\/?$/.test(from)) return { href: "#/all/albums", label: "← All albums" };
  return { href: "#/", label: "← Back" };
}

// "Song · 3 min" from a video's length in seconds (under a minute: "Song · 40 sec").
export function lengthLabel(kind, seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return kind;
  return `${kind} · ${seconds < 60 ? `${Math.round(seconds)} sec` : `${Math.round(seconds / 60)} min`}`;
}
