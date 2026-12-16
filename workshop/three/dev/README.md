# 3D lesson check tools (dev only)

Quick scripts used while building the season lessons. They need the studio running (localhost:5178) and
Playwright (they `require` it from `/Users/shalone/quickstart/node_modules/playwright`; change the path if needed).

| script | does |
|---|---|
| `node collide.cjs <course/lesson> …` | who bumps into whom or into what, and when (`LessonPlayer.stage.collisions()`); aim for 0 |
| `node cues.cjs <course/lesson>` | each section's start–end time, and the camera cues |
| `LID=<course/lesson> OUT=<dir> node shot2.cjs <outRoot> '[["section",secondsIn,"name"]]'` | screenshots at those moments (seconds count from the section's start) |
| `node heldclip2.cjs <course/lesson> <section> '[secs]'` | is a held thing inside its holder's hand voxels? |
| `node ctshot.cjs <html> out1.png out2.png` | the church test page, wide then close |
