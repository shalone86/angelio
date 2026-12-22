// Classic Videos: his first video lessons, from before the 3D ones, in a place of their own (his ask, Dec 22, 2026).
// Nothing is moved by hand: a lesson with no `lesson3d` is a classic (`classic: true` or `false` on it in the library
// says otherwise), and a course is a classic when most of its lessons are. Pure functions, tested in test/classic.test.js.

export const CLASSIC = { emoji: "🎬", title: "Classic Videos", blurb: "Our first video lessons, all in one place." };

export const isClassic = (l) => !!l && (typeof l.classic === "boolean" ? l.classic : !l.lesson3d);

export function isClassicCourse(c, lessons) {
  if (typeof c?.classic === "boolean") return c.classic;
  const items = (c?.items ?? []).map((id) => lessons.find((l) => l.id === id)).filter(Boolean);
  return items.length > 0 && items.filter(isClassic).length * 2 > items.length;
}

/** The library in two: the new lessons and courses, and the classic ones (`loose`: classics in no classic course). */
export function split(lib) {
  const all = lib.lessons ?? [], groups = lib.courses ?? [];
  const old = groups.filter((c) => isClassicCourse(c, all)), inOld = new Set(old.flatMap((c) => c.items));
  return {
    lessons: all.filter((l) => !isClassic(l)), courses: groups.filter((c) => !old.includes(c)),
    classic: { lessons: all.filter(isClassic), courses: old, loose: all.filter((l) => isClassic(l) && !inOld.has(l.id)) },
  };
}

/** A season's lessons: the new ones; the classics follow only while there are fewer than `enough` new ones. */
export function seasonMix(list, enough = 6) {
  const fresh = list.filter((l) => !isClassic(l));
  return fresh.length >= enough ? fresh : [...fresh, ...list.filter(isClassic)];
}
