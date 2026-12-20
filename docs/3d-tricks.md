# 3D tricks: the master list

Every trick we use to make his voxel people and scenes move. **Read this before making a 3D lesson, scene or game.
Made a new one? Add a row here** (what it does, where the code is). His rule, Dec 18, 2026.

## People

| Trick | What it does | Where |
|---|---|---|
| **Turn or tilt only the head** | The top 4 layers (his heads are 4 high) go on a pivot at the neck. Tip it back to look up, bow it, or turn it left/right. The body never changes, so his model stays his. Turn the person a little sideways (about 0.9) so the tilt shows. Angels on Jacob's ladder look up going up and down coming down. The head is found from the eyes and is everything joined to them, beard included, so a staff or tall hat beside it doesn't turn with it (his notes on Jesse). | `castModel(cells, angel, { look: "up" \| "down" \| "left" \| "right" })` in `hub/public/js/jesse-play.js`. **Candle Rack uses it for kneeling:** a kneeler is frame 5 of his `<body>-poses` and the game bows the head about 24° with a slow tiny sway (a port of the head-finding: `splitHead`, `bowAngle` in `apps/candles/public/js/bow.js`). |
| **Head turns in a 3D lesson** | The lesson player splits each person's head off the same way (`splitHead` in `workshop/three/core.js`, found from the eye color in their `look`). On a cue: `dad: { head: left }` (words: up, down, left, right, up-left, up-right, down-left, down-right, nod, ahead, or `[tip, turn]`); left and right are the person's own. It eases over half a second and goes back to ahead when they walk. Everyone also sways the head a tiny bit all the time (`head: false` on a cast member stops it). Keep it subtle: a look toward who is speaking or what is shown. **In a church nobody looks up** (Byzantine or Latin; the workshop test fails on it) and people stand in the row or pew marks. A beard goes with the head, and a bearded head lifts a little as it bows so the beard doesn't cut into the shirt. | Trinity supper (`explain-4`) |
| **Lying down** | Turn the standing model onto its back; drop hair below the head; let every column fall to the ground so nothing floats. | `lying()` in `tools/char-variation.py` |
| **Stand off the ground** | Raise a person (an angel on a ladder); they stay exactly where put. | scene cast `y` in `jesse-scenes.js` |
| **Step clear of props** | People move to the nearest free spot instead of standing inside a prop. `lies: true` keeps a sleeper where he's put. | `clearSpot()` in `jesse-play.js` |
| **Stand + idle bob** | Frames 0 and 1 of his poses file take turns. | `docs/diorama-poses.md` |
| **March to one beat; lean into a lane change** | A column of people with different walk lengths (8-frame and 2-frame, drawn at 4 or 2 fps) keeps in step: every walker completes a whole cycle in the same time (`frameAt(cycles, n)`), so all the left feet come down together and an 8-frame walk shows 5 frames a second, not 10. Sliding sideways does not stop the feet; the column yaws a little into the slide with `turnToward` and straightens. Standing idles are capped at 1.4 flips a second (a 2-frame idle drawn at 4 fps bounced twice a second). | `apps/procession/public/js/gait.js` (`MARCH`, `frameAt`, `leanFor`, `idleFps`), used by `makePerson` in `road.js` |
| **"That's you" marker** | A soft filled disc under the player's helper plus a gold cone bobbing over its head, and the helper drawn 1.3x; two players get the blue/red diamond instead. | `addCrew` in `apps/procession/public/js/road.js` |
| **Close-up on the road** | The same scene with the column hidden and the camera in front of one person (swaying a little, idling): a live picture for a pick card. | `createRoad({ closeUp: true })` in `road.js` |
| **Baked portrait that tugs and cheers** | A person drawn once as a picture (his model, his look, a golden halo, idle frames cycling) and moved with CSS: two hops on Amen (`cheer`); a small squash-and-dip (`tug`) when a bell rings, now only for a ringer with no baked pull poses (see the rope pull below). No 3D in play. | `setRinger`/`react` in `apps/belltower/public/js/tower.js`, `.bt-ringer` in `css/app.css` |
| **A rope pull: stretch up, squash down, hands on the rope** | The portrait baker renders extra pose frames from the same model: the body (everything below the lowest face row) is stretched or squashed about his feet, each voxel scaled in height so it stays gap-free, and his head, face and hair are carried rigidly up or down, never scaled. Two arms (robe-colored sleeve, bare forearm, hand) are added as voxel columns on the shoulders, the hands up on the rope: raised, then lower with the pull. `pull.js` swaps the frames in time (reach 0, pull 110, reach 290, idle 400 ms; the low third of the bells pull deeper), and in Play together each side's ringer pulls for its own bells. Reduced motion shows no pull. | `POSES`, `posedCells` in `apps/match/public/js/portraits.js` (Bell Tower has a synced copy), `pull.js` in `apps/belltower/public/js/` |
| **Point, left-hand hold** | Point = his reach arm with the feet still. Left hand = his one-hand hold, mirrored. | `docs/diorama-poses.md` |
| **Clothes, beards, hats, held things** | Change these, never his head, face or hair. | `docs/character-rules.md` |

