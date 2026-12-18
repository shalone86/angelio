# Keep clear: one walking module for everything (Dec 18, 2026)

**Status:** games done and tested (Candle Rack, Mass Usher, Monastery Porter on `kit/steer.js`; deacon's doors open in both
churches). Not on main yet (branch `claude/jolly-darwin-hrfflj`).
**Next step:** the 3D lessons (`workshop/three/core.js`): walks go round furniture by themselves and turn smoothly.
Then: Garden Givers, Procession, Convent Kitchen (they move people their own way; not switched yet).

His note: "characters spinning around each other or clipping into things, can we have site wide code that fixes this once
and for all?"

- `kit/steer.js` (master; `npm run kit-sync`): `stepAgents` (around people and walls), `routeAround` (the way round
  furniture), `turnToward` (the short way, never a snap), `planClashes` (check a scripted entrance in a test).
- A new game: give `stepAgents` its furniture as `walls`, turn models with `turnToward`, and test any scripted entrance
  with `planClashes`.
