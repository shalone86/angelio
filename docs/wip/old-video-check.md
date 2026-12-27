# Checking the old videos for his later updates (Dec 26, 2026)

His ask: list every site-wide update, then sort which need each video checked. He keeps the speech bubbles with the mouths.

- A live lesson is saved as it was the day it was sent (its people, words and voices). The engine, the kits and the player
  (`apps/watch/public/js/lesson3d/`) are shared, so a change there reaches every live lesson after a release.
- Missing eye shine, live: `who-is-god` (painter, pal-1, s1: hair the same color as the eyes; kid-pm: `lie: true`),
  `what-is-the-trinity` (john, s1), `the-two-great-commandments` (sam). `scripts/three.mjs` sets the eye color apart when a
  lesson is built, so sending them again fixes all but kid-pm, who needs a `child-asleep` figure.
- The lists below are what a script found by words and cues in the 122 live lessons. They are places to look, not proven mistakes.


## singing, no music notes: 33 lessons
    a-walk-through-the-divine-liturgy-3d, a-walk-through-the-mass-3d, history-augustine-3d, history-constantine-3d, history-gregory-3d, history-hagia-sophia-3d, history-patrick-3d, history-thomas-aquinas-3d, history-union-of-brest-3d, history-vladimir-3d, how-we-celebrate-three-kings-day-3d, is-easter-pagan-3d, morning-and-night-prayers, saint-cecilia-of-rome, saint-dunstan, saint-joan-of-arc, saint-martin-of-tours, saint-maximilian-kolbe, saint-nerses-the-gracious, the-days-after-christmas-3d, the-glory-be, the-rosary, ways-to-pray, what-are-angels, what-happens-at-mass-3d, what-is-christmas-3d, what-is-confession-3d, what-is-easter-3d, what-is-midnight-mass-3d, what-is-the-christmas-vigil-3d, what-is-the-easter-vigil-3d, what-is-theophany-3d, why-we-go-to-mass-on-sunday

## quotes but nobody speaks (no bubble, no talking mouth): 73 lessons
    a-walk-through-the-divine-liturgy-3d, a-walk-through-the-mass-3d, clean-monday-and-great-lent-3d, history-constantine-3d, history-gregory-3d, history-hagia-sophia-3d, history-nicaea-3d, history-pentecost-3d, history-peter-and-paul-3d, history-the-martyrs-3d, history-vladimir-3d, how-we-celebrate-three-kings-day-3d, how-we-make-the-sign-of-the-cross, inside-a-church-3d, is-christmas-really-jesus-birthday-3d, is-easter-pagan-3d, is-halloween-pagan-3d, jesus-is-risen, morning-and-night-prayers, saint-rafqa, sin-sorrow-and-forgiveness, the-days-after-christmas-3d, the-glory-be, the-hail-mary, the-jesus-prayer, the-life-of-jesus, the-our-father, the-rosary, the-stations-of-the-cross-3d, the-story-of-salvation, the-ten-commandments-loving-god, the-ten-commandments-loving-others, the-two-great-commandments, ways-to-pray, what-are-angels, what-are-the-beatitudes, what-are-the-works-of-mercy, what-are-virtues, what-happens-at-mass-3d, what-is-a-jesse-tree-3d, what-is-advent-3d, what-is-anointing-of-the-sick-3d, what-is-ash-wednesday-3d, what-is-baptism-3d, what-is-christmas-3d, what-is-confession-3d, what-is-confirmation-3d, what-is-easter-3d, what-is-epiphany-3d, what-is-heaven, what-is-holy-orders-3d, what-is-holy-week-3d, what-is-lent-3d, what-is-marriage-3d, what-is-midnight-mass-3d, what-is-philips-fast-3d, what-is-prayer, what-is-the-ascension, what-is-the-christmas-vigil-3d, what-is-the-church, what-is-the-easter-vigil-3d, what-is-the-eucharist-3d, what-is-the-trinity, what-is-

## history or saint with no year: 10 lessons
    history-constantine-3d, history-nicaea-3d, history-the-martyrs-3d, history-vladimir-3d, saint-andrew-the-apostle, saint-james-the-apostle, saint-john-the-apostle, saint-martha-of-bethany, saint-mary-magdalene, saint-thomas-the-apostle

## In the name of the Father, no sign of the cross: 4 lessons
    history-kateri-3d, saint-charles-lwanga, what-is-confession-3d, what-is-the-trinity

## angry words, no angry face: 8 lessons
    history-kateri-3d, saint-dunstan, saint-george-the-martyr, saint-lawrence-of-rome, saint-mariam-baouardy, saint-nerses-the-gracious, the-days-after-christmas-3d, why-did-jesus-die-on-the-cross

## sick words, no sick look: 15 lessons
    history-vladimir-3d, saint-brigid-of-kildare, saint-carlo-acutis, saint-charbel, saint-clare-of-assisi, saint-elizabeth-of-hungary, saint-john-chrysostom, saint-lucy-of-syracuse, saint-macrina-the-younger, saint-mariam-baouardy, saint-martha-of-bethany, saint-nerses-the-gracious, what-is-heaven, what-is-prayer, why-are-there-sinners-in-the-church

## few pose cues: 17 lessons
    how-we-celebrate-three-kings-day-3d:1, is-christmas-really-jesus-birthday-3d:1, the-days-after-christmas-3d:1, the-story-of-salvation:1, what-are-angels:1, what-is-a-jesse-tree-3d:1, what-is-advent-3d:1, what-is-christmas-3d:1, what-is-epiphany-3d:1, what-is-midnight-mass-3d:2, what-is-philips-fast-3d:1, what-is-the-christmas-vigil-3d:1, what-is-the-trinity:1, what-is-theophany-3d:1, who-is-god:1, who-is-saint-michael-the-archangel:1, who-is-saint-nicholas-3d:1

## right answer always in the same place: 9 lessons
    is-christmas-really-jesus-birthday-3d, the-days-after-christmas-3d, the-story-of-salvation, what-are-angels, what-is-midnight-mass-3d, what-is-the-christmas-vigil-3d, who-is-god, who-is-saint-michael-the-archangel, who-is-saint-nicholas-3d

## plain "Mary" somewhere (may be a quote): 6 lessons
    jesus-is-risen, saint-martha-of-bethany, saint-mary-magdalene, the-hail-mary, the-rosary, who-is-mary

## heaven, maybe no halo: 2 lessons
    saint-joan-of-arc:michael-h, who-is-saint-michael-the-archangel:michael

## healed, no healing light: 2 lessons
    saint-mariam-baouardy, who-is-saint-michael-the-archangel

## hair is exactly the eye color (live): 3 lessons
    the-two-great-commandments:sam, what-is-the-trinity:s1, what-is-the-trinity:john, who-is-god:s1, who-is-god:painter, who-is-god:pal-1

## sources not tied to lines: 1 lessons
    what-is-philips-fast-3d

## narrator not a Mac voice: 1 lessons
    who-is-god:arcas

## old way of lying down (lie: true): 1 lessons
    who-is-god:kid-pm

## longer than 5 minutes: 8 lessons
    saint-joan-of-arc 5:20, who-is-mary 5:08, saint-charles-lwanga 5:02, saint-gianna-molla 5:04, saint-rafqa 5:00, saint-clare-of-assisi 5:07, saint-elizabeth-ann-seton 5:04, martyrs-of-libya 5:06
