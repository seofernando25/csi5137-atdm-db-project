# Decisions log

Append-only. One entry per decision: date, decision, reason, and what it overrides.
Entries already decided before the build started are marked *(pre-build)*.

- *(2026-12-06)* **Package manager is bun, not npm.** All `npm run X` commands in
  `presentation/theater/package.json`, `playwright.config.ts`, tools, `TASK.md` and
  the theater skills are now `bun run X`; `npm ci` / `npm install` are `bun install`;
  the lockfile is `bun.lock` (`package-lock.json` deleted). Pinned versions unchanged
  (verified: gsap 3.15.1, vite 8.4.1, playwright 1.65.2, etc.). Reason: user request.
  Overrides the engine skill's "`npm scripts`" block and the resume skill's install
  step.

- *(pre-build, 2026-12-05)* **Zero cuts overrides the grammar's "cut" wording.**
  `03_visual_grammar.md` says red "arrives by cut" and the Q&A returns "with a hard
  cut". On this stage those become the continuous equivalents in the choreography
  skill's cut translation table (red = an ink bleed of about 220 ms; returns = fast
  camera travel). The meaning, "this is a fact, not a flourish", is kept through speed
  and the absence of any easing flourish.
- *(pre-build)* **No audio.** The site is muted by design: the talk is given live, and
  the film mode is meant to be watched muted.
- *(pre-build)* **The S14 demo is a printed replay** of `results/radar_110125.txt`
  inside the stage. A live terminal can't be part of a one-take stage.
- *(pre-build)* **The source of truth stays in `presentation/screenplay/`.** The site
  generates its manifest and captions from it, so script edits propagate. If the site
  needs something the script doesn't say, log it here.
- *(pre-build)* **Stack: Vite + TypeScript + GSAP**, with no UI framework. GSAP's
  timeline gives deterministic seeking, which the verification harness depends on. If
  any GSAP plugin isn't available in the installed version, use the hand-rolled
  fallbacks described in the engine skill and log it here.
- *(pre-build)* **State spine, after Dragology (Declarative Dragging).** Each beat is a
  pure, keyed stage state; the stage is `render(state)`; motion is derived from the diff
  between consecutive states plus per-craft recipes; hand-written GSAP only as
  flourishes that must start and end on the declared states. Reason: the user wants
  state shown visually and consistently, and this makes zero cuts structural (an
  undeclared birth or death fails the build), makes reverse and seek exact, and makes
  "same id = same object" checkable. **We don't depend on `dragology` itself**
  (npm 0.2.0, MIT): it's React-only, SVG-only with HTML as opaque components, pre-1.0,
  and built for drags, not an 18-minute seekable timeline. We implement the idea on our
  stack and credit it in the README.
- *(pre-build)* **Two drag islands (S13, S24)**, present mode only, each between two
  scripted beat states, each also reachable by click. S05 is a candidate pending the
  user's OK (it needs an extra stop inside Click 2). No island that would show a
  result missing from the evidence (e.g. the other serial order in S23/S24).
- *(2026-12-05)* **Stage scaling fix.** `#stage` is flex-centred, so `transform-origin` must be the centre, not `0 0`; the old origin only worked at exactly 1920×1080 (found with a 960×540 harness view). Cuts harness runs at 960×540, so this mattered for the detector.
- *(2026-12-05)* **Detectors proven on the bad fixture (Bun.WebView harness, webkit).**
  `SCENES=BAD EXPECT_BAD=1 bun run test:pops` caught: opacity 0→1 in one frame, display
  none/inserted (`removed`/`inserted`), 300 px teleport (`moved 300px`). `SCENES=BAD
  EXPECT_BAD=1 bun run test:cuts` caught the full-frame swap (`invert(1)` on `#world`) at
  38.32 s and 38.50 s (tile 99 %, global 5.7 %; the global % is small because most of the frame is
  flat paper, so the per-tile limit is what catches it). The crossfade sin passes pops, as
  designed; the screenshot review catches it. Two fixes were needed *in the fixture or
  stage, not the thresholds*: the fixture looked up DOM at build time (now proxy tweens),
  and its background swap hid under the world's paper (now a filter). The stage origin bug
  (see above) had made the 960×540 cut run look at a corner only. Cuts quick mode now also
  samples ±0.5 s around each beat's begin. The fixture and its `?bad=1` hook were deleted.
