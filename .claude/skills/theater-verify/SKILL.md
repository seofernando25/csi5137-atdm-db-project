---
name: theater-verify
description: Verification suite and Definition of Done for the "Should Not Matter" animated theater site in presentation/theater/ — typecheck, rule lint, verbatim-fact check, script/manifest check, DOM pop detector, pixel-diff cut detector, beat screenshot review checklist, and performance budget. Use after building or changing any scene, engine code, or data generator, before marking anything done in STATE.md, and when proving the detectors in M0.
---

# Theater verification

A scene is not done because it looks right once. It is done when every command below
is green for it **and its neighbours**, and you have looked at its beat screenshots.
Record each command's summary line in STATE.md → *Last verification numbers*.

## 1. Commands

| Command | What it checks | Fails when |
|---|---|---|
| `bun run typecheck` | `tsc --noEmit`, strict | any error |
| `bun run lint:rules` | `tools/lint-rules.mjs`, a grep over `src/**` (see §2) | any banned pattern |
| `bun run verify:facts` | every mono/evidence string is verbatim in its source | any mismatch, any `data-todo` |
| `bun run verify:script` | manifest vs screenplay | scene/click/speaker drift; durations ≠ 1,080 s |
| `bun run verify:states` | the state spine (§2a), static and in-browser | any undeclared birth/death, kind change, illegal role change, state disagreement, prose > 6 words |
| `bun run test:pops` | DOM pop detector (§3) | any pop |
| `bun run test:cuts` | pixel cut detector (§4) | any cut |
| `bun run review` | writes beat screenshots to `review/` | page error, or missing beat |
| `bun run perf` | frame-time budget and offline check (§6) | p95 ≥ 20 ms, or any non-local request |

`SCENES=S06,S07` limits the harness scripts to those scenes (from the first label of
the first to the last label of the last). `FULL=1` runs the whole timeline (slow: run it
in the background, and write STATE.md first).

## 2. Rule lint (`tools/lint-rules.mjs`)

Scan `src/**/*.{ts,css,html}` and `index.html`, excluding `src/data/` for the string
rules. Each rule prints `file:line rule` and the run exits 1 on any hit.

- `display\s*[:=]` or `\.style\.display` or `visibility` in anything except the
  one-time boot code in `main.ts` (mark that line `// lint-allow: boot`).
- `transition\s*:` in CSS (all motion goes through GSAP).
- `back\.|elastic|bounce` in ease strings; `steps(` outside the Typist recipe in `recipes.ts`.
- `Math\.random` anywhere; `Date\.now|performance\.now` outside `hooks.ts`,
  `timeline.ts` (S22 readout) and tests.
- `data-todo` anywhere (also caught by verify:facts).
- In `src/scenes/**`: a string literal passed as a node's `text` (mono text must be an
  `ev.*` reference; prose a script reference).
- In `src/scenes/**`: direct DOM access (`document.`, `querySelector`, `.style.`):
  scenes produce states and cues; only `render.ts`, `recipes.ts` and flourishes touch the
  DOM, and flourishes only through GSAP targets the engine hands them.
- `green|#0f0|#00ff00|rgb\(0,\s*128` colour names/values.
- The prose-word budget: each scene file's `data-prose` strings, split per beat as
  declared in its beat plan (`// prose@cK: …`), may total at most 6 words per beat
  (numbers and mono excluded).

## 2a. State checks (`tools/verify-states.ts`, `tests/states.spec.ts`)

Static, by building every beat state in order (no browser):

- Every id's first appearance has `born`; every last appearance before it leaves has
  `dies`; every `becomes` is paired with a `becomesFrom` in the next state.
- An id's `kind` never changes. A `text` change on a persisting id only with a `morph`
  cue. Role changes only `→ disagree` (with the bleed) and never between `ink` and
  `comparator`.
- Every `EvRef` resolves in `evidence.ts`; no `data-todo`.
- Visible prose words (serif/sans nodes with `reveal > 0` and `ink > 0.2`) ≤ 6 per beat.
- Beat labels equal the manifest's (scene start + each click).
- Every drag island's endpoints are labels of beat states that exist.

In the browser (`tests/states.spec.ts`), for each transition: seek to its first and last
frame and compare the DOM with `render(from)` / `render(to)` (positions within 0.5 px,
opacity within 0.01, same text). This is what keeps flourishes honest. Also: render each
beat directly and compare it with the timeline arriving at that beat (seek = render).

Output: `states: 141 beats, 140 transitions, 0 problems`.

## 3. Pop detector (`tests/pops.spec.ts`)

Runs in the page. Steps the master timeline in 1/60 s increments with
`__theater.seek(t)` over the selected range. At each step, for every element in
`#world` and `#chrome` with a non-zero bounding box, compute:

- **effective opacity** (product of opacities up the tree),
- **visible area** (the bounding rect intersected with the stage, times the clip-path
  visible fraction when a clip is set — read it from the `data-reveal` attribute that
  `render.ts` and the recipes keep updated),
- **centre position** in stage coordinates.

Compare with the previous step. A **pop** is:

- effective opacity changing by more than **0.25** in one step, unless the element is
  smaller than 24×24 px (carriage, caret);
- visible area going from < 2% to > 30% of its full size (or the reverse) in one step;
- the centre moving more than **120 px** in one step while the camera is not moving
  (camera moves are checked by the cut detector instead);
- an element present in one step and absent in the next (DOM insertion/removal of a
  visible node), or a computed `display`/`visibility` change.

Output: `pops: 0 in S06–S07 (21,600 frames)` or the first 10 offenders with label, time,
selector, and which rule.

Also run the timeline **in reverse** over the same range (present-mode ← must not pop
either).

## 4. Cut detector (`tests/cuts.spec.ts`)

Bun.WebView screenshots of the stage at 960×540 (half size) for consecutive 1/60 s
steps. Compare each pair with `pixelmatch` (threshold 0.1, antialiasing ignored).

- A **cut** is either > **12%** of all pixels changed between consecutive frames, or a
  single 120×120 tile with > **60%** of pixels changed.
- Quick mode (default) samples **pairs**: a pair of consecutive frames at every 0.25 s,
  plus every pair inside ±0.5 s of every label (beats are where cuts hide). `FULL=1`
  checks every pair.
- Output: `cuts: 0 in S06–S07 (pairs: 1,284, max global 3.1%, max tile 22%)`. Write the
  max values to STATE.md; if they creep toward the thresholds, look at that moment.
- On failure, save the two frames and the diff image to `test-results/cuts/` and
  open the diff with Read.

## 5. Scene Definition of Done

A scene row in STATE.md gets ☑ only when all of these hold:

1. `typecheck`, `lint:rules`, `verify:facts`, `verify:script`, `verify:states` green.
2. `SCENES=<prev>,<this>,<next-if-built> bun run test:pops` green, forward and reverse.
3. `SCENES=<prev>,<this> bun run test:cuts` green (quick mode).
4. `SCENES=<this> bun run review` produced one PNG per beat (scene start, each click,
   scene end), and **you opened every PNG with Read** and passed the checklist (§7).
5. Beat count equals the script's click count for that scene (+1 for the scene start).
6. The scene's film duration matches `manifest.json`, and present mode stops at every
   beat (check `__theater.labels()`).
7. The beat-plan comment at the top of the file is up to date.
8. STATE.md row updated (beats, ✓/numbers), committed.

9. If the scene has a drag island: drag it with `view.click`/mouse events in Bun.WebView to 25%, 50%, 75% and
   release on each side; the pop detector runs during the drag; the drop lands on a
   state-equal beat; reversing the pointer reverses the preview.

Milestone done = every scene in it ☑, plus `FULL=1` pops and cuts over the milestone's
range, run in the background.

## 6. Performance and offline (`tests/perf.spec.ts`)

- Play the selected range at 1× in real time in headless Chromium at 1920×1080 and
  collect rAF deltas. Pass: p95 < 20 ms, max < 50 ms (excluding the first second).
  Headless timing is noisy: a single failure → rerun once; two in a row is real.
- Against `bun run present` (the built `dist/`), record every request: anything not on
  `localhost:4173` fails. Fonts must load from `dist/`.

## 7. Screenshot review checklist (each beat PNG)

Open each PNG with Read. Write one line per beat into the scene's Notes column only if
something fails. Check:

- **Legible:** smallest text ≥ 28 px on the 1920×1080 stage; mono lines not clipped.
- **Prose:** ≤ 6 prose words visible.
- **One focal point:** you can say in four words what to look at.
- **Palette:** paper, ink, graphite; vermilion only on a disagreement; blue only on the
  comparator; no green.
- **Nothing half-made** at a beat (no half-drawn stroke or half-printed line at a hold,
  unless the script says so).
- **Continuity:** whatever is on stage was there in the previous beat or was visibly
  made during it (look at the previous PNG too).
- **Matches the script:** the *Screen* description in `04_script.md` for this beat.

The professor reads the slide in a glance; so should you. If you would not put this
frame in the talk, it isn't done.

## 8. Proving the detectors (M0)

Before any real scene, add `tests/fixtures/bad-scene.ts`, a scene that commits each sin
once: an element that appears via `opacity: 0 → 1` with `duration: 0`, a
`display: none` toggle, a 300 px teleport, a full-frame background swap in one frame, and
a crossfade between two different texts (should pass pops but is caught by the review
rule, so note that). Run `test:pops` and `test:cuts` against it: each sin must be caught
by the detector meant for it. Record the output in DECISIONS.md, then delete the fixture
and commit. If a sin isn't caught, fix the detector before going further. Never fix it by
changing the fixture.
