# 3D tricks: the master list

Every trick we use to make his voxel people and scenes move. **Read this before making a 3D lesson, scene or game.
Made a new one? Add a row here** (what it does, where the code is). His rule, Dec 18, 2026.

## People

| Trick | What it does | Where |
|---|---|---|
| **Turn or tilt only the head** | The top 4 layers (his heads are 4 high) go on a pivot at the neck. Tip it back to look up, bow it, or turn it left/right. The body never changes, so his model stays his. Turn the person a little sideways (about 0.9) so the tilt shows. Angels on Jacob's ladder look up going up and down coming down. | `castModel(cells, angel, { look: "up" \| "down" \| "left" \| "right" })` in `hub/public/js/jesse-play.js` |
| **Lying down** | Turn the standing model onto its back; drop hair below the head; let every column fall to the ground so nothing floats. | `lying()` in `tools/char-variation.py` |
| **Stand off the ground** | Raise a person (an angel on a ladder); they stay exactly where put. | scene cast `y` in `jesse-scenes.js` |
| **Step clear of props** | People move to the nearest free spot instead of standing inside a prop. `lies: true` keeps a sleeper where he's put. | `clearSpot()` in `jesse-play.js` |
| **Stand + idle bob** | Frames 0 and 1 of his poses file take turns. | `docs/diorama-poses.md` |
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
| **Little cube swarms** | Fish leaping, birds, sparkles, angels' light going up and down: many small glowing cubes, each on its own path. | `swarm()` / `effect()` in `jesse-play.js` |
| **Camera moves** | push, orbit, rise, pan, tilt (looks up at the sky, ground stays in view), ladder. | `storyCamera()` in `jesse-play.js` |
| **Cut away** | Jump from the classroom to a whole other place and back. | `workshop/three/README.md` |
