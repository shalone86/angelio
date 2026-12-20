# Bug sweep: hub Worker, app Workers, Studio, deploy (read-only review, Dec 20 2026)

Status: review only, nothing fixed. Ranked most harmful first. Auth, path handling, SQL and CORS checked: no hole found (see "Looked at").
Note: the admin key secret is `ADMIN_KEY` (header `x-admin-key`), not `ANGELIO_ADMIN_KEY` (that is only the Mac `.env` name).

## 1. A 409 "reload to get the newest" wipes his unsaved Studio edits · `hub/public/studio/studio.js:54` (same in `reading.js:50`, `fluency.js:52`)
- Scenario: he has the Studio open with edits. Meanwhile the Lesson Studio's "Approve and send" (`workshop/scripts/send-to-angelio.mjs:97`) or a second tab saves the library, so the etag moves. His Save gets 409 "Reload to get the newest one." He reloads. `load()` finds the draft's `base` differs from the new `version` and deletes it: `else if (d && d.base !== version) localStorage.removeItem(DRAFT);`. All his unsaved work is gone, with no offer to keep or merge it.
- Why sure: the 409 message tells him to reload, and the load path above removes the only copy (the draft in localStorage). Not run (browser code).
- Confidence: LIKELY (from reading). Severity: HIGH (lost content edits).
- Fix: on a base mismatch keep the draft (or copy it to `DRAFT:stale`), and offer "keep my changes on top of the newest" or at least a download.

## 2. `workflow_dispatch` deploys production from any branch · `.github/workflows/deploy.yml:8-10,22`
- Scenario: Actions → Run workflow → pick an old or experimental branch → tests pass on that branch → every app and the hub deploy it live, overwriting main's deploy. There is no `github.ref == 'refs/heads/main'` guard, and the secrets are available.
- Why sure: `on: workflow_dispatch:` has no branch filter, and the job `if:` only tests the commit message.
- Confidence: LIKELY. Severity: MEDIUM (needs him or a collaborator to click, but it is a one-click rollback of the live site).
- Fix: add `github.ref == 'refs/heads/main' &&` to the job `if`.

