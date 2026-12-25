// The Jesse Tree on the home page (Advent): one prize box a day, Creation to the Nativity, following his 28-day plan
// (Dec 17, 2026, reworked from his family's "Jesse Tree Adventure" sheet so every day points to Jesus): 28 ornaments in
// four weeks (WEEKS). On the last day of Advent (Dec 24) every ornament left opens: "If you have reached the end of
// Advent, simply hang all the ornaments up to the Nativity."
// Pure: no DOM. The page is jesse-home.js (when to show it) and jesse-view.js (the three.js tree).
//
//   jesseDay("2026-12-03") → { show: true, season: "advent", year: 2026, day: 5, due: 5 }
//   ORNAMENTS[i]: { id, name, ref, to?, line, jesus, note?, castDay? } — `ref` is the day's reading and `to` where the
//   New Testament (or, for the Gospel days, the Old) says how it points to Jesus; both show on the card. `line` is
//   the day's story and `jesus` how it points to Jesus, both read aloud (after STORY) when the box opens.
//   References use the numbering of the USCCB Bible (NABRE, bible.usccb.org), which Angelio's lessons cite; `note`
//   gives the other numbering where Bibles differ. Ids stay as first saved, so kids' trees keep their ornaments:
//   "israelites" is now Manna in the Desert and "elizabeth" the Visitation. `castDay`: the day number a story's
//   people were first filed under (jesse-scenes.js castSlug), kept so his uploads still fit after Jesse moved in.
import { adventStart, baptismOfTheLord } from "./season.js";

/** Said at the start of every day's scene: the Jesse Tree is one story, and it leads to Jesus. */
export const STORY = "The Jesse Tree is one big story, from Creation to the birth of Jesus.";

/** The four weeks of Advent, by the day each one starts on. */
export const WEEKS = [
  { from: 1, title: "From Creation to Joseph" },
  { from: 8, title: "From Moses to David" },
  { from: 15, title: "From King David to Zechariah" },
  { from: 22, title: "From the Annunciation to the Nativity" },
];

