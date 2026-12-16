# Diorama poses: one file per body

Draw every pose of one body in **one .vox file**, as animation frames. The game picks each pose by its frame number.

| Frame (as MagicaVoxel counts, from 0) | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Pose** | stand | idle | walk | walk | kneel | sit | wave | reach | peek | hold wide | hold close | hold one hand |

- **File name:** `<body>-poses`, for example `child-poses`. Upload it on the Studio's Drawings page (group **Voxel Diorama: poses**).
- **Not drawn yet:** leave the frame empty, or let it repeat the frame before it (MagicaVoxel does that when a frame has no keyframe). The game keeps today's look for that pose.
- **Walk** takes two frames and plays them in turn. **Stand + idle** (0, 1) alternate in the 3D lessons. Every other pose is one frame.
- **Point:** no need to draw it: the 3D lessons use your reach arm with the feet still (draw frame 12 to change it).
- **Left-hand hold:** no need to draw it: the 3D lessons mirror the arm of hold one hand (cue `hold-left`). **Arm poses bob:** wave, reach and the holds play over the idle too.
- **Hold (9, 10, 11):** paint **one voxel #00FF00** where the hand is. The Diorama uses hold one hand (11). Held items sit on it. It's drawn in skin color, so paint it right on the hand.
- **One drawing, every outfit:** Parish Boy and Praying Boy are both the boy body, so one `child-poses` file poses both.

## Which files

| Body | File | Outfits on it |
|---|---|---|
| boy | `child-poses` | Parish Boy, Praying Boy |
| girl | `child-girl-poses` | Parish Girl, Praying Girl |
| dad | `man-beard-poses` | Parish Dad |
| mom | `woman-poses` | Parish Mom |
| grandfather | `grandfather-poses` | Grandfather |
| grandmother | `grandmother-poses` | Grandmother |
| priest | `priest-poses` | Sunday Priest, Blessing Priest |
| Eastern priest | `east-priest-poses` | Eastern Priest, Advent Priest |
| server | `server-poses` | Candle, Cross and Taper Servers |
| Eastern server | `east-server-poses` | Ripidion Server |

**Start with** wave, reach and peek for the boy, girl, dad and mom. Then hold.

## How a pose reaches a kid

- **Does:** a drawn pose becomes a Mystery Box prize for a body the kid owns ("The boy can wave now!"). Then the 🤸 Pose button on a placed figure steps through its poses.
- **Does:** a pose an outfit already has (Praying Boy kneels) comes free to every outfit on that body.
- **Doesn't:** no pose is ever made by the computer. Until his frame exists, the figure keeps its look.
- **Older files still work:** single-pose drawings like `child-kneel` or `server-candle-idle` are used when the poses file has no frame for that pose.