## 3. Studio-backup commits can cancel a real commit's pending deploy · `.github/workflows/deploy.yml:12-14,21`
- Scenario: a deploy is running (30 min max). He pushes commit A, so its run is queued as pending. The nightly or "Back up now" backup then pushes `Studio backup: …` commits. The backup writes up to ~25 separate commits (15 drawings, 10 sounds, plus the library), each its own push and workflow run. A concurrency group keeps only the newest pending run, and that decision is made before the job `if:` skips the run. The backup's no-op run replaces A's pending run, so A is never deployed until the next push.
- Why sure: `concurrency: group: deploy-production, cancel-in-progress: false` is workflow-level, and the skip is a job-level `if` (line 21). I did not run GitHub Actions.
- Confidence: POSSIBLE (GitHub semantics from memory; narrow timing window). Severity: MEDIUM (a pushed fix silently doesn't go live).
- Fix: group the backup commits separately, e.g. `group: ${{ startsWith(github.event.head_commit.message,'Studio backup:') && format('skip-{0}', github.run_id) || 'deploy-production' }}`.

## 4. Candle Rack and Diorama saves are last-write-wins, and an empty or failed load can wipe everything · `hub/worker/studio.js:204-229`, `hub/public/studio/candles/candles.js:121`
- Scenario (a): the Candle Rack page does `try { edits = await (await fetch("/api/candles/layout")).json(); } catch { edits = {}; }`. If the load fails (offline blip, or an error JSON), `edits` is `{}`. A later Save posts `{layout:{}}` and the live layout is replaced by `{}`, so the game loses all his placements. The old copy goes to history, but nothing restores it.
- Scenario (b): `POST /diorama` with a body lacking `scenes` replaces all scenes with `[]`. `cleanDioramaScenes` also silently drops any scene `cleanScene` rejects, so one invalid scene disappears from the live file on the next save.
- Neither route takes a `base` version like the watch/reading/fluency docs do, so two tabs overwrite each other.
- RAN `/tmp/claude-0/s/974614714592/scratchpad/sweep-server/wipe.mjs`: `POST /diorama {}` → 200, file becomes `{"scenes":[],"saved":…}`; `POST /candles {}` → 200, file becomes `{}`.
- Confidence: CONFIRMED (server side); the client trigger in (a) is LIKELY. Severity: MEDIUM.
- Fix: reject a `scenes`/`layout` that is missing or not an array/object (400), refuse to save an empty list over a non-empty one unless `{confirmEmpty:true}`, and use R2 `onlyIf etagMatches` plus a `base` param like `/watch`.

## 5. Watch/reading/fluency save: the version check is optional and not atomic · `hub/worker/studio.js:138-146`
- Scenario: `if (q("base") && q("base") !== cur.version)` means a POST with no `base` always overwrites. Even with `base`, the read (`current()`) and the write (`put` with no `onlyIf`) are separate steps. Two saves inside the same second (the Lesson Studio's send plus a Studio tab) both pass and the second silently discards the first (only its history copy survives).
- Why sure: quoted line, and `put(doc.live, …)` has no `onlyIf` (compare `writeArt`, line ~85, which does it right).
- Confidence: LIKELY. Severity: MEDIUM-LOW (small window; history kept).
- Fix: require `base` (400 without it) and `put(..., { onlyIf: { etagMatches: base } })`, mapping a null result to 409. Use `onlyIf` with `cur.version === "app"` meaning "must not exist".

## 6. Stripe subscription events silently undo a manual revoke · `hub/worker/stripe.js:96-98`
- Scenario: he revokes a family code in `/admin/` (`revoked: true`). Later Stripe sends `customer.subscription.updated` with `status: "active"` (any renewal or card update). `on` is true, so `rec.revoked = off` sets it back to `false` and the code works again.
- Why sure: the quoted lines write `rec.revoked = off` whenever `on || off`, ignoring any admin-set flag. Not run.
- Confidence: LIKELY. Severity: LOW-MEDIUM (paying subscribers only, but a revoke that stops sticking is a surprise).
- Fix: keep a separate `rec.adminRevoked`, or only flip `revoked` on the Stripe transitions that change it and never clear a manual one.

## 7. Voice index lost updates (shared `clips:index`) · `hub/worker/voices.js:51-56,59-64`
- Scenario: every recording read-modify-writes the single KV JSON `clips:index`. Two people recording at once (Grandma on her link while Dad records sounds at `/admin/sounds`, or any two link holders) can each overwrite the other's index update. The loser's WAV is in KV but not in the index, so it is never offered to kids and never backed up. A deleted clip can also be re-added.
- Why sure: `putClip` and `deleteClip` both do `clipIndex(kv)` → mutate → `kv.put("clips:index", …)` with no lock. KV has no compare-and-swap.
- Confidence: LIKELY from reading. Severity: LOW-MEDIUM.
- Fix: store each clip's version as its own KV key (or metadata on `clip:<set>:<id>`) and build the index with a `list`.

## 8. Vox upload/delete: file changes even when the art document write is rejected · `hub/worker/studio.js:262-276,296-304`
- Scenario: `POST /art/vox` overwrites `content/art/vox/<slug>.vox` first and calls `writeArt` afterward. If another studio saved between (409), the model file is already replaced but `art.voxels[slug].saved` is stale, so the games' `?v=` URLs are unchanged and the backup (keyed on `saved`) never re-sends the new bytes. `POST /art/vox-delete` deletes the file first and has the same issue: the entry stays listed but the file is gone.
- Why sure: order of statements in the quoted lines. Not run.
- Confidence: LIKELY. Severity: LOW.
- Fix: write the art doc (reserve the version) first, or on 409 roll back the file; return the 409 before touching R2.

## 9. Backup can stall on missing files · `hub/worker/studio.js` backup section (sounds `if (!wav) continue;`, vox `if (!obj) continue;`)
- Scenario: an index entry whose KV clip (or an art entry whose R2 vox) no longer exists is skipped but never marked done. Once ≥10 such entries are first in `todo.slice(0, SOUND_BATCH)`, every run does nothing new: `soundsLeft` stays > 0 and "Back up now" loops 60 rounds. Item 7's race can create such entries.
- Confidence: POSSIBLE. Severity: LOW.
- Fix: mark missing items done (`done[k] = {v, sha: null}`) so the batch moves on.

## 10. One corrupt document blocks the whole nightly backup · `hub/worker/studio.js` step 1 (`await obj.json()`)
- Scenario: if any of library/lessons/fluency in R2 fails to parse, `obj.json()` throws inside the shared try. The catch returns `ok:false`, so drawings, lead sheets and sounds are not backed up that night (and the failure only shows in `console.log`).
- Confidence: POSSIBLE. Severity: LOW.
- Fix: wrap each document's backup in its own try and collect errors in `out.notes`.

## 11. `putFile` retries forever on a persistent 422 · `hub/worker/studio.js` (`if (r.status === 409 || r.status === 422) return putFile(...)`)
- Scenario: a 422 that is not a stale sha (bad content, path rejected) recurses without a limit, spending subrequests until the Worker's limit stops it and reporting a vague error.
- Confidence: POSSIBLE. Severity: LOW.
- Fix: retry once, then throw.

## 12. Public, unauthenticated TTS can be used to burn the daily voice budget · `apps/*/worker/index.js` (`tts`), `apps/watch/worker/index.js:60`
- Scenario: `GET /api/tts?text=<anything ≤300 chars>` needs no code; anyone can request 3000 new clips (or 15000 characters) per day, after which every app answers "voice is resting" for all kids until midnight UTC. The caps are checked before the call but charged after (`ctx.waitUntil`), so concurrent requests overshoot the caps.
- Confidence: LIKELY (by design, but trivially triggered). Severity: LOW.
- Fix: optional: require the app's own referer/`x-angelio-code` for new (uncached) clips, or charge before the AI call.

## 13. `decodeURIComponent` on user input can throw an uncaught 500 · `apps/watch/worker/index.js:112`, `hub/worker/sync.js:47`, `hub/worker/move.js:82`
- Scenario: `/media/%E0%A4%A` (watch) throws `URIError` outside any try; the hub paths are caught by the outer `.catch` and return 500 instead of a friendly 404.
- Confidence: LIKELY. Severity: LOW (error noise, not data loss).
- Fix: wrap in try, return 404.

## 14. Error text of internal exceptions is returned to the public · `hub/worker/index.js:57-59`, app workers' catch blocks
- Scenario: any thrown error on public `/api/*` routes (including `/api/stripe/*`) returns `{ error: String(e.message) }` (e.g. "Stripe said 401", "GitHub said …"). It leaks internals and tells attackers which upstream is failing; no secret values were found in these messages.
- Confidence: LIKELY. Severity: LOW.
- Fix: return a generic message to the client and keep `console.error(e)`.

## Looked at (no bug found unless listed above)
- `hub/worker/index.js` (all routes, admin gate: SHA-256 compare, wrong-key delay; every write route sits behind `/api/admin/`; no CORS headers on admin routes, so other sites cannot write; `/models/` and `/media/` key checks), `studio.js` (all routes, history keys, upload key regex, vox/art validation `checkDrawing`/`readVox`), `sync.js` + `public/js/sync-merge.js` (D1 statements are all parameterized; id is a SHA-256 of the code; rate limits; merge is a join; a stored code can't be read without the code), `move.js`, `codes.js`, `stripe.js` (signature check and replay window), `voices.js`, `images.js` (the fetch-image pass-through rejects non-https, IP literals, odd ports, bad redirects; admin only), `hub/migrations/0001_sync.sql`.
- Watch Worker (`apps/watch/worker/index.js`: media Range, `content/` block, library caching), the shared app Worker template (same file in 15+ apps; diffed the variants), Articulate's Worker (speech gate, `REQUIRE_CODE` true in its wrangler), `moved.js`, `loud.js`.
- Studio client: `studio.js`, `reading.js`, `fluency.js` save/409/draft flow, `draw/draw.js` post helpers, `diorama.js`, `candles.js`.
- `.github/workflows/deploy.yml`, `tools/deploy.mjs`, `tools/each.mjs`, `tools/kit-sync.mjs`, `tools/lesson3d-sync.mjs`, `workshop/scripts/art-sync.mjs`.
- Ran: `cd hub && node --test test/*.test.js` → 442 pass; `node tools/each.mjs` → all 24 pass; my script `/tmp/claude-0/s/974614714592/scratchpad/sweep-server/wipe.mjs` (finding 4).

## Not looked at
- Browser-side kit (`kit/`), apps' client code, `hub/public/studio/draw/pixels.js` (1500 lines), `song3d.js`, `jesse.js`, `assets` page, `byzantine-church.html`.
- `tools/offline-assets.mjs`, `vox-stickers.mjs`, `garden-vox.mjs`, `char-variation.py`, `emoji-check.mjs`, `asset-list.mjs`; `workshop/` server code other than `art-sync.mjs`.
- Real Cloudflare behaviour (R2 `onlyIf`, KV consistency, D1), GitHub Actions concurrency semantics, the live site, and secrets (none read).