export const ORNAMENTS = [
  // ───── Week 1: From Creation to Joseph ─────
  { id: "creation", name: "Creation", ref: "Genesis 1:1-3", to: "John 1:1-3, 14", line: "In the beginning, God made the heavens and the earth.", jesus: "Jesus was with God in the beginning, and everything was made through him. At Christmas, the one who made everything became a little baby." },
  { id: "adam-eve", name: "Adam and Eve", ref: "Genesis 3:15", to: "Romans 5:19", line: "God made Adam and Eve, the first man and woman. They disobeyed God, but right away God promised a child who would strike the snake's head.", jesus: "Jesus is that promised Savior. He obeyed God where Adam disobeyed, and the Virgin Mary said yes where Eve said no." },
  { id: "noah", name: "Noah", ref: "Genesis 6:18-19; 9:13", to: "1 Peter 3:20-21", line: "God told Noah to build an ark and bring two of every animal. After the flood, God put a rainbow in the sky as a sign of his promise.", jesus: "The ark carried Noah's family safely through the water. In Baptism, Jesus carries us safely through the water too." },
  { id: "abraham", name: "Abraham", ref: "Genesis 12:1-3; 15:5", to: "Matthew 1:1; Galatians 3:16", line: "God called Abraham to a new land and promised him a great family, more than the stars.", jesus: "God promised to bless the whole world through Abraham's family. That blessing is Jesus." },
  { id: "isaac", name: "Isaac", ref: "Genesis 22:6-8, 13", to: "John 1:29", line: "Isaac carried the wood up the mountain, and Abraham said God would provide. God gave Abraham a ram caught in a bush, and Isaac was safe.", jesus: "Isaac carried the wood up the hill, like Jesus carried the wood of the cross. Jesus is the Lamb that God gives us." },
  { id: "jacob", name: "Jacob", ref: "Genesis 28:12", to: "John 1:51", line: "Jacob dreamed of a ladder to heaven, with angels going up and down. His twelve sons became the twelve tribes of Israel.", jesus: "Jesus said the angels would go up and down on him, because Jesus joins heaven and earth." },
  { id: "joseph-egypt", name: "Joseph", ref: "Genesis 37:28; 50:20", line: "Joseph's brothers sold him for silver, but God was with him in Egypt. Joseph saved his family from hunger, and he forgave his brothers.", jesus: "Jesus was betrayed for silver too, and God brought great good out of it. Jesus forgives us and saves us, and he feeds us with himself, the Bread of Life." },
  // ───── Week 2: From Moses to David ─────
  { id: "moses", name: "Moses", ref: "Exodus 3:14; 12:13", to: "John 8:58; 1 Corinthians 5:7", line: "God spoke to Moses from a bush that burned but did not burn up. He told Moses his name: I AM.", jesus: "Jesus said: before Abraham came to be, I AM. Jesus is our Passover Lamb, who leads us out of sin and into God's freedom." },
  { id: "israelites", name: "Manna in the Desert", ref: "Exodus 16:4, 14-15", to: "John 6:31-35, 48-51", line: "God's people were hungry in the desert, so every morning God sent them bread from heaven, called manna.", jesus: "Jesus said: I am the bread of life. He feeds us with himself in the Eucharist. And baby Jesus was born in Bethlehem, which means house of bread." },
  { id: "joshua", name: "Joshua", ref: "Joshua 1:9; 3:17; 6:20", to: "Matthew 1:21", line: "Joshua led God's people across the Jordan River into the Promised Land. The trumpets blew, the people shouted, and the walls of Jericho fell down.", jesus: "Joshua's name means God saves, and so does the name Jesus. Jesus was baptized in the same Jordan River, and he leads us home to heaven." },
  { id: "ruth", name: "Ruth", ref: "Ruth 1:16; 4:13-17", to: "Matthew 1:5", line: "Ruth said: your people will be my people, and your God my God.", jesus: "Ruth was King David's great-grandmother, and Jesus was born into her family. Ruth came from another nation, so God's family is open to everyone." },
  { id: "samuel", name: "Samuel", ref: "1 Samuel 3:10; 16:13", to: "Luke 1:38, 46-55", line: "God called Samuel in the night, and Samuel said: speak, Lord, your servant is listening.", jesus: "Samuel listened to God, and so did the Virgin Mary. Samuel anointed David as king, and Christ means the Anointed One: Jesus is the King God promised." },
  { id: "jesse", name: "Jesse", ref: "Isaiah 11:1-2; Ruth 4:22", to: "Romans 15:12", line: "Jesse was a farmer and shepherd in Bethlehem. He was Ruth's grandson and King David's father.", jesus: "God promised that a new shoot would grow from the stump of Jesse. That shoot is Jesus, and that's why this is called the Jesse Tree!" },
  { id: "young-david", name: "Young David", ref: "1 Samuel 16:11-13; 17:45", to: "Luke 2:4, 11; John 10:11", castDay: 13, line: "God chose David, the youngest son, while he was out with the sheep. Young David, the shepherd boy, trusted God with just a sling and five smooth stones.", jesus: "David was a shepherd from Bethlehem. Jesus was born in Bethlehem, and he is the Good Shepherd." },
  // ───── Week 3: From King David to Zechariah ─────
  { id: "king-david", name: "King David", ref: "2 Samuel 7:12-16", to: "Luke 1:32-33", castDay: 14, line: "God promised King David that his family would rule forever. Jesus is from David's family.", jesus: "God promised David a king who would rule forever. Jesus is that King, the Son of David." },
  { id: "solomon", name: "Solomon", ref: "1 Kings 3:9-12; 8:10-11", to: "Matthew 12:42; John 2:19-21", castDay: 15, line: "King Solomon asked God for a wise heart, not for riches. Wise King Solomon built a beautiful Temple for God.", jesus: "Jesus is even greater than Solomon. Solomon built a house for God. Jesus said his own body is God's Temple, where God lives with us." },
  { id: "elijah", name: "Elijah", ref: "1 Kings 17:4-6, 14-16; Malachi 3:23", to: "Luke 1:17; Matthew 17:3", note: "Malachi 3:23 is Malachi 4:5 in some Bibles.", castDay: 16, line: "God sent ravens to bring bread to the prophet Elijah. God kept a poor widow's flour and oil from running out.", jesus: "God promised to send Elijah before the Savior came. John the Baptist came in the spirit of Elijah to get people ready for Jesus, and Elijah stood beside Jesus on the mountain." },
  { id: "isaiah", name: "Isaiah", ref: "Isaiah 6:8; 7:14", to: "Matthew 1:22-23", castDay: 17, line: "An angel touched Isaiah's lips with a burning coal, and Isaiah said: here I am, send me!", jesus: "Isaiah promised a son called Emmanuel, which means God is with us. Jesus is Emmanuel!" },
  { id: "esther", name: "Esther", ref: "Esther 4:14-16; 5:2-3", to: "Romans 5:8", castDay: 18, line: "Brave Queen Esther saved her people.", jesus: "Esther was brave enough to risk her life to save her people. Jesus gave his life to save all people." },
  { id: "prophecy", name: "The Prophecy", ref: "Isaiah 9:5-6; Micah 5:1", to: "Matthew 2:5-6", note: "Isaiah 9:6-7 and Micah 5:2 in some Bibles.", line: "Isaiah promised a child called the Prince of Peace, who would sit on David's throne forever. Micah even named the town where he would be born: Bethlehem.", jesus: "The child the prophets promised is Jesus, born in Bethlehem, the light of the world." },
  { id: "zechariah", name: "Zechariah", ref: "Luke 1:13, 68-79", line: "An angel told Zechariah, at the altar of incense, that he would have a son named John.", jesus: "Zechariah's son John would get everyone ready for Jesus. Zechariah sang that God was sending a Savior from King David's family." },
  // ───── Week 4: From the Annunciation to the Nativity ─────
  { id: "gabriel", name: "Gabriel", ref: "Luke 1:26-33", line: "The angel Gabriel brought the Virgin Mary the good news.", jesus: "Gabriel told the Virgin Mary that she would be the mother of Jesus, the Son of God, who would sit on King David's throne forever." },
  { id: "mary", name: "The Virgin Mary", ref: "Luke 1:38", line: "The Virgin Mary said yes to God: may it be done to me according to your word.", jesus: "Because the Virgin Mary said yes, Jesus came into the world. Eve said no to God, but the Mother of Jesus said yes." },
  { id: "elizabeth", name: "The Visitation", ref: "Luke 1:39-45", to: "2 Samuel 6:9-11", line: "The Virgin Mary went to visit her cousin Elizabeth, and baby John leaped for joy.", jesus: "Baby John leaped for joy because Jesus was near, still hidden inside the Virgin Mary. She is like the Ark of the Covenant, because she carried God himself." },
  { id: "john-baptist", name: "John the Baptist", ref: "John 1:29; Luke 3:16", to: "Isaiah 40:3", line: "John, the son of Zechariah and Elizabeth, grew up in the wilderness. He told everyone to get ready for the Lord.", jesus: "John pointed to Jesus and said: Behold, the Lamb of God, who takes away the sin of the world!" },
  { id: "joseph", name: "Saint Joseph", ref: "Matthew 1:20-21", line: "An angel told Joseph in a dream not to be afraid to take the Virgin Mary as his wife.", jesus: "Joseph cared for the Virgin Mary and Jesus, and he gave the baby his name, Jesus, which means God saves. Like Joseph long ago, he was a dreamer who kept God's family safe in Egypt." },
  { id: "magi", name: "The Magi", ref: "Matthew 2:1-2, 10-11", to: "Numbers 24:17", line: "Wise men followed a star and brought gifts to the newborn King.", jesus: "The wise men came from far away to worship Jesus, the King of all people. God's promise of a star from Jacob, and a blessing for every nation, came true." },
  { id: "nativity", name: "The Nativity", ref: "Luke 2:7, 10-11", to: "John 1:14", line: "Jesus is born in Bethlehem and laid in a manger. An angel tells the shepherds: a Savior has been born for you!", jesus: "This is where the whole story was going: Jesus, the Savior God promised, is born! The Word who made the world became a baby." },
];
export const ORNAMENT_IDS = ORNAMENTS.map((o) => o.id);