![Abraham's head tipped back to look at the stars](img/head-tilt.jpg)

## Scenes

| Trick | What it does | Where |
|---|---|---|
| **Things appear as the story goes** | A prop with `from` (0…1 of the scene) grows in at that moment. Islands, then palms, then sun… | scene props, `jesse-scenes.js` |
| **Effects start and stop** | `from` / `until` on an effect: rain stops, then the rainbow comes. | scene `fx` |
| **Stars fill the sky** | `grow: true` shows more stars as the scene plays ("count the stars"). | `effect()` stars, `jesse-play.js` |
| **Water set into the ground** | The ground under a brook drops one step into a riverbed; the water is a thin see-through shiny layer whose colors ripple downstream with white glints. | `water()` in `jesse-play.js` (props in `WATER`) |
| **See-through glowing light** | A rainbow: each band unshaded (so it glows) and half see-through, with a faint wider glow around it. | `glowOf()` in `jesse-play.js` (props in `GLOW`) |
| **Fluffy clouds** | Clumps of round, soft puffs (not cubes) that drift and gently breathe. | `effect()` clouds in `jesse-play.js` |
| **Walls fall down flat** | A prop with `{ fall: 0.62 }` squashes to rubble with a little shake at that moment, while a dust effect starts then too (Jericho). | `falls` in `storyScene`, `jesse-play.js` |
| **Raise a prop** | `{ y: 8 }` sets a prop up off the ground, so one can sit on another (the shoot on Jesse's stump, growing in with `from`). | prop options, `jesse-scenes.js` |
| **Frost on the ground** | Little white flakes over the ground that keep spreading as the scene plays (`grow: true`): manna in the morning. | `effect()` frost |
| **Pillar of cloud** | A tall column of soft puffs, slowly turning. | `effect()` pillar |
| **Bigger fire** | `size` stretches the fire effect wider and taller (the burning bush). | `effect()` fire |
| **Little cube swarms** | Fish leaping, birds, quail, sparkles, angels' light going up and down: many small glowing cubes, each on its own path. | `swarm()` / `effect()` in `jesse-play.js` |
| **Camera moves** | push, orbit, rise, pan, tilt (looks up at the sky, ground stays in view), ladder. | `storyCamera()` in `jesse-play.js` |
| **Close view for a moment (games)** | The game camera glides to a named view that fits a few key points (the iconostasis doors and front pews at the Liturgy entrance), then back to the whole room. Screen labels (📌, counters) hide while it moves. | `look("front" \| "full")`, `VIEWS`, `fit()` in `apps/usher/public/js/nave.js` |
| **Character close-up (game pickers)** | Tapping a porter / helper in a game's grid shows him in the game's own scene, camera close and low in front of him (`closeShot(at, aspect, {h, w, lift})`: distance from the height and width to keep, so any picture shape fits). He is moved to a clear spot facing you (Porter: in front of the door; Candle Rack: the aisle, with a dark cloth in the season's color behind him so his white robe shows, and lit from the front). Locked ones preview too. | `closeShot`/`closeUp` in `apps/porter/public/js/gate.js`, `apps/candles/public/js/church.js`; `previewPorter`, `previewHelper` in each `app.js` |
| **Hand-placed crowd** | `stay: true` on a cast member keeps them exactly where set, instead of stepping clear of props. Use it when a scene has many people and they would all get pushed to the edge (the manna family). | `jesse-scenes.js` cast |
| **Real smoke** | `incense`: soft round puffs rise from a spot, spread, drift and fade (Zechariah's altar, Isaiah's throne room). `size` makes it bigger. | `effect()` in `jesse-play.js` |
| **Hidden lamp** | `lamp`: a warm light with nothing to see, to light faces (the stable lantern, a lit room). `size` is how bright. | `effect()` in `jesse-play.js` |
| **Rays of light** | `rays`: thin beams spreading from a point and slowly turning (Gabriel, the star, the dove). | `effect()` in `jesse-play.js` |
| **Seen through a window** | The wall is four boxes round a real hole; the one outside stands on ground a step higher (0.3) so head and shoulders show over the sill; a prop at the window holds the tap box and what flies in. | `kits/nicholas.js` (`myra-house`, `nicholas-gold`) |
| **His prayer poses on anyone** | `his_pray(frames, pose)` copies one of his poses from `man-pray.vox` onto any of his people; the sleeves stay their color. | `tools/char-variation.py` |
| **Places built once, used again** | The scenes many lessons share live in one kit: both churches set up for each sacrament (confessional, wedding kneelers, chrism table; brass font, Gospel stand, crowning table and crowns that rise over the couple) and a throne hall (`style: roman` or `castle`, `color`, `council: true` for benches). Each church set-up wraps the church, so all its marks and shots still work. Look here before building a new place. | `workshop/three/kits/places.js` (the list is at the top) |
| **Cut away** | Jump from the classroom to a whole other place and back. | `workshop/three/README.md` |
| **No flicker where boxes cross** | Two boxes whose faces sit in the same plane flicker where they overlap (the GPU can't tell which is in front). Make one a hair bigger (1 cm) so its face is always in front. New props and sets: check for this as you build. To find flicker: capture frames while the camera moves (a still camera hides it) and look for spots that jump back and forth; the people bobbing is not flicker. | Church icon screen columns and dome ring in `workshop/three/kits/east.js`; olive tree leaf clumps on the hills in `kits/jesse-tree.js`; the furniture in `core.js` (`furnish`) |
| **Rooms full like a real Catholic home** | `LessonCore.furnish` (core.js): shelves, bookcase, sideboard, photos, clock, rug, curtains; plants (`kind`: bush, tall, snake, fern, flowers; `ivy`) and lamps (pendant with or without a shade, sconce, table lamp), a different mix in each room; holy things: palm behind a cross, lampada, rosary, holy water font, votive, `holyPicture` (emblems only: heart, marian, cross; never a drawn face), and his own Mary statue (`opts.statues.mary`, from three.mjs). Fill every wall in layers (his note: never bare). Add big pieces to the set's `solids`. | Prayer corner (`core.js`, `clearCorner` for Epiphany and Theophany); classroom, bedroom, family supper (`kits/believe.js`); Holy Eve (`kits/christmas.js`) |
| **A supper table for any family** | `furnish.supper` makes the seats: `back-1…`, `end-l`, `end-r`, `front-1…` (and `dad-seat`, `mom-seat`, `kid-seat`, `sis-seat`). Cast people on them with `pose: sit`; a stool as tall as each one's seat is built (his sit pose rests on the floor; no chair back to hit the hair). `table: 2.4` on the stage makes the long table for 7 to 10 (Holy Eve's table prop takes the same `len`). Parents in the back middle, grandparents or a guest (priest, monk, nun) at the heads, kids beside and in front (outer front seats first, `size` for ages). Grandpa sits with `poses: { sheet: old-man-poses }`. Someone sitting is left out of the collision check. Variety (his note: at least 2 adults and 4 kids, a different family in each video): `streaks: 3` on a cast member shades some hair voxels, `bow: "#c0262d"` puts a bow in a girl's hair, a teen is `man` or `woman` at `size: 0.9`. Keep the near side empty where kids tap things on the table. | `SETS.family`, `SETS["holy-eve"]` |
| **Animals that come by outside** | They are the games' sculpted animals (never new rough ones): `tools/lesson-animals.mjs` copies the ones lessons use into core.js and names their moving parts (legs, tail, wings). `LessonCore.critters(THREE, scene, [{ is: "cat-a", from, to, first, every }])` returns `tick(idle)` for the set's tick. Walkers swing legs cross-wise, rabbits hop, birds open their wings and flap. One or two per set, lanes behind or above the marks; check each in a picture. To add one: add it in the tool, run it. | hills, giving, jordan |

## Church decor (Candle Rack)

| Trick | What it does | Where |
|---|---|---|
| **Decor per style, merged** | A rack style dresses the whole church: still things go into two merged meshes (lit + self-lit), so hundreds of blocks cost two draw calls; floor things are handed back as `walls` for walking. No lights of its own, so dark stages stay dark. | `buildDecor`, `apps/candles/public/js/decor*.js` |
| **Swaying banner, flickering lamp, twinkling lights** | Small real meshes moved by one `anims` list: banner pivots at its rod, flames and glows breathe, tree bulbs swell on their own beats. | `banner`, `hangLamp`, `tree` in `decor-props.js` |
| **Things falling slowly** | A few unlit chips (petals, leaves, snow) loop top to bottom through a box of air kept behind the racks. | `falling` |
| **A bird crossing the roof** | A sparrow (flapping wing) crosses once every ~22 s, hidden between. | `sparrow` |
| **Stars in the open roof** | Twinkling cubes behind the back wall, seen above it; a faint see-through moonbeam. | `vigil` in `decor.js` |
| **Spots + "the feast wins" (Mass Usher)** | A church is dressed in named spots (sanctuary corners, back wall, floor by the doors, pew ends, side walls). A stage's feast fills its spots first, the equipped look only the rest; nothing is added where people walk (tests derive the zones from the game's own numbers and entrance plan). | `dressChurch`, `apps/usher/public/js/church-dress.js` |
| **Props drawn bigger around a spot** | The same Candle Rack props, drawn N times bigger around their own base by a wrapper kit, so they read from the far camera. | `at()` in `church-dress.js` |
| **Light patches and pools without lights** | Flat unlit tiles on the floor (sunlight through glass) and see-through discs (candle pools); the church's own two lights are only dimmed a little at night. | `patch`, `pool` in `church-dress.js` |
| **Night windows** | See-through navy panels over the stained glass plus a few star dots: midnight outside, no change to the windows. | `nightGlass` in `church-dress.js` |
| **A sign in the backdrop (not in the hands)** | When a person stands behind a counter, only the head and one row of shoulder show, so what tells them apart is what they WEAR (veil, scarf, mitre, crown, habit color). Held things floated beside the head (his note, Dec 19, 2026), so a chef's item is a small voxel plaque hung in the scene, in one fixed spot, swapped when the chef changes (play: the awning front right of the cook; close view: the back wall). Habits use fixed colors, never the pale cord marker, which lit up reads pink. | `kitchen_chef` in `tools/char-variation.py` (`kitchen-chef-<id>-idle`); `apps/kitchen/public/js/chef-signs.js` (`buildChefSign`, called by `setChef` in `scene.js`) |

## Kitchen decor (Convent Kitchen)

| Trick | What it does | Where |
|---|---|---|
| **Decor per kitchen style, on what the camera sees** | A phone shows only a strip of back wall, the awning's front and the canopy's top, so each style puts a row of things along the canopy's top, a pattern on its front, hanging things under the awning, items on shelf and sills. Still blocks merge into two meshes; nothing is a light; nothing reaches the counter, stations, food or cook (`test/decor.test.js`). | `apps/kitchen/public/js/decor*.js` |
| **View painted on the window glass** | Flat unlit rects (sky, hills, snow, a barn, fireworks…) between the glass and the window bars, so there is no "outside" to build; snow, leaves, stars, a bird, a butterfly move over it. | `paint`, `falling`, `twinkle`, `bird`, `flutter` in `decor-props.js` |
| **Swinging hung things, steam, flicker, a cat's tail** | A prop with `move` is real blocks on a pivot at its hook; steam is three growing, fading puffs. | `pen`, `hangPot`, `steam`, `fire`, `cat` in `decor-props.js` |

## Table decor (Saints Match)
| Trick | What it does | Where |
|---|---|---|
| **Decor in the free margins of a 2D screen** | A second small three.js canvas (orthographic, in screen pixels, behind the HUD and cards, `pointer-events: none`) measures the free rectangles round the board (margins, bands above and below) and each table places voxel props in them. A prop that does not fit shrinks, then vanishes, so a 4-pair board gets a rich table and a big 8-pair board a light one. It never sits under or over a card (`test/decor.test.js`). | `apps/match/public/js/decor.js` (`measure`, `regionsFrom`), `decor-kit.js` (`piece`, `t: "auto"`) |
| **Shaded voxels without lights** | Each face's brightness (top lighter, sides darker) is baked into vertex colors, props are tilted a little (about 24° down, 22° sideways, toward the board), so unlit materials still look like his voxels. | `FACES`/`SHADE` in `decor-kit.js` |
| **Pausing and sparing** | Draws at 24 fps, stops when the tab is hidden, draws one still frame with reduced motion; specks (snow, petals, sparks) only drift inside the free regions and fade at their ends. | `mountDecor`, `drift`, `glow` |
| **Wreath candles by the week** | The Advent wreath lights one more candle each week (three, with the pink one, out of season). | `adventWeek` in `season.js` |

## Card backs (Saints Match)
| Trick | What it does | Where |
|---|---|---|
| **One mask, one shader for twelve backs** | Each back is drawn twice by the same canvas code: in colour, and as a mask (red = gold or foil, green = twinkling or glowing). One small fragment shader reads the mask: foil glints that follow the tilt, water that wobbles the picture, stars that twinkle, a flickering candle, per-tile mosaic glints. No loops, two texture reads. | `card-backs.js` (`BACK_FX_FRAG`, `fx` modes), `card3d.js` |
| **Card-back preview** | One real card slab in the pop-up's own canvas: tilts, turns over to a saint's face, and turns back (still back with reduced motion). Same textures and shaders as the board. | `previewCardBack` in `card3d.js` |
| **A church at night** | `latin-church` with `night: true` is lit low and blue; `midnight-church` (kits/midnight-mass.js) adds the crib, two trees and the part `church.glory`, which brings warm light up at the Gloria. People in the pews stand on `pew1-a`…`pew3-f`. |
| **Several taps in one question** | `ask: { tap: [a.thing, b.thing, b.thing], each: [{ light: … }, …], gap: 1.7 }`: the child taps one thing after another and each tap does its own cue (Theophany: the cross, then the water three times, `water-blessing` parts `lift`, `dip1`…`dip3`). Just watching, the taps happen by themselves `gap` apart. |

## Road decor (Procession!)
| Trick | What it does | Where |
|---|---|---|
| **Road tiles that scroll** | Each stage's roadside is drawn once into 5 tiles of 48 (two merged meshes each: lit, and self-lit for windows and lanterns) and the tiles ride the road and wrap round. A phone shows only the tarmac, so the stage is also the tarmac (flat pavers 0.04 high: cobbles, market bricks, bridge slabs), what hangs over it (arch, bunting, lanterns, an iron arch) and the verge by the curb. | `decor.js`, `decor-stages.js`, `decor-kit.js` |
| **Haze pushed back** | While decor shows, the fog starts further away (and is put back on dispose), so the roadside is crisp up the road instead of washing out. | `FOG` in `decor.js` |
| **Rules of the road** | Tarmac (|x| < 30.2): only flat patches or things 16+ up. The lamp hazards' strip (x 33.2 to 36): nothing under 16. Banner things around the column stay x ±11.7, z -3 to 27, never in front of it. `npm test` checks every block. | `decor-props.js`, `test/decor.test.js` |
| **Banner brings things** | Each of the 22 banners adds, by its id: things on the verge and over the road, things the procession carries (canopy, float with a statue, lanterns, palms, icon, boat on poles, lambs and birds beside it), and falling bits. An open canopy frame, so the priest isn't hidden from above. | `decor-banners.js` |
| **Falling bits in one draw** | Petals, snow, confetti, leaves, embers, wind streaks, shavings: one `InstancedMesh` of at most 60 unlit cubes, per-instance colors, wrapped round a box over the road. None with reduced motion. | `fx` in `decor.js` |
| **Picker tile baked from the banner** | A small SVG (data URL) of the real banner style (cloth, trim, emblem, finial) with its falling bits, made from the same data as the game. | `flair-img.js` |
| **Seasonal banners** | Christmas, Easter, Advent and Lent open by themselves in their season (`season()` in the item) and can be earned for keeps; the Advent wreath is lit by the week (`adventWeek`). | `season.js`, `flair.js` |

## Tower and bell looks (Bell Tower)

| Trick | What it does | Where |
|---|---|---|
| **A look dresses a tower without changing it** | The look is a palette laid over the floor's own tower (same shape, same window), a sky in CSS, and extra voxels put into the same grid before it is merged into one mesh; it adds no lights. | `styledTake`, `dressScene` in `apps/belltower/public/js/tower-styles.js` |
| **Decor that can never cover the game** | Every extra voxel is tested by where it lands on the screen; none may fall on the window (lanes, ropes, ringer), the belfry's openings, the clock face or the ringer's balcony. | `isClear` in `tower-dress.js` |
| **Swap a fixed color for another** | Every shade of the town's tree green is found and swapped (blossom, autumn, snow). | `trees()` in `tower-dress.js` |
| **Snow on whatever has an open top** | The highest voxel of each column is whitened, so the roof, the parapet and the houses all get snow with one pass. | `snow()` in `tower-dress.js` |
| **Two slices in one picture** | The picker's tower close-up draws the same scene twice with two cameras into two halves of one canvas (roof on top, door below) and leaves the long window out. | `previewTower` in `style-preview.js` |
| **A bell's paint, band kept** | A bell look repaints a bell's body (patina, flowers, ribbon, cross) but never its note-color band; a thin dark line above and below keeps the band readable on any color. | `bellGridFor` in `bell-styles.js` |
| **Worn things follow every frame (Mass Usher)** | An outfit's capes, epaulets, sashes, hats and veils are boxes placed from each frame's own shoulders (`fitOf`): the same list is drawn on every frame in play and baked into the outfit pictures. A model's own pin sits on the shoulder row of every frame (the body bobs: the head drops a voxel), never at a fixed height. | `outfit-pieces.js`, `usher_variant` in `tools/char-variation.py`, `test/pins.test.js` |
