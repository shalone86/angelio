// How Procession's people step (pure maths, tested in test/gait.test.js).
// His walks are drawn at their own speed (fps on the Drawings page): 8-frame walks at 4 fps, 2-frame walks at 2 or 4 fps. The old code
// stepped every marcher the same distance per cycle whatever its frame count, so the 8-frame walks flipped about 10 frames a second
// and the 2-frame ones shuffled, all out of step. Now:
//  - the COLUMN marches to one beat: every marcher completes a whole walk cycle in the same time, so all the left feet come down
//    together (an 8-frame walk shows 5 frames a second, a 2-frame walk 1.25), and a lane change does not stop or speed the feet;
//  - anyone else on the road (the helper, wanderers) plays their walk at the speed he drew it;
//  - standing still is calm: at most IDLE_MAX frames a second.

/** The column's beat: whole walk cycles a second (two foot-falls each), one slow march. */
export const MARCH = 0.625;
/** Most frames a second a standing person flips (a 2-frame idle drawn at 4 fps bounced twice a second). */
export const IDLE_MAX = 1.4;
/** How far the drawn fps may be exceeded before it looks too fast (the test's tolerance). */
export const FAST_OK = 1.3;

/** The frame of an n-frame walk after `cycles` whole cycles (fractions count). */
export const frameAt = (cycles, n) => (n > 1 ? ((Math.floor(cycles * n) % n) + n) % n : 0);

/** Cycles a second of a walk drawn with `frames` frames at `fps`. */
export const drawnCycles = (fps, frames) => (frames > 0 ? (fps || 4) / frames : 0);

/** Frames a second the column's march shows a walk of `frames` frames. */
export const marchFps = (frames) => MARCH * frames;

/** Frames a second a standing person's idle plays: as drawn, but never busier than IDLE_MAX. */
export const idleFps = (fps) => Math.min(fps || 2, IDLE_MAX);

/** How far the column leans into a lane change: radians of yaw for how fast it slides sideways (units a second), either way. */
export const LEAN_MAX = 0.4;
export const leanFor = (slideSpeed) => Math.max(-LEAN_MAX, Math.min(LEAN_MAX, slideSpeed * 0.012));
