# Angelio on TV (his idea, Dec 26, 2026)

**Status:** idea only, looked up but nothing tried. He wants both Roku and Fire TV and has both to test on; he has a Roku account and an old app made on a free channel site (name not remembered; Roku's
own one, Direct Publisher, closed Jan 12, 2024). **Next step:** after 1.0, try the site in a TV's browser with a remote, then one lesson on a Roku.

**His idea:** a Roku app: the lessons, answering the quiz with the remote, and the vocation adventure.

| | Roku | Fire TV |
|---|---|---|
| Can it run angelio.org's lessons as they are? | Not that we found: apps are written in Roku's own language (BrightScript, SceneGraph) | Amazon supports web apps; its docs say 3D (WebGL) works on Fire TV but not on the Stick: test it |
| Lessons | Each made into video clips: play, stop at a question, pick with the remote, play the answer | The same lessons, if the 3D runs well |
| Work | A second app to build and look after | A wrapper, plus remote arrows moving the highlight (`kit/gamepad.js` already does it for controllers) |

- No clicking on a TV: arrows move a highlight, OK picks. So every choice is 2 to 4 big buttons.
- Trying it: a Roku in developer mode runs your own app at home. A beta app: up to 20 people, gone after 120 days. The store: Roku checks it first.
- The big job is turning about 100 click-alongs into clips by machine (the workshop would play each one and film it). Prove it on **one** lesson first.
- Not looked up yet: Roku's rules for children's apps, and any fees.

Sources: developer.roku.com (architecture, channel-publishing-guide, developer-setup, certification) and developer.amazon.com (getting-started-with-web-apps).
