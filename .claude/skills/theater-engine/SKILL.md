---
name: theater-engine
description: Architecture and implementation manual for the "Should Not Matter" animated theater site in presentation/theater/ — project layout, the state-spine model (each beat is a pure keyed stage state; transitions are derived from state diffs, Dragology-style), drag islands, the stage/world/camera/timeline engine, the scene contract, generated data from the screenplay and evidence files, modes and input, determinism hooks for testing, performance, offline build, and GSAP plugin fallbacks. Use when scaffolding (M0), writing engine code, adding a scene module, or changing build/test plumbing.
---

# Theater engine

Read `theater-choreography` for *what* motion looks like. This skill covers *how* it is
built. Keep the engine small: the scenes are the product.

**The core idea (borrowed from Dragology / Declarative Dragging, declarative-dragging.github.io):
the picture is a pure function of state.** Every beat of the talk is a plain data object,
a *stage state*: which elements exist, keyed by a stable id, and their properties. The
stage at a beat is `render(state)`. The motion between two beats is not hand-written; the
engine derives it from the difference between the two states, keyed by id. So one id is
one object for the whole film (the `1` from S01 is still the same element when it turns
red in S15), states are inspectable and testable without playing anything, and reverse
playback lands exactly on the previous beat. Hand-written GSAP is still allowed, but
only *inside* a transition and it must start and end on the declared states.

## 1. Layout

```
presentation/theater/
  package.json          exact pinned versions, "type": "module", "private": true
  package-lock.json     committed
  tsconfig.json         strict, noUncheckedIndexedAccess, target ES2022
  vite.config.ts        base: './' (so dist/ opens from any folder)
  .gitignore            node_modules dist review test-results .vite
  index.html            <div id="viewport"><div id="stage"><div id="world"></div><div id="chrome"></div></div></div>
  README.md             (M7) for presenters: run, keys, modes, offline use
  TASK.md STATE.md DECISIONS.md
  src/
    main.ts             boot: fonts ready → build world → build timeline → apply URL state
    styles.css          palette vars, @font-face via @fontsource imports, no transitions
    engine/
      stage.ts          1920×1080 logical stage, scale-to-fit, letterbox in paper colour
      world.ts          the one sheet: folio regions, coordinates, layers
      camera.ts         camera state {x, y, scale, tilt} → transform on #world
      state.ts          StageState / Node types, ids, kinds, colour roles
      render.ts         render(state): pure; one DOM node per id, created once at boot
      interpolate.ts    lerp(a, b, t) between two states, per property
      diff.ts           diff(a, b) → persist / born / dies / becomes; throws on undeclared births or deaths
      recipes.ts        enter/exit/becomes recipes per craft (Printer, Pen, Setter, Sheet, Typist)
      transition.ts     buildTransition(a, b, cues) → gsap timeline from a diff + recipes + flourishes
      drag.ts           drag islands: between() / closest() over scripted states
      timeline.ts       master timeline, beat labels, holds, film/present control, travel
      input.ts          keys, clicks, URL state
      captions.ts       caption strip (its own small state, outside the stage spine) fed by captions.json
      chrome.ts         index / help / mode badge cards (slide-in paper)
      rng.ts            seeded PRNG (mulberry32); the only randomness allowed
      hooks.ts          window.__theater for tests
    scenes/
      index.ts          ordered list of scene modules
      s01-vote.ts … s26-one-answer.ts, qa-board.ts   (each exports its beat states + cues)
    data/               GENERATED — do not hand-edit (header comment says so)
      evidence.ts       verbatim strings with source path + line
      manifest.json     scenes, speakers, durations, beat counts
      captions.json     per-beat caption lines
  tools/
    extract-evidence.mjs   results/*.txt, repro/* → src/data/evidence.ts
    extract-script.mjs     04_script.md + 02_timing.md → manifest.json, captions.json
    lint-rules.mjs         grep-based rule lint (see theater-verify)
    verify-facts.mjs
    verify-script.mjs
    verify-states.ts       static checks over all beat states (see theater-verify)
  tests/
    states.spec.ts pops.spec.ts cuts.spec.ts review.spec.ts perf.spec.ts
    fixtures/bad-scene.ts  (M0 only; deleted once the detectors are proven)
```

