// The Bell Ringer's Book: one-line facts, each read aloud once when it first comes up in play (never stopping the
// ringing), then kept as a page kids can reread. Pure data.

export const PAGES = [
  { id: "big-small", icon: "🔔", title: "Big and little bells", line: "Big bells ring low. Little bells ring high." },
  { id: "tune", icon: "🎶", title: "A real hymn", line: "Every tune in the tower is a real hymn, sung in churches for hundreds of years." },
  { id: "angelus", icon: "🙏", title: "The Angelus", line: "Church bells ring the Angelus in the morning, at noon and in the evening, to call everyone to pray." },
  { id: "clock-1793", icon: "🕰️", title: "The quarter hours", line: "Tower clocks have rung this tune every quarter hour since 1793." },
  { id: "home-do", icon: "🏠", title: "The home bell", line: "Hymns like to end on do, the home bell." },
  { id: "guido", icon: "📖", title: "Brother Guido", line: "About a thousand years ago, a monk named Guido named the notes from this hymn, so his choir could learn songs faster." },
  { id: "staff-lines", icon: "🎼", title: "Notes on lines", line: "Guido put notes on lines, so singers could sing a song they'd never heard." },
  { id: "ti-home", icon: "🏡", title: "Ti goes home", line: "Ti always wants to go up to do. Listen." },
  { id: "octave", icon: "🔔", title: "The octave", line: "Same name, higher bell. That's an octave." },
  { id: "rounds", icon: "🔁", title: "Rounds", line: "Bell ringers call this rounds: every bell from the highest to the lowest. It's how Joy to the World begins!" },
  { id: "lights-out", icon: "🕯️", title: "Lights out", line: "No lights? Read the notes, like the monks did." },
  { id: "carillon", icon: "🎹", title: "The carillon", line: "A carillon has so many bells, it's played from a keyboard with your fists." },
  { id: "ledgers", icon: "➖", title: "Little extra lines", line: "Notes too low or too high for the staff get their own little lines." },
  { id: "eastern-rhythm", icon: "☦️", title: "Eastern bells", line: "Eastern churches ring their bells in rhythms, not tunes." },
  { id: "semantron", icon: "🔨", title: "The wooden board", line: "Many monasteries call the monks to prayer by tapping a long wooden board." },
  { id: "eight-tones", icon: "🎵", title: "Eight tones", line: "Eastern hymns are sung in eight tones, one each week, in turn." },
  { id: "chord", icon: "✨", title: "A chord", line: "Do, mi and sol together make a chord. Holy, Holy, Holy climbs it!" },
  { id: "ut-do", icon: "📜", title: "Ut became do", line: "Ut became do because it's easier to sing, and the seventh note, ti, came centuries later.", bookOnly: true },
];
export const pageById = (id) => PAGES.find((p) => p.id === id) ?? null;
