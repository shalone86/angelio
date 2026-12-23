// Approved character & pose variations built from Shalone's originals (tools/char-variation.py)
// and served automatically through GET /api/art and GET /api/art/vox when he hasn't uploaded a custom
// replacement in R2 yet. His own R2 upload with the same slug ALWAYS wins.

export const PUBLISHED_VERSION = "var-2026-12-22s";

const entries = [
  // Shared marker-colored monastic bases
  ["monk-idle", "monk-marker-idle"],
  ["monk-walk", "monk-marker-walk"],
  ["nun-idle", "nun-marker-idle"],
  ["nun-walk", "nun-marker-walk"],
  ["east-priest-phelonion-idle", "east-priest-phelonion-idle"],

  // Batch 1: Porter special visitors & Garden Givers specialists + shared clergy
  ["mayor-idle", "mayor-idle"],
  ["mayor-walk", "mayor-walk"],
  ["porter-brother-idle", "porter-brother-idle"],
  ["porter-brother-walk", "porter-brother-walk"],
  ["pizza-idle", "pizza-idle"],
  ["pizza-walk", "pizza-walk"],
  ["repair-idle", "repair-idle"],
  ["repair-walk", "repair-walk"],
  ["clown-idle", "clown-idle"],
  ["clown-walk", "clown-walk"],
  // Mass Porter's visitors (tools/char-variation.py: porter_*): one idle + walk each
  ...["visitor-family", "visitor-bread", "visitor-delivery", "porter-novice", "porter-cat"].flatMap((k) => [[`${k}-idle`, `${k}-idle`], [`${k}-walk`, `${k}-walk`]]),
  ["bishop-walk", "bishop-walk"],
  ...["peddler", "tourist", "juggler", "jogger", "vacuum", "ball", "bell", "photo", "hurt", "cold", "choir", "room", "slip"]
    .flatMap((v) => [[`visitor-${v}-idle`, `visitor-${v}-idle`], [`visitor-${v}-walk`, `visitor-${v}-walk`]]),
  ["bishop-idle", "bishop-idle"],
  ["pope-idle", "pope-idle"],
  ["gardener-bugs-idle", "gardener-bugs-idle"],
  ["gardener-bugs-walk", "gardener-bugs-walk"],
  ["gardener-double-idle", "gardener-double-idle"],
  ["gardener-double-walk", "gardener-double-walk"],
  ["gardener-patient-idle", "gardener-patient-idle"],
  ["gardener-patient-walk", "gardener-patient-walk"],
  ["gardener-green-idle", "gardener-green-idle"],
  ["gardener-green-walk", "gardener-green-walk"],

  // Unlockable Ushers, Porters, Procession Crew, and Bell Ringers
  ...["usher", "usher-young", "usher-old", "usher-respected", "usher-woman", "usher-young-girl", "usher-old-woman", "usher-respected-woman", "usher-greeter", "usher-sacristan", "usher-choir"].flatMap((u) => [[`${u}-idle`, `${u}-idle`], [`${u}-walk`, `${u}-walk`]]),
  // (the men's pins now sit on the shoulder row of every frame, and the women and the four newer roles have models of their own: tools/char-variation.py usher_variant, usher_woman, usher_man)
  ...["andre", "old", "dog", "sister", "bell", "respected"].flatMap((p) => [[`porter-${p}-idle`, `porter-${p}-idle`], [`porter-${p}-walk`, `porter-${p}-walk`]]),
  ...["sacristan", "hospitality", "groundskeeper", "choir", "monsignor"].flatMap((c) => [[`crew-${c}-idle`, `crew-${c}-idle`], [`crew-${c}-walk`, `crew-${c}-walk`]]),
  ["bell-ringer-brother-idle", "bell-ringer-brother-idle"],
  ["bell-ringer-sister-idle", "bell-ringer-sister-idle"],
  ["jesus-idle", "jesus-idle"], ["jesus-risen-orans", "jesus-risen-orans"], ["jesus-crucified", "jesus-crucified"], ["saint-john-old-idle", "saint-john-old-idle"], // (the Voxel Diorama's three; his wish, Dec 21)
  ["king-david-idle", "king-david-idle"], // (his harp: a Bell Tower ringer; first made for the Jesse Tree)

  // Saints (Convent Kitchen, Bell Tower, and all 36 Saints Match decks)
  ...[
    "peter", "paul", "andrew", "john", "james", "thomas",
    "augustine", "clement", "ignatius", "perpetua", "agnes", "helena",
    "chrysostom", "nicholas", "vladimir", "olga", "macrina", "paraskevi",
    "francis", "benedict", "patrick", "clare", "joan", "catherine",
    "john-paul-ii", "kolbe", "carlo", "therese", "teresa-calcutta", "bakhita",
    "george", "lawrence", "anthony", "cecilia", "lucy", "kateri",
    "dunstan", "hildegard", "euphrosynos", "paschal", "zita", "martha",
    "gregory", "romanos", "agatha", // Bell Tower's newest ringers
  ].map((s) => [`saint-${s}-idle`, `saint-${s}-idle`]),

  // Candle Rack (tools/char-variation.py: candle_helper, pray_variant): "Your helper" beside the priest, and more people who come to pray
  ...["girl", "bell", "sacristan", "sister", "grandmother", "deacon", "old"].flatMap((h) => [[`candle-helper-${h}-idle`, `candle-helper-${h}-idle`], [`candle-helper-${h}-walk`, `candle-helper-${h}-walk`]]),
  ...["girl", "bell", "sacristan"].map((h) => [`candle-helper-${h}-light`, `candle-helper-${h}-light`]),
  ...["mother", "granny", "nun", "monk", "worker", "traveler"].flatMap((k) => ["idle", "walk", "kneel"].map((p) => [`pray-${k}-${p}`, `pray-${k}-${p}`])),

  // Convent Kitchen's chefs (tools/char-variation.py: kitchen_chef): each cook with a sign on the head or held up beside it (4 are new chefs)
  ...["sister", "novice", "autochop", "fastcook", "autoskillet", "automeasure", "autobake", "autoplate", "patient", "brigid", "elizabeth", "honoratus", "anthony"].map((c) => [`kitchen-chef-${c}-idle`, `kitchen-chef-${c}-idle`]),

  // Pose sheets (12 frames each: Voxel Diorama & Mass Usher sit poses)
  ["man-beard-poses", "man-beard-poses"],
  ["old-man-poses", "old-man-poses"],
  ["grandfather-poses", "old-man-poses"],
  ["grandmother-poses", "grandmother-poses"],
  ["priest-poses", "priest-poses"],
  ["server-poses", "server-poses"],
  ["east-server-poses", "east-server-poses"],
  ["monk-poses", "monk-poses"],
  ["nun-poses", "nun-poses"],

  // Mass Usher churchgoers (women's chapel veils & church hats — never men!)
  ...["woman-veil", "woman-hat", "grandmother-veil"].flatMap((k) => [
    [`${k}-idle`, `${k}-idle`],
    [`${k}-walk`, `${k}-walk`],
    [`${k}-poses`, `${k}-poses`],
  ]),
];

export const PUBLISHED_VARIATIONS = Object.fromEntries(entries);
