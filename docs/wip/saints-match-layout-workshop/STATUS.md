# Saints Match Layout & UX Workshop

- **Status:** Interactive workshop comparing 4 Mobile + Desktop layout fixes alongside tighter 3D card camera framing, Meet-the-Six 5s auto-start countdown, and a 3.5s idle `👆` pointer finger.
- **Root causes fixed:**
  1. `body.match-game` had `0px` height because `.match-play` is `position: fixed; inset: 0`, collapsing the radial parchment gradient into Chrome/Brave's `#121212` dark canvas. Painting the stage background directly on `.match-play` fixes both Light and Dark OS themes.
  2. `.board` lacked `min-height: 0` on its `1fr` grid track and stacked Wave 1 (`4 pairs`) into 2×4 tall rows with `max-height: 145px` that overflowed mobile viewports vertically. Locking row heights (`grid-template-rows: repeat(rows, minmax(0, 1fr))`) and centering `.board` guarantees zero clipping across 8, 12, and 16 cards.
  3. Three.js `CardStage3D` used fixed `z = 5.25` regardless of slot aspect ratio, making 3D cards shrink to ~68% of their cell on desktop and leaving huge gaps. Fitting `cam.z` dynamically fills ~92% of each card slot.
- **Verify:** `node /Users/shalone/.gemini/antigravity/scratch/saints-match-layout-workshop/server.mjs` (`http://127.0.0.1:4192/`).
- **Next step:** Pick one of the 4 options (or mix features) to wire into `apps/match/`.