## 2. Dependencies (pin exact versions; check the latest stable at install time)

- `gsap` (3.13+ ships every plugin free, including DrawSVG, MorphSVG, SplitText, Flip,
  CustomEase). Import plugins from `gsap/DrawSVGPlugin` etc. and `gsap.registerPlugin`.
  If any import fails, use the fallback in §9 and log it in DECISIONS.md.
- `immer` (writing each beat as a change to the previous state).
- `@fontsource/ibm-plex-mono`, `@fontsource/source-serif-4`, `@fontsource/ibm-plex-sans`
  (bundled, offline).
- Dev: `vite`, `typescript`, `pixelmatch`, `pngjs`,
  `vite-plugin-singlefile` (optional build), `tsx` (tools that import the TS scene modules).
- Nothing else without a DECISIONS.md entry. No UI framework.

`bun scripts`:

```json
{
  "dev": "vite",
  "gen": "node tools/extract-evidence.mjs && node tools/extract-script.mjs",
  "build": "bun run gen && tsc --noEmit && vite build",
  "build:single": "bun run gen && vite build --mode single",
  "present": "bun run build && vite preview --port 4173 --strictPort",
  "typecheck": "tsc --noEmit",
  "lint:rules": "node tools/lint-rules.mjs",
  "verify:facts": "node tools/verify-facts.mjs",
  "verify:script": "node tools/verify-script.mjs",
  "verify:states": "bun tools/verify-states.ts && bun tools/harness/states.ts",
  "test:pops": "bun tools/harness/pops.ts",
  "test:cuts": "bun tools/harness/cuts.ts",
  "review": "bun tools/harness/review.ts",
  "perf": "bun tools/harness/perf.ts",
  "verify": "bun run typecheck && bun run lint:rules && bun run verify:facts && bun run verify:script && bun run verify:states && bun run test:pops && bun run test:cuts"
}
```

Tests take a scene filter by env var: `SCENES=S06,S07 bun run test:pops`.

## 3. Stage, world, camera

