# Convent Kitchen

3D voxel cooking arcade game for Angelio (`angelio.org/kitchen/`). Intro: "The sisters are cooking the parish dinner tonight! Make each dish before the guests get hungry."

## Does
- 7 scaffolded stages (`30s` Cold Prep & Chopping, `60s` Butter & Drinks, Measure & Sauté, Dough & Baking, Food Processor, Roast & Braise) + **Endless Rush** (3 hearts).
- 18 saint-inspired recipes with 1-liner saint facts on serve, optional `+50` Kettle side drinks during cook timers, and 8 unlockable specialist chefs.
- A sister cooks on first play (Sister Teresa, `chefs.js`); a kid's saved pick stays. Picking a monk (`brothers: true`) changes the intro to "The brothers are cooking…".
- Washing hands before each round: two taps scrub soap bubbles on, the third tap's water washes them off, then a quick sparkling-clean screen (a tap skips it).
- Uses Shalone's `.vox` characters from `/api/art` and high-resolution procedural food voxels scaled down for the kitchen counter.

## Does not
- Cooking timers auto-finish safely by default for kids (turn on **Expert Timers** in Grown-ups or on the home card to enable burn risk).
- Never generates procedural people; unuploaded characters fall back cleanly to existing `.vox` models (`man-idle`, `server-idle`, etc.).
