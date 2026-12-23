# Lesson voices (his picks, by ear)

Each `<name>.wav` is the clip a lesson's voice is copied from (`voice: { speaker: "qwen:<name>" }` in lesson.yml);
`<name>.txt` holds the words it says. One host per series:

| Series | Speaker | Who |
|---|---|---|
| What We Believe | `qwen:storyteller` (speed 0.9) | the calm storyteller man |
| How We Worship / Celebrate | `qwen:presenter-woman` | the Warm woman (Dec 19); on screen the host is Mom in every lesson (his pick, Dec 22) |
| How We Live | `qwen:live` | a friendly dad voice; on screen the host is a monk (his pick, Dec 21) |
| How We Pray | `qwen:pray` (speed 0.9) | a gentle sister; on screen the host is an Eastern nun, `east-nun-idle` (his pick, Dec 22) |
| Church History | `qwen:history` | a wise grandfather |
| Male saints | `qwen:men-saints` | a deep narrator |
| Female saints | `qwen:women-saints` | a mellow grandmother |
| For Grown-Ups (catholiccourses.org) | `qwen:storyteller` (speed 0.9) | the calm storyteller man again (Dec 21: used for Confession; his to change once he has heard it) |
| People in the Saints stories | `qwen:jesus`, `saint-john-old`, `john-baptist`, `saint-andrew`, `saint-thomas`, `saint-peter` | new, Dec 22: he hears them in the first three drafts |
| More people in the Saints stories | `qwen:saint-james`, `saint-martha`, `mary-magdalene`, `king-herod`, `emperor` | new, Dec 23: he hears them in the James, Martha and Mary Magdalene drafts |

More than one person can talk in a lesson (`voice.cast` and a section's `voices:`; top of `three/voice.py`). His wish, Dec 22.

Not in use: `presenter-woman-first` (his first woman pick), `storyteller-lively` (too excited).
Before voicing a whole lesson in a new voice, let him hear it read real lesson lines, short and long.
After voicing: `node scripts/three-speech-check.mjs <course>/<lesson>` (Whisper listens to every line and lists the
ones where a word differs from the script).