- **Stage:** `#stage` is exactly 1920×1080 CSS px, `transform: scale(s)` with
  `s = min(innerWidth/1920, innerHeight/1080)`, centred. `#viewport` background is the
  paper colour, so the letterbox is paper, not black. Recompute on resize (no
  animation: that's the window, not the stage).
- **World:** one large absolutely positioned `#world` div containing an SVG layer and an
  HTML layer (HTML for text, SVG for strokes/shapes). Coordinates are world pixels.
  Folios (see choreography §5): A at x=0, B at x=2400, C at x=4800; each scene owns a
  1920×1080 region going down its folio, 1300 px apart. Q&A board below folio C.
  Put the region table in `world.ts` as data; scenes ask `region('S07')` for their
  origin and never hard-code absolute positions.
- **Camera:** state `{x, y, scale, tiltX}`; applied as
  `#world { transform: translate(960px,540px) rotateX(tilt) scale(s) translate(-x,-y) }`
  with `transform-origin: 0 0` and `perspective` on `#stage` only during S16.
  `camera.to(target, opts)` returns a tween for the master timeline; it never sets state
  directly except at boot.
- **Margin rail:** lives inside `#world` but its position is driven by the camera's
  `x/y` (an `onUpdate` that follows the camera), so it reads as part of the paper.
- **Chrome** (`#chrome`) sits above the world, outside the camera. Its cards slide in
  from the top edge. It is *not* on the master timeline: it has its own small tweens.

## 4. The state spine

```ts
type Craft = 'printer' | 'typist' | 'pen' | 'setter' | 'sheet';
type Kind  = 'mono' | 'serif' | 'sans' | 'number' | 'stroke' | 'icon' | 'sheet' | 'dots' | 'ghost';
type Role  = 'ink' | 'graphite' | 'comparator' | 'disagree';   // blue = comparator, vermilion = disagree

interface Node {
  kind: Kind;                    // fixed for the life of the id (verify:states)
  text?: EvRef | ProseRef;       // mono → EvRef into evidence.ts; serif/sans → ProseRef into the script
  x: number; y: number;          // world px (from region(...) helpers, never absolute literals)
  scale?: number; rot?: number; tilt?: number;
  reveal: number;                // 0..1: how much has been made (clip, dash, glyph count…)
  ink: number;                   // 0..1: 1 normal, 0.2 drained
  role: Role;
  layer?: number;
  born?: Birth;                  // required on the first state an id appears in
  dies?: Death;                  // required on the last state before it leaves
}
type Birth = { by: Craft; from?: 'left'|'right'|'top'|'bottom'|'crease' } | { becomesFrom: string };
type Death = { by: 'unmake' | 'carry'; to?: 'left'|'right'|'top'|'bottom' } | { becomes: string };

interface StageState {
  camera: { x: number; y: number; scale: number; tilt: number };
  nodes: Record<string, Node>;   // id → node; ids are kebab-case, globally unique, stable
}
```

Rules:

- **`render(state)` is pure** and idempotent. Every id that ever exists gets one DOM node at
  boot (from the union of all states); an id that isn't in a state is rendered at
  `reveal: 0` in its birth geometry, so nothing is ever inserted or removed from the DOM
  while the stage is visible. No `display`/`visibility`.
- **`interpolate(a, b, t)`** blends numbers per property and is what drags and seeks use.
  Text never interpolates character by character; a `text` change on a persisting id is
  only legal as a declared glyph morph (`cue: morph`), and otherwise `verify:states`
  fails.
- **`diff(a, b)`** classifies every id: *persist* (in both: tween the changed props),
  *born* (only in b: needs `born`), *dies* (only in a: needs `dies`), *becomes* (a death
  `{becomes: id}` paired with that id's birth `{becomesFrom}`). Anything undeclared is a
  build error, not a runtime pop. This is the zero-cut guarantee made structural.
- **Role changes** are restricted: `* → disagree` only through the red bleed recipe;
  `comparator` never changes to or from `ink` (choreography §4).
- **Recipes** (`recipes.ts`) turn a birth or death into motion per craft, with the
  durations and eases from choreography §7. A scene never writes an entrance by hand
  unless it is a flourish.
- **Mono text comes only from `evidence.ts`** (an `EvRef` carries `data-src`, e.g.
  `results/radar_110125.txt#L12`). Prose comes from the script (`data-prose`).

## 5. Scene contract

```ts
export interface Scene {
  id: `S${string}` | 'QA';
  speaker: 'A' | 'B' | 'C';
  filmDuration: number;               // seconds, from manifest.json (never typed by hand)
  beats: Beat[];                      // [scene start, Click 1, Click 2, …] from the script
}
interface Beat {
  label: string;                      // 'S07', 'S07.c1', …
  state: (prev: StageState, ctx: Ctx) => StageState;  // usually produce(prev, draft => …)
  cues?: Cue[];                       // ordering hints: which ids first, staggers, camera timing
  flourish?: (from: StageState, to: StageState, ctx: Ctx) => gsap.core.Timeline; // optional custom motion
  drag?: DragIsland;                  // optional, see §6a
  prose?: string;                     // the ≤ 6 visible prose words at this beat (checked)
}
```

- A beat's state is written **as a change to the previous beat's state** (use `immer`'s
  `produce`, or `structuredClone` + mutate). That is how continuity is guaranteed: the
  first beat of Snn starts from the last state of Sn−1, so carried objects (the H1 table,
  the filed `1`, the icon row) are simply ids that persist. There is no separate
  hand-off mechanism.
- `transition.ts` builds the motion between consecutive beat states from the diff plus
  recipes, orders it with `cues` (default order: deaths start, camera moves at 40% of
  them, births overlap per choreography §7's overlap rule), and inserts the `flourish`
  if there is one.
- **Flourishes** (S07 condense, S11 glyph morph + ghost, S17 pour, S22 real-time wait,
  S16 tilt) may use any GSAP, but the engine checks **state agreement** after building:
  at the transition's last frame the DOM must equal `render(to)` (within 0.5 px, 0.01
  opacity), and at its first frame `render(from)`. `tests/states.spec.ts` (part of
  `bun run verify:states`) checks this for every transition.
- Film timing: the transition motion goes at the start of each beat; `timeline.ts`
  stretches the hold after it so the scene fills `filmDuration`.
- The top of each scene file has the beat-plan comment (what is born, how; what dies,
  how; what persists and changes; camera; flourishes).

## 6. Master timeline, modes, travel

- One `gsap.timeline({ paused: true })` holds every scene in order, plus the Q&A beat.
  Total film duration = sum of `filmDuration` = 1,080 s (Q&A excluded).
- **Film mode:** `tl.play()`. Space/click toggle pause. Holds are just time.
- **Present mode:** the timeline runs from one beat label to the next with
  `tl.tweenFromTo(cur, next)` (or `tl.play()` with an `addPause` at each label).
  - Next (→, Space, PageDown, click): play to the next beat at 1×. If a move is already
    running, finish it at 3× speed first; never jump.
  - Previous (←, PageUp): `tl.reverse()` to the previous label at 1.5×. Reverse must look
    right: avoid `onComplete`-only side effects; any callback must be reversible.
  - Present mode skips the "dead" time between a beat's animation end and the next beat
    (film-only padding) by labelling `Snn.cK` at the *start* of the beat's motion and
    playing only to the end of that motion (`Snn.cK.end` label).
- **Travel (G index, Home, number keys on the Q&A board):** animate `tl.timeScale` so
  the trip takes `min(2.5 s, distance/1×)` of wall time; then restore 1×. This
  *plays* through everything in between, in either direction. Long trips are fine: at
  high timeScale the pops/cuts rules still hold because nothing is skipped.
  - Exception: real-time tweens (S22's 2.065 s wait) are flagged
    `data-realtime`; during travel, they are allowed to run fast (they're passing by),
    but at 1× they must take their true wall time. The S22 hold is a *pause* that
    starts a separate wall-clock tween for the readout, not a long timeline segment.
- **URL state:** `?mode=present|film` and `#Snn` or `#Snn.cK`. On load only: seek
  directly to that label (the one allowed seek, before the first paint: hide `#stage`
  with `opacity:0` in HTML and fade it in over 600 ms after seek, the only global fade).
  Update the hash with `history.replaceState` as beats are reached.
- **Seeking is rendering.** Because any beat is a pure state, the one allowed load-time
  seek is `render(state)` of that beat. Tests can also render any beat directly.
- **Captions:** `C` toggles. The caption strip reads `captions.json[label]` at each
  label and prints/retracts lines (choreography §6). Off by default.
- **Keys:** →/Space/PageDown/click next; ←/PageUp previous; P mode; C captions; G index;
  Home start; F fullscreen (`requestFullscreen`); ? help; Esc closes chrome; 0–9 Q&A
  drawers when on the board.

## 6a. Drag islands (optional interaction, present mode only)

Dragology's other idea: a drag is a choice among states, previewed by interpolating the
picture. We do the same on our own state spine (no React, no dragology dependency).

```ts
type DragIsland =
  | { handle: string; between: [label: string, label: string] }   // continuous preview, snap on release
  | { handle: string; closest: string[] };                          // preview snaps to nearest state
```

- Only at a **hold** in present mode. Film mode ignores drags. Every drag island also has
  a click path: the next click does the same transition, so nobody *has* to drag.
- **Every endpoint is a scripted beat state** (by label). During the drag, `t` is the
  pointer projected onto the segment between the handle's positions in the two states;
  the stage shows `render(interpolate(a, b, t))`. Release snaps to the nearest endpoint
  over 350–500 ms (`power3.out`; never elastic, though Dragology offers it). If that is
  the next beat, the master timeline's playhead moves to that label's end; the picture
  is already there, so it's state-equal, not a seek-pop (assert it).
- Text and role changes inside an island happen at `t = 0.5` through their recipes
  (bleed, morph) and reverse if the pointer goes back.
- The cursor is the only UI: `grab` over a handle during an island hold, nothing else.
- Implementation size target: `drag.ts` under ~200 lines. If it grows past that, the
  island is too ambitious; cut it and log it.

## 7. Generated data

- `tools/extract-evidence.mjs` reads `results/radar_110125.txt`,
  `results/coddtest_111241.txt`, `results/ddlcheck_114904.txt`,
  `results/writecheck_104833.txt`, `repro/*.sh`, `repro/writecheck_104833.case.txt` and
  exports *named* strings, each `{ text, src: 'results/…txt#L12' }`. The mapping from
  name to file+line pattern lives in the tool (a small table of regexes), so if a result
  file is regenerated, rerunning `bun run gen` updates the site and `verify:facts`
  catches anything that no longer matches.
- `tools/extract-script.mjs` parses `presentation/screenplay/04_script.md`. Its real
  format: headings like `### S07 · The fork · 04:50–05:40`; beats are inline
  `Click n:` phrases inside the `**Screen.**` paragraph (which wraps across lines, so
  join the paragraph before matching); lines are blockquotes where a speaker turn
  starts `> A:` / `> B:` / `> C:` and continuation paragraphs are `>` lines without a
  prefix (they belong to the last speaker). Also read
  `02_timing.md`: its scene table rows look like
  `| S01 | The vote | A | 00:00 | 55 | <they learn> | 3 | <transition> |` (id, title,
  speaker, start mm:ss, duration s, learning goal, click count, transition note). Cross-check
  its click count against the `Click n` count in 04_script.md and its start times
  against the headings; read the transition column into the manifest too, since it
  tells the scene author which *becomes* the script intends. It writes
  `manifest.json` (`[{id, speaker, filmDuration, clicks}]`) and `captions.json`. If the
  parse finds anything unexpected (a scene without a duration, a click count change),
  exit non-zero with a clear message. Don't guess.
- Generated files start with `// GENERATED by tools/… — do not edit`.

## 8. Determinism and test hooks

`hooks.ts` exposes, always (it's tiny), on `window.__theater`:

```ts
{
  ready: Promise<void>;                    // fonts loaded, world built
  duration(): number;                      // master timeline seconds
  labels(): Record<string, number>;        // label → time
  seek(t: number): void;                   // TEST ONLY: tl.seek(t, false); not used by the UI
  mode(): 'film' | 'present';
  scene(): string;                         // current label
}
```

- In tests, call `gsap.ticker.lagSmoothing(0)` and drive time by `seek`, never wall
  clock.
- Randomness only from `rng.ts`, seeded per scene (`rng(hash('S17'))`).
- Fonts: wait for `document.fonts.ready` before building; text metrics must be stable.
- No `Date.now()` in animation logic (S22's wall-clock readout is the one exception,
  and its timeline-time version is what tests see).

## 9. GSAP plugin fallbacks

| Plugin | Fallback |
|---|---|
| DrawSVG | `getTotalLength()` + `strokeDasharray/strokeDashoffset` tween |
| MorphSVG | glyph cross-dissolve inside a fixed clip box, ≤ 300 ms, with a 4 px vertical slide (counts as spatial) |
| SplitText | split into `<span>` per char yourself in `recipes.ts`; keep the original text in `aria-label` |
| Flip | measure `getBoundingClientRect` before/after and tween `x/y/scale` from the delta |
| CustomEase | the nearest `power*` ease |

## 10. Performance

- Animate only `transform`, `opacity`, `clip-path`, `stroke-dashoffset`. No animated
  `filter`, `box-shadow` only on Sheets while moving (or fake it with a blurred
  pseudo-element under the sheet that only changes opacity).
- `will-change: transform` on `#world` only.
- Keep the DOM under about 3,000 nodes; S17 dots are a single SVG with ~120 circles.
- Budget: rAF frame time p95 < 20 ms at 1920×1080 on the dev laptop (`bun run perf`).

## 11. Build and offline use

- `bun run present` builds and serves `dist/` on localhost:4173. This is the classroom
  command.
- `bun run build:single` uses `vite-plugin-singlefile` (`vite.config.ts` switches on
  `mode === 'single'`) to inline JS, CSS and fonts into `dist/index.html`, so the file
  opens from a USB stick with a double-click. If fonts don't inline cleanly, set
  `assetsInlineLimit` high and log it. If it can't be done, say so in the README and
  keep `bun run present` as the supported path.
- Check `dist/` makes zero network requests outside its own origin: the perf spec
  records `page.on('request')` and fails on any non-local URL.
