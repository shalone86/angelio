// WIP (Dec 14, 2026): two Pentecost songs for the Bell Tower Songbook, set to the 1906 prostopinije tones.
// Status: waiting for Shalone to hear them (he asked to see the fits first). Not in hymns.js yet.
// Next step: on his yes, move both entries into apps/belltower/public/js/hymns.js before "come-holy-ghost".
//
// Notes: Bokšay & Malinič, Cerkovnoje Prostopinije (Uzhhorod, 1906), read note for note:
//   tone 8 troparion, page 38 (F major, do = F), sample text "S vysoty snizšel jesi";
//   tone 6 sticheron (samohlasen), page 32 (2 flats, ends on G; do = B flat), sample text "Pobidu imijaj".
// The book gives each tone once, with its sample words. These fits keep its lines' notes and sing their reciting
// note (the repeated one) more or fewer times so other words fit. Tone 6's third line needs a B natural, which the
// bells don't have, so it is left out. Some short tone 8 lines leave out the short climb before the ending.
// English: Isabel F. Hapgood, Service Book (1906), page 247 (the troparion "in Tone VIII") and page 250, every word
// as printed, one syllable per note. Slavonic: the usual church text (not read from a pre-1931 page), Rusyn spelling
// as in the other Eastern songs here.

export const FITS = [
  {
    id: "blessed-are-you", title: "Blessed Are You, O Christ Our God", tune: "Tone 8 troparion (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906 (tone 8). English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 96, seasons: ["pentecost"], eastern: true, songbook: true,
    lines: [
      // A (the book's first line), sung once to "re" and with no "sol" recitation
      { n: "do:2 mi:2 re:2 mi fa sol fa mi:2 sol:2 fa:2 mi:2", w: "Bless- ed art _ _ thou, _ O Christ our God," },
      // C (the book's third line)
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "who hast re- vealed fish- ers most wise, _" },
      // B (the book's second line), without its short climb
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 sol fa mi re do mi re:2 do:2", w: "send- ing down up- on them the Ho- _ ly _ Spir- _ it, _" },
      // C again
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "and there- by catch- ing the u- ni- verse as in a net." },
      // D (the book's last line)
      { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 sol:2 sol fa mi re do mi re:2 do:2", w: "O Christ our God, who lov- est man- kind, _ glo- _ ry _ to thee." },
    ],
    langs: {
      cu: { verses: [[
        { n: "do:2 mi:2 re:2 re:2 mi fa sol fa mi:2 sol:2 fa:2 mi:2", w: "Bla- ho- slo- ven je- si, Chri- _ ste Bo- že naš," },
        { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "i- že pre- mu- dry lov- cy jav- lej," },
        { n: "mi:2 re:2 mi:2 fa:2 sol fa mi re do mi re:2 do:2", w: "ni- spo- slav im Du- _ cha _ Svja- _ ta- ho," },
        { n: "mi:2 re:2 mi:2 fa:2 fa:2 fa:2 fa:2 fa:2 sol:2 fa:2 mi:2", w: "i ti- mi u- lo- vi- vyj vse- len- nu- ju," },
        { n: "mi:2 re:2 mi:2 fa:2 sol:2 sol fa mi re do mi re:2 do:2", w: "Če- lo- vi- ko- ljub- če, _ sla- _ va _ Te- bi." },
      ]] },
    },
  },
  {
    id: "heavenly-king", title: "O Heavenly King", tune: "Tone 6 sticheron (Prostopinije)",
    credit: "Chant: Cerkovnoje Prostopinije, Uzhhorod, 1906 (tone 6). English: Isabel F. Hapgood, Service Book, 1906.",
    bpm: 92, seasons: ["pentecost"], eastern: true, songbook: true,
    lines: [
      // A (the book's first line)
      { n: "fa sol la la la sol ti ti la:2", w: "O heav- en- ly King, the Com- fort- er," },
      // D (the book's fourth line)
      { n: "do' re' do' ti la:2", w: "Spir- _ it of Truth," },
      // B (the book's second line)
      { n: "ti do' re' re' re' re' re' mi' re':2 re' do' ti:2", w: "who art in all pla- ces and fill- est all _ things;" },
      // D
      { n: "do' do' do' do' do' do' re' re' do' ti la:2", w: "Treas- u- ry of good things and Giv- er of life:" },
      // B (as the book's fifth line)
      { n: "ti do' re' re' re' re' mi' re':2 re' do' ti:2", w: "Come, and take up thine a- bode in us, _ _" },
      // D
      { n: "do' do' do' re' re' do' ti la:2", w: "and cleanse us from ev- er- y stain;" },
      // F (the book's last line)
      { n: "ti do' ti do' re' mi':2 re' do' ti do' la:2", w: "and save _ our souls, O Good _ _ _ One." },
    ],
    langs: {
      cu: { verses: [[
        { n: "fa sol la la la la sol ti ti la:2", w: "Ca- rju ne- bes- nyj, U- ti- ši- te- ľu," },
        { n: "do' re' do' ti la:2", w: "Du- še i- sti- ny," },
        { n: "ti do' re' re' re' re' re' mi' re':2 re' do' ti:2", w: "i- že vez- di syj i vsja is- pol- ňa- _ jaj," },
        { n: "do' do' do' do' do' do' re' re' re' re' do' ti la:2", w: "So- kro- viš- če bla- hich i žiz- ni po- da- te- ľu," },
        { n: "ti do' re' mi' re':2 re' do' ti:2", w: "prij- di i vse- li- sja _ v~ny," },
        { n: "do' do' do' do' do' re' re' re' do' ti la:2", w: "i o- čis- ti ny ot vsja- ki- ja skver- ny," },
        { n: "la la ti do' ti do' re' mi':2 re' do' ti do' la:2", w: "i spa- si, Bla- _ že, du- šy na- _ _ _ ša." },
      ]] },
    },
  },
];
