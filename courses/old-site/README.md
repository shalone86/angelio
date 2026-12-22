# Bringing the old site over (done once, Dec 22, 2026)

1. `node courses/old-site/fetch.mjs <folder>` downloads the old site's 216 public pages (not kept in git).
2. `node courses/old-site/import.cjs <folder>` reads them (as text only: their scripts never run).
3. `node courses/old-site/move-files.mjs` copies every `/content/…` file the pages use into the R2 bucket
   `courses-media` (done Dec 22: 322 files, 4.00 GB; `moved.txt` lists them; `--check` only counts). Nothing is deleted.

| | |
|---|---|
| Writes | `public/data/old/` (the words, as small blocks) and `urls.txt` (the 216 addresses) |
| Keeps | every lesson's wording; only the markup changes |
| Leaves out | sign-up boxes, membership buttons, the old side index, notes about AI (his rule): the "drawn by hand" line (2 lessons), the AI policy box (About), and the one sentence about AI in ten lessons' credit. The credit itself stays: "Written and narrated by Shalone Cason… Every quotation is checked word for word against its source." |
| Changes | Donate and Analytics are plain pages (no other site's frame); a picture or sound only on another site is a link |
| Fails | if the counts are not 114 / 53 / 4 / 30 topics (24 with lessons) / 111 quizzes, 460 questions / 1 blog quiz, 4 |

**Run it again and it replaces `public/data/old/`**: changes made there by hand are lost.
