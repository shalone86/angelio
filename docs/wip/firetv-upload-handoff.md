# Handoff: put Angelio on his Fire TV (Amazon test upload)

**Status (Dec 26, 2026, evening):** uploaded. **Test 1** (version 1) shows **"Test submitted"** in Live App Testing. Not on the public store. **Next step:** wait for Amazon (up to 24 hours for the first one), then he installs it on his TV (below).

**What Amazon asked or said**
| | Answer or meaning |
|---|---|
| Red banner: "Account Identity Verification Required for Appstore. Please complete identity verification to continue with your Appstore app submission." | It didn't stop the test from being submitted. If the test stalls, this is the first suspect. He does it himself (ID photo) |
| Wide TV icon, 1280x720 | `tv/firetv/store/tv-icon-1280x720.png` |
| Amazon DRM | No |
| Touch / works offline | No / no |
| "Your App file does not meet the minimum target API requirements" | Only 6 new tablets are left out, no TVs. Devices: 98 Fire TVs, no tablets, no cars |
| Content rating (he confirmed) | Cartoon violence moderate (tick its sub-box too); personal information yes; academic yes; the rest none or no |
| Export compliance | He certified it |
| Support contact | support@angelio.org, not his own email |

**Who you're helping:** Shalone (he/him). He has little time: do the clicking, ask only what's below, in a question box. Never send him to hidden TV menus or developer mode.

## Get the files (doesn't touch the branch he's on)

```
cd <the angelio folder> && git fetch origin claude/festive-bell-lc398m
mkdir -p ~/Downloads/angelio-firetv && for f in release/angelio-firetv.apk store/icon-512.png store/icon-114.png store/listing.md; do git show FETCH_HEAD:tv/firetv/$f > ~/Downloads/angelio-firetv/$(basename $f); done
```

## He does these himself

- Signing in, passwords, codes, ID photos, and accepting any Amazon agreement.
- Tells you the email of the Amazon account **his TV uses** (ask; don't write it in the repo).
- Says yes right before **Submit Test**.

## Steps (developer.amazon.com, Developer Console)

1. **Tools & Services > Tester Management > Add new testers**: his TV's email, new group `Family`. Show him the consent statement before ticking it. **Add**.
2. **My Apps > Add new app** (Android / Fire OS, not Vega). Title `Angelio`. **Save**.
3. Sidebar: **Live App Testing > Create new parallel test**, name `Test 1`.
4. Upload `angelio-firetv.apk` and fill in:

| Field | Answer |
|---|---|
| Supported devices | Fire TV only (no tablets) |
| Title / category / language | Angelio / Education / English (U.S.) |
| Icon | `icon-512.png`, `icon-114.png` if asked |
| Price / countries | leave the defaults (free, everywhere) |
| Tester group | Family |
| Content rating | see below, then show him before saving |
| Export compliance | the app has no encryption of its own, only the normal https of Android's web view. Read him the question and let him answer |

5. Show him the filled page, get his yes, **Submit Test**.
6. **Don't** press "Submit" for the public store or promote the test. That comes later, with his yes.

**Content rating, the facts (answer truthfully, he confirms):** academic: yes. Ads, gambling, location, chat between users, nudity, sex, drugs, profanity, intolerance: none. Violence: no fighting to play, but some saints' lessons tell of martyrs, and the Crucifixion is part of the Faith lessons: ask him about "violence" and "cartoon violence". Personal information: no accounts; a grown-up can choose to sync a child's first name and progress (angelio.org/privacy).

## Then, on his TV (may take up to a day)

TV's app store > search **Appstore Beta Hub** > install, open > **Beta Apps Not Installed** > Angelio > **Get**. If it isn't there, check that the tester email is the TV's account.

First things to look at on the TV: does it open, is a 3D lesson quick, do the arrows, OK and Back work, does Home stop the sound.

## When done

Write what happened (test status, anything Amazon asked) in **Status** above and in `docs/wip/tv-app.md`. If Amazon refuses the file, copy its exact words there. The app: `tv/firetv/`; a new build needs `versionCode` one higher in `AndroidManifest.xml`.

For the public store later: `tv/firetv/store/` (words, screenshots). Still needed: a 1920x1080 background, the privacy questionnaire, and one check: Amazon has rules about selling digital things outside its own payments, and angelio.org has family codes sold through Stripe.
