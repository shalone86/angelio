# Angelio on TV (his idea, Dec 26, 2026)

**Status (Dec 26, 2026):** started. His picks: **Fire TV first**, then Roku, and both get the game **and the interactive lessons** ("I also want to work on getting interactive lessons on roku and fire tv").

| Step | What | Done when |
|---|---|---|
| 1 ✅ live (Dec 26) | Remote arrows and OK work in Which Way, Lord? and in the 3D lessons (on the site, so keyboards get it too) | a whole life and a whole lesson can be played with only arrows, OK and Back |
| 2 ⏳ round two (speed-up live Dec 26, Watch v220) | Try both on his Fire TV. Round one (Dec 26): slow to start, very low frame rate; picking answers was easy, he wants left and right only | he says the 3D runs smoothly |
| 3 ⏳ uploaded Dec 26, waiting for Amazon | Fire TV app around the site, in Amazon's app store (he asked: families must not need Silk instructions).  Below | it opens from his TV's home screen |
| 4 | Roku: **one** lesson made into video clips that stop at each question | he plays it on his Roku |
| 5 | Roku: the rest of the lessons, then the game | |

**How step 1 works:** `kit/gamepad.js` (`wireRemote`): on a TV the remote's keys drive every menu like a controller. 3D lessons: `remote()` in `workshop/three/player.js`. The game has its own (`which-way/main.js`).
Try it on any computer: add `?tv=1` to the address (`?tv=0` turns it off), then use only the arrows, Enter and Escape (Back).

**His Fire TV:** a TV with Fire TV built in (Dec 26, 2026), where Amazon says 3D (WebGL) works. **Still open:** whether it's smooth enough there; nothing else: it runs Fire OS 8 (the Android kind, not Vega), so the app in step 3 is an Android one.

**His first try, no app needed:** on the TV open the Silk browser, go to angelio.org/watch, and play one lesson and Which Way, Lord? Silk may show its own mouse pointer; the app in step 3 won't.

**Speed, after round one (Dec 26):** measured on a processor slowed 6 times, "Play" to first words went from 10.6 s to 3.3 s, and building a scene is 2.6 times quicker.
| What was slow | Now |
|---|---|
| Every person built every pose they know | only the poses they take in that scene (`uses`, core.js) |
| The whole lesson's voice was mixed before the first word | a section at a time (`piece`, player.js); the music comes after |
| Each point of a shadow looked at the map 36 times, at full HD | on a TV 4 times, 30 pictures a second, as sharp as it keeps up with (`pace`, core.js) |

**His numbers:** `angelio.org/watch/which-way?fps=1` shows a small box: pictures a second, building time, the TV's chip. A photo of it says what to fix next. **If it's still slow:** lessons on Fire TV become video clips too, like Roku (step 4).
**Round two (Dec 26):** "extremely fast", but "really low poly": it was 540 lines. Now it starts at 720 and climbs to full HD by itself.
**Silk always shows a mouse pointer** on his TV (no button to turn it off), so left and right only work in the real app (step 3).

**His idea:** a Roku app: the lessons, answering the quiz with the remote, and the vocation adventure.

| | Roku | Fire TV |
|---|---|---|
| Can it run angelio.org's lessons as they are? | Not that we found: apps are written in Roku's own language (BrightScript, SceneGraph) | Amazon supports web apps; its docs say 3D (WebGL) works on Fire TV but not on the Stick: test it |
| Lessons | Each made into video clips: play, stop at a question, pick with the remote, play the answer | The same lessons, if the 3D runs well |
| Work | A second app to build and look after | A wrapper, plus remote arrows moving the highlight (`kit/gamepad.js` already does it for controllers) |

## The Fire TV app (started Dec 26, 2026)

`tv/firetv/`: one full-screen page that opens angelio.org/watch/, with no address bar and no pointer. Build: `tv/firetv/build.sh` (needs Java and an Android SDK). Pictures: `node tools/firetv-pictures.mjs`.

| It does | It doesn't |
|---|---|
| Arrows and OK go straight to the site; the play button plays and pauses | Work without internet (a "No internet, press OK" page shows) |
| Back goes back; on the first page it closes the app | Open any other website |
| The Home button stops the voice and music | Need an update when the site changes |

**Onto his TV, no hidden menus** (Amazon's docs, read Dec 26): a free developer account; I give him the app file and the words to paste; he adds himself as a tester (Live App Testing); on the TV he installs Amazon's free **Appstore Beta Hub** and picks Angelio. It may take up to a day to show up (a 2023 staff post).

**Tried on an Android 11 pretend TV (Dec 27):** arrows, OK, play/pause, Back, Home, closing from the first page, the no-internet page. Not tried: the real site and 3D speed inside the app (no internet there); his TV will show it.

**Status (Dec 26, evening):** Test 1 is submitted to Live App Testing (up to 24 hours). Then he gets it from Appstore Beta Hub on his TV. What Amazon asked: `docs/wip/firetv-upload-handoff.md`.

| For the store | Known |
|---|---|
| Account | Free. A photo of his ID may be asked for. Bank and tax only for apps that earn money |
| Review | About 3 to 5 days |
| Pictures | 1280x720 icon, 512 and 114 icons (made: `tv/firetv/store/`), 3 to 10 screenshots 1920x1080, a 1920x1080 background |
| Rating | A questionnaire. Privacy page: angelio.org/privacy.html |
| **Watch out** | "We expect apps to provide users with an experience that goes beyond a simple website": the store words should say it is made for the remote and has 3D lessons that ask questions |

- Fire TV (Amazon's docs, read Dec 26, 2026): an app can simply open angelio.org (https). The remote sends Enter and arrow keys; Back is key code 4 (older, Android) or 27 (newer, Vega). Home and Menu can't be used.
  Trying it needs no store: Amazon's free "Web App Tester" app on his own TV. **Doubt:** "WebGL is supported on Fire TV, but not supported on the Fire TV stick", so a Stick may need the video-clip way, like Roku.
- No clicking on a TV: arrows move a highlight, OK picks. So every choice is 2 to 4 big buttons.
- Trying it: a Roku in developer mode runs your own app at home. A beta app: up to 20 people, gone after 120 days. The store: Roku checks it first.
- The big job is turning about 100 click-alongs into clips by machine (the workshop would play each one and film it). Prove it on **one** lesson first.
- Not looked up yet: Roku's rules for children's apps, and any fees.

Sources: developer.roku.com (architecture, channel-publishing-guide, developer-setup, certification) and developer.amazon.com (getting-started-with-web-apps).
