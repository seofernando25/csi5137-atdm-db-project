# TASK — build *Should Not Matter* as an animated theater website

You are building, end to end, a website that plays the talk in
`presentation/screenplay/04_script.md` as **one continuous animated take**: a single
paper stage, a moving camera, and every element entering and leaving through motion.
**No cuts, no pop-in, no pop-out.** It must also work as the slide deck for the live
talk: in presentation mode, a click or clicker press advances to the next beat.

This file is the contract. `STATE.md` is your memory. `DECISIONS.md` is your log. The
skills in `.claude/skills/theater-*` are your manuals.

## 0. Before anything else (every session, including after context compaction)

1. Invoke the skill **`theater-resume`** and follow its session-start ritual exactly.
2. If `presentation/screenplay/04_script.md` does not exist, **stop and tell the user**.
   You are probably in a git worktree that doesn't have the uncommitted screenplay.
   Ask them to start the session in the main checkout.

## 1. Sources of truth (read; do not edit)

| What | Where | Use |
|---|---|---|
| Scenes, what's on screen, clicks, lines | `presentation/screenplay/04_script.md` | Primary. One scene = `### Snn`. Each "Click n" is a beat. |
| Durations and speakers | `presentation/screenplay/02_timing.md` (beat table) | Film-mode timing; must total 1,080 s. |
| Palette, type, motion intent, device ledger | `presentation/screenplay/03_visual_grammar.md` | Visual law. The **choreography skill overrides its "cut" wording** (see that skill's cut translation table). |
| Facts behind every on-screen string | `presentation/screenplay/05_fact_ledger.md`, `results/*.txt`, `repro/*.sh`, `repro/*.case.txt` | Every mono string must be verbatim from these files. |
| Speakers and handoffs | `presentation/screenplay/10_speakers_and_handoffs.md` | H1 and H2 must be continuous transformations on stage. |
| Q&A drawers | `presentation/screenplay/07_qa.md` §1 | The board after S26 (milestone M7). |

**Never open `presentation/video/`.** It is an older, independent piece of work, and
the user has asked that this one not borrow from it. Do not use the v2 deck in
`presentation/v2/` either.

## 2. What to build

`presentation/theater/`: a static site (Vite + TypeScript + GSAP; details in the
`theater-engine` skill).

**Product requirements**

1. **One take.** A single world on a 1920×1080 logical stage, scaled to the window and
   letterboxed in paper colour. Every change is animated. No element ever becomes
   visible or invisible in a single frame. No `display` or `visibility` toggles on
   anything that can be seen. No seek-jumps while the stage is visible, except the very
   first frame after load.
2. **Two modes.**
   - **Film**: autoplays the whole 18:00 using the durations from `02_timing.md`. Play
     and pause with Space or a click.
   - **Present**: stops at every beat (each scene start, and each "Click n" in the
     script). Next: → / Space / PageDown / click. Previous: ← / PageUp, which *plays
     backwards* to the previous beat.
   - Toggle with `P`. The URL holds the state: `?mode=present#S14`.
3. **Muted.** The site has no audio. Don't add any.
4. **Captions off by default.** `C` toggles captions built from the scene's suggested
   lines in `04_script.md` (generated, not hand-copied). Captions enter and leave with
   motion too.
5. **Navigation without cuts.** `G` opens a scene index. Choosing a scene *travels* there
   by playing the timeline at high speed (capped at 2.5 s of wall time), never by
   seeking. Home returns to the start the same way.
6. **Interactive beats** from the script: S01 (the vote) and S25 (the fifth slot) hold
   indefinitely in present mode, and for their scripted durations in film mode.
   **Drag islands** (optional, present mode only, a few at most): at some holds the
   presenter can drag a handle between two scripted states and the picture follows
   continuously (see the engine skill §6a and choreography §11). A click always does the
   same thing, so dragging is never required.
7. **S14 (the live demo)** is a terminal card that prints the verbatim output of
   `results/radar_110125.txt`. The command line is typed by hand: this is the only
   typing besides S01, per the grammar. The presenter may still run the real terminal
   outside the site. That's their call, not the site's.
8. **Q&A board (M7):** after S26 a further beat reveals the drawer board from `07_qa.md`.
   Number keys travel to each drawer and back.
9. **Works offline** in a classroom: no network requests at runtime. Fonts and libraries
   are bundled. Ship `bun run present`, plus a single-file build if possible (see the
   engine skill).
10. **State is the picture.** The site is built on a state spine (engine skill §4):
    every beat is a pure, keyed stage state, the stage is `render(state)`, and motion is
    derived from the difference between consecutive states. Same id = same object for
    the whole film. Undeclared appearances or disappearances fail the build.
11. **The magic.** Follow the `theater-choreography` skill. The rule underneath all of
    it: **nothing vanishes. Every element is made in front of you, and leaves by being
    unmade, carried off, or turned into the next thing.**

## 3. Milestones (do them in order; each ends verified and committed)

| M | Scope | Done when |
|---|---|---|
| M0 | Scaffold, engine (state spine: render/interpolate/diff/recipes/transition; stage, camera, master timeline, holds, modes, input, captions plumbing, drag islands), generated data (evidence, manifest, captions), the full verification harness, and one throwaway demo scene that exercises every entrance and exit type | Every `theater-verify` command runs green on the demo scene. The pop/cut detectors are **proven** by a deliberately bad test scene that they catch (then deleted). |
| M1 | S01–S04 (vote, answer key, ask twice + title, the four knobs) | Scene DoD (verify skill §5) for each |
| M2 | S05–S08 (CODDTest) and handoff H1 | DoD + H1 is a continuous transformation |
| M3 | S09–S12 (DDLCheck) | DoD |
| M4 | S13–S17 (Radar, demo card, index descent) and handoff H2 | DoD |
| M5 | S18–S24 (transactions, the real-time 2.065 s wait, the twins, verdict) | DoD |
| M6 | S25–S26 (the fifth slot, one answer) | DoD, and the full film runs 18:00 ± 1 s |
| M7 | Q&A board, scene index (`G`), help overlay (`?`), single-file build, a short `README.md` for presenters, one reference line added to the root `AGENTS.md` | Full verification suite green over the entire timeline. Review screenshots of every beat checked and logged. |

Do not start a milestone until the previous one is committed. Within a milestone, work
one scene at a time: build, verify, review screenshots, update `STATE.md`, commit.

## 4. Hard rules

- **Facts:** no new claims. On-screen text comes from the script and the evidence
  files. If a scene needs a string that isn't in a source, put the question in
  `STATE.md` → *Questions for the user*, and use a placeholder node marked
  `data-todo`. The verification suite fails while any `data-todo` exists, so it can't
  ship by accident.
- **Prose limit:** at most 6 words of prose (serif/sans, not mono, not numbers) on stage
  at any beat.
- **Colour meanings** from the grammar: vermilion only for disagreement, blue only for
  the comparator, and no green anywhere.
- **Scope of edits:** only `presentation/theater/**`, `.claude/skills/theater-*/**`
  (to fix your own manuals; log it in `DECISIONS.md`), and in M7 one line in the root
  `AGENTS.md`. Nothing else.
- **Git:** work on branch `theater` (create it from the current HEAD if missing). Commit
  at the end of every scene and every milestone, staging **only** the paths above (`git
  add presentation/theater .claude/skills/theater-*`), never `git add -A` or
  `git add .`. The main checkout has unrelated uncommitted work that must not be swept
  in. Never push. Never rewrite history.
- **Dependencies:** registry packages only, pinned exact versions, installed with
  bun, in `presentation/theater/package.json`. No CDN at runtime.
- **Stuck rule:** if something fails three attempts in a row, write the blocker in
  `STATE.md`, mark the item ⚠, and move to the next independent item. Never weaken a
  verification threshold to make a test pass. If a threshold is genuinely wrong, change
  it in `DECISIONS.md` with the reason and the evidence.

## 5. Final report to the user (at the end of M7, or when blocked)

Plain text:

- what works, with the exact commands;
- verification results (numbers from the suite);
- the beats whose screenshots you were least happy with, and why;
- open questions;
- everything still marked ⚠.

Say plainly what was not verified.