const DAY = 864e5;
const utc = (y, m, d) => Date.UTC(y, m - 1, d);
/** "YYYY-MM-DD" or a Date (its local day) → a UTC day number, or null. */
function dayOf(x) {
  if (x instanceof Date && !isNaN(x)) return utc(x.getFullYear(), x.getMonth() + 1, x.getDate());
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x ?? ""));
  if (!m) return null;
  const t = utc(+m[1], +m[2], +m[3]);
  return new Date(t).getUTCMonth() === +m[2] - 1 ? t : null;
}

/**
 * Where the tree stands on a day. show: is it on the home page (Advent, then the Christmas season to the Baptism of the
 * Lord); year: the Advent it belongs to; day: the day of Advent (1 = first Sunday; null after Advent); due: how many
 * ornaments may be opened by now (day n opens ornament n; Dec 24 and after, all 28).
 */
export function jesseDay(date = new Date()) {
  const t = dayOf(date);
  const off = { show: false, season: "off", year: null, day: null, due: 0 };
  if (t == null) return off;
  const y = new Date(t).getUTCFullYear();
  const start = adventStart(y), eve = utc(y, 12, 24);
  if (t >= start && t < eve) return { show: true, season: "advent", year: y, day: (t - start) / DAY + 1, due: Math.min(ORNAMENTS.length, (t - start) / DAY + 1) };
  if (t === eve) return { show: true, season: "advent", year: y, day: (t - start) / DAY + 1, due: ORNAMENTS.length };
  if (t > eve) return { show: true, season: "christmas", year: y, day: null, due: ORNAMENTS.length };
  if (t <= baptismOfTheLord(y)) return { show: true, season: "christmas", year: y - 1, day: null, due: ORNAMENTS.length };
  return off;
}