- *(2026-12-05)* **Playwright is gone; the harness is Bun.WebView** (`tools/harness/*.ts`, default
  backend webkit, `BACKEND=chrome` optional; user decision: faster screenshot iteration).
  `tests/`, `playwright.config.ts`, `@playwright/test` and `tsx` were removed; the skills were
  patched to say `bun tools/harness/*.ts`. `waitReady` waits for the stage fade-in to reach
  opacity 1 exactly (it sampled mid-fade at >0.95, giving false opacity diffs).
- *(2026-12-05)* **Perf budget is main-thread cost, not wall-clock frame delta.** The headless
  Bun.WebView host pins rAF to 30 Hz on both backends (p50 33 ms, measured), so the "p95 < 20 ms"
  rule can't be evaluated there and the old rAF loop could never finish. `perf` now measures
  seek + forced layout per 1/60 s step over the range: budget p95 < 8 ms, max < 25 ms
  (`performance.now()` is 1 ms-resolution in WebKit; DEMO measured p95 0 ms, max 1 ms). Real 60 fps
  on the presenter's machine is still unverified; say so in the final report.

- 2026-12-05: First beat of the show now transitions from an empty state (timeline.ts) and load renders `renderStart` (born nodes at recipe start); `render(state, like)` keeps rest-side index. pops.js anchors only on settled beats. Needed because the manifest gives S01 a single beat.

- 2026-12-05 (S02): Engine changes. (1) Carried persists: a persisting node whose world delta equals the camera delta (same scale) reuses the camera's start/duration/ease so it holds still on screen (transition.ts). (2) Sheet slide births start ±2000/±1200 px off-frame (recipes.ts `enterStart`) and slide takes 1.4 s power2.out: the earlier 0.7 s throw moved 142 px per sample and tripped the pop detector, so the motion was slowed, not the threshold. (3) Strokes: `#svg-layer` sits after `#html-layer` with z-index 50, paths use `stroke: currentColor`, transforms are CSS `style.transform` with origin 0 0 (SVG attribute transforms reject px units).

- 2026-12-05 (S03): The title slide lives on empty paper right of folio A (camera travels there in c3 and back in c4) instead of a covering sheet, because strokes sit in the SVG layer above all HTML and would show through a sheet. Names are A/B/C stand-ins without a literal data-todo (it would fail every suite run); tracked in STATE.md questions.

- 2026-12-05 (S04/M1): demo.ts removed from the scene list and deleted; the DEMO/BAD region stays in world.ts for the detector-proving fixture. Pencil/crane/tab/clock are plain line paths (tab reads as a folder; acceptable). `rebuilt in Docker · MySQL 8.0.32` is prose from the script (not an evidence string).

## 2026-12-05 — S05 folding; text swaps now render
- `render.ts` never called `setNodeText`, so any text change between beats was silently ignored (S05.c1 kept showing `60 × 60 × 24`). `applyNode` now compares the resolved text with what is shown and swaps it.
- `transition.ts` `mixNode`: when a persisting node's text changes (a declared `morph`), the text swaps at p=0.5 with an ink dip (1 → 0.08 → 1), and `x` swaps with the text so the glyph centre holds still. The pop detector measured a 315 px centre jump from the width change (12 glyphs → 5 at 90 px each), and re-anchoring fixed it. No thresholds changed.
- S05 c1 adds `x += 315` to `fold.expr` to keep that centre. c2 layout: piece y 420, box 360 wide at x 730, arrow `V60`, value at y 600.
- S06: S05.c2 now declares `dies` on every `q.*` node (grey piece becomes `row.expr`); S06 is a single beat of typed expression, row bars with results, and a lookup box dropping into a gap. S06's own nodes still need `dies` declared once S07 is written.
- S07: the two IN fragments use the screenplay's display forms (`FROM t0)`, `IN (1)`) via prose(); the repro file has `FROM t0 )` and `IN ((1))`. Same strings with whitespace/paren normalisation; `133` is ledger G12 (129 + 4). S06 now declares `dies` on its own nodes.
- M2 done. H1 starts in S08 (table persists and glides to the S08 centre); it completes when S09 carries it to folio B (M3). S08 declares dies on 45 and its line.

- S10: added 11 `ddl.err.*`/`ddl.sch.*` evidence fragments (substrings of results/ddlcheck_114904.txt, split per phrase so key phrases can be ink and the rest 20%). Error shown in three rows at size 32 (mono advance 0.6 em places the segments). Includes the database name `ddl114904_evolved_20260928191709_25627` verbatim. S09 non-carried nodes now declare `dies: unmake`.
