# Adult videos: how to stage them

**Status:** first draft (Dec 21, 2026), written from the owner's decision in chat. No adult lesson has been made with it yet.
**Next step:** make one lesson this way and show it to a teen or young adult before making the series.

For AI assistants making Shalone's adult Catechism series. Read this before writing a script or adding a scene.

## Who it's for

Teens and adults who want solid Catechism with nothing extra, especially Eastern Catholics. They would never open a kids'
site, so nothing may look or sound like one.

## The look

Motion graphics and still pictures, made in the workshop (`workshop/`, Remotion). **No 3D, no characters.**

- Use the classic style: leave `style: kids` out of `course.yml` (cream page, dark ink, burgundy and gold, EB Garamond).
- `motion: calm` always. Nothing bounces, nothing moves to the beat.
- One idea on screen at a time. If a scene needs explaining, it's the wrong scene.

## What goes on screen

| The words say… | Show | Scene `type` |
|---|---|---|
| The anchor quotation | The exact words, key phrase highlighted | `quote` |
| A new word (*theosis*, *epiclesis*) | The word and its meaning | `term` |
| Two things set side by side (East and West, before and after) | Both, side by side | `compare` |
| When something happened, or an order of events | A timeline | `timeline` |
| Where something happened | A map, with `areas:` for countries and empires | `map` |
| A person, an event, a holy thing | A real icon, painting or photo | `image` |
| A short list of plain ideas (2 to 4) | Simple line icons with a word each | `icons` |
| The end of the lesson | The points again | `recap` |

Other scene types exist (`workshop/video/scenes/`); use one when it fits better than these.

## Pictures: real first

1. **His own gallery, sdcason.com** (The Free Catholic Gallery: thousands of CC0 Catholic images). Look here first, always.
   For Eastern topics, use an icon before a Western painting.
2. **Only if the gallery has nothing that fits:** other public-domain art and real photos (the Timing tab's free picture
   search, Wikimedia) for places, churches, vestments, holy things.
3. **Generated images only for neutral things**: a background, a landscape, a plain object.

Never generate Christ, the Mother of God, a saint, an icon, a liturgy or a vestment. Generated versions get hands,
gestures and vestments wrong, and this audience will notice.

**No picture credits on screen** (his rule, Dec 21, 2026: less text). His gallery's images are his own and CC0. Anything
from elsewhere must be public domain or CC0 too; if a picture's license demands a credit, pick another picture.

## Sources: theology only

- Shown and linked: the Catechism, *Christ – Our Pascha*, the Catholic Encyclopedia, Scripture. Direct quotation, with its source.
- Not shown: picture credits, music credits, anything about AI. **Never say AI was used or how** (his rule, Dec 21, 2026).

## Never

- Voxel characters, pixel sprites, puppets, or his kids' guide characters.
- Fredoka, bright colors, bouncing, confetti, sound effects.
- Talking down: no "Did you know?", no "Great job!", no quiz jokes.
- A picture that only decorates. If it doesn't teach, leave the quotation on screen.

## 3D: only for a place or a movement

Use a 3D lesson (`workshop/three/`) only when the point is *where things are* or *who moves where*: the inside of a
church, the iconostasis, the parts of the Divine Liturgy. Plain models, no kid characters. Most lessons need none.

## The script

Same rules as the kids' lessons (`workshop/CLAUDE.md`): every point stands on one exact quotation from the Catechism or
*Christ – Our Pascha*, `npm run check` must pass, he writes the intro and outro, he approves each video.

What changes for adults:

- Quotations can be longer and harder. Explain them; don't water them down.
- Give the reason behind each teaching, and answer the usual objection when there is one.
- Where East and West say it differently, show both and say they agree.
- Plain words, no filler, no jokes for their own sake.

## Not decided yet (ask him)

- The series' name and where it lives (not inside the kids' site).
- The lesson list.
- Whether his face is on screen, and lesson length.