// ───────── the kid's tree (localStorage "jessetree:v1": an app save, so it moves with the kid on "Who's playing?") ─────────

export const SAVE_KEY = "jessetree:v1";

/** A clean save for a year: {year, opened: [id…] in order, placed: {id: [x, y, z]}} (tree units, see jesse-view.js). */
export function cleanSave(raw, year) {
  if (!raw || typeof raw !== "object" || raw.year !== year) return { year, opened: [], placed: {} };
  const opened = ORNAMENT_IDS.filter((id) => Array.isArray(raw.opened) && raw.opened.includes(id));
  const placed = {};
  for (const id of opened) {
    const p = raw.placed?.[id];
    if (Array.isArray(p) && p.length === 3 && p.every((n) => Number.isFinite(n) && Math.abs(n) < 200)) placed[id] = p.map((n) => Math.round(n * 100) / 100);
  }
  return { year, opened, placed };
}

/** The boxes waiting to be opened, in order (the ornaments that are due and not opened yet). */
export function waiting(save, due) {
  return ORNAMENTS.slice(0, due).filter((o) => !save.opened.includes(o.id));
}

/** Open the next box: the save with it added (always the earliest waiting one, so nothing is skipped). */
export function openNext(save, due) {
  const next = waiting(save, due)[0];
  return next ? { save: { ...save, opened: [...save.opened, next.id] }, ornament: next } : { save, ornament: null };
}

/** Hang (or move) an opened ornament at a point on the tree. */
export function hang(save, id, at) {
  if (!save.opened.includes(id)) return save;
  return { ...save, placed: { ...save.placed, [id]: at.map((n) => Math.round(n * 100) / 100) } };
}

/** What the line under the tree says. */
export function statusLine(info, save) {
  const left = waiting(save, info.due).length;
  const boxes = left === 0 ? "" : left === 1 ? " A box is waiting for you!" : ` ${left} boxes are waiting for you!`;
  if (info.season === "advent") return `Day ${info.day} of Advent.${boxes}`;
  return left ? `Merry Christmas!${boxes}` : "Merry Christmas! Your Jesse Tree is finished.";
}
