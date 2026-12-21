# PreK Math: to 20 (Kindergarten)

**Status:** built, tested (2,500 seeds per level), played to the finish in a phone-size browser. Not pushed.
**Next step:** owner plays it once; then ROADMAP "PreK Math → count to 20 / make 10 & bridge" can be ticked. Still open from the roadmap line: 3D solids, sides & corners, position words.

| Level | Teaches |
|---|---|
| 🔟 Count to 20 (`teens-count`) | Count 11–20 dots in two ten-frames (full blue ten + yellow extras); tap dots to count aloud; pick the numeral |
| 🔢 Ten and some more (`teens-ten`) | Teens as 10 + n: "ten and three is thirteen"; also "which number says thirteen?" |
| 🔗 Match the number (`teens-match`) | Numeral + spoken name → the picture with that many dots (11–20) |
| 🧩 Make 10 (`make-10`) | A frame with 1–9 dots: how many more fill it (empty boxes then fill in) |
| 🌉 Bridge to 20 (`bridge-20`) | 8 + 5: tap to fill frame one to 10 (8 + 2), 3 move to frame two, then pick 13. Sums 11–18 |

**Does:** every level opens with the usual "How it works" card (spoken); 3 big numeral buttons (or 3 picture buttons); gentle hint after a miss, answer shown after two; number names spoken in words; Kindergarten's Today's Lesson gets these between the old numbers and "About how many?" (PreK and 1st don't); level cards under a new "To 20" topic on Home.
**Doesn't:** no sums over 20, no take-away past 10, no writing numerals, no two-digit place value words beyond "ten and n"; "twenty" appears only in Count and Match.

Code: `apps/snap/public/js/twenty.js` (questions, pictures), `twenty-view.js` (screens), CSS at the end of `app.css`, tests `apps/snap/test/twenty.test.js`.

![menu](prek-20-menu.png) ![teens](prek-20-teens.png) ![make 10](prek-20-make10.png) ![bridge](prek-20-bridge.png)
