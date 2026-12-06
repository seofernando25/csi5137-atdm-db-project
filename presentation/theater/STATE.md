# Theater build — STATE

Read this first in every session (the `theater-resume` skill tells you how). Keep it
under about 150 lines: replace stale text instead of appending history. History lives in
git and `DECISIONS.md`.

## Now

- **Milestone:** M3 (in progress)
- **Current item:** S11
- **Next action:** read `### S11` in `04_script.md` and its row in `02_timing.md`. S10 leaves `err.*`, `sch.*` (all declare dies) plus carried `vote.*`. S11: Pen-drawn three blocks, `t0` glyph-morphs to `t2`, graphite ghost `t0` stays.
- **Last verified:** M0 on DEMO, 2026-12-05 (numbers below)
- **Harness:** Bun.WebView (`tools/harness/*.ts`, webkit default, `BACKEND=chrome`). Playwright is removed.
- **Last commit:** M0 (see git log)

## Milestones

| M | Status | Commit |
|---|---|---|
| M0 Scaffold + engine + harness | ☑ | see git log |
| M1 S01–S04 | ☑ | see git log |
| M2 S05–S08 + H1 | ☑ (H1 completes in S09) | see git log |
| M3 S09–S12 | ◐ | |
| M4 S13–S17 + H2 | ☐ | |
| M5 S18–S24 | ☐ | |
| M6 S25–S26, full 18:00 | ☐ | |
| M7 Q&A board, index, help, single-file build, README, AGENTS line | ☐ | |

Legend: ☐ not started · ◐ in progress · ☑ done and committed · ⚠ blocked (see Blockers)

## Scenes

| Scene | Beats (holds) | Built | facts | pops | cuts | review | Notes |
|---|---|---|---|---|---|---|---|
| S01 | S01 (1 beat, built from blank) | ☑ | ✓ | 0 | 0 | ✓ | `vote.one` persists to S02/S15 |
| S02 | S02, c1, c2 | ☑ | ✓ | 0 | 0 | ✓ | exam sheet slides in; `vote.*` carried |
| S03 | S03, c1–c4 | ☑ | ✓ | 0 | 0 | ✓ | title camera-travels to empty paper right of folio A and back; names are placeholders A/B/C |
| S04 | S04, c1–c5 | ☑ | ✓ | 0 | 0 | ✓ | slots + 4 icons; red cross shrinks into slot 1; docker note c5; tab icon reads as a folder (minor) |
| S05 | S05, c1, c2 | ☑ | ✓ | 0 | 0 | ✓ | `60 × 60 × 24` morphs to `86400` (text swap with ink dip); piece boxed, arrow to blue `1` |
| S06 | S06 (1 beat) | ☑ | ✓ | 0 | 0 | ✓ | typed `c0 + c1 > 0`, two rows with `true`/`false`, lookup table drops into the gap; 0 prose words |
| S07 | S07, c1–c3 | ☑ | ✓ | 0 | 0 | ✓ | table + `BOOL · true`; grey bar forks to ink subquery / blue `IN (1)`; vermilion empty bracket vs blue `1`. Display forms follow the screenplay (`t0)`, `IN (1)`), not the file's `t0 )`, `IN ((1))` |
| S08 | S08 (1 beat) | ☑ | ✓ | 0 | 0 | ✓ | `45` set large, `24 logic · 5 systems · 4 months`; H1 table glides to centre and persists |
| S09 | S09 (1 beat) | ☑ | ✓ | 0 | 0 | ✓ | H1 completes: table crosses to folio B and lifts; four history cards on a timeline; pencil put away, tag becomes `Song et al. · VLDB 2025` |
| S10 | S10, c1–c3 | ☑ | ✓ | 0 | 0 | ✓ | real error printed in three rows; non-key drains to 20%; schema line above, `REFERENCES `t2``; `t0` bleeds vermilion. 0 prose words. S09 deaths declared |
| S11 | | ☐ | | | | | |
| S12 | | ☐ | | | | | |
| S13 | | ☐ | | | | | |
| S14 | | ☐ | | | | | |
| S15 | | ☐ | | | | | |
| S16 | | ☐ | | | | | |
| S17 | | ☐ | | | | | |
| S18 | | ☐ | | | | | |
| S19 | | ☐ | | | | | |
| S20 | | ☐ | | | | | |
| S21 | | ☐ | | | | | |
| S22 | | ☐ | | | | | |
| S23 | | ☐ | | | | | |
| S24 | | ☐ | | | | | |
| S25 | | ☐ | | | | | |
| S26 | | ☐ | | | | | |
| Q&A | | ☐ | | | | | |

## Last verification numbers

(Paste the summary line of each command here after every run, replacing the old ones.)

- typecheck: tsc --noEmit clean
- lint:rules: 0 hits
- verify:facts: 25 evidence strings verbatim, 3 refs, 0 problems
- verify:script: 26 scenes, 63 caption labels, 11 prose refs, 0 problems
- verify:states: 29 beats, 28 transitions, 0 problems (render() agrees on webkit)
- test:pops: 0 offenders in S09,S10 (forward + reverse)
- test:cuts: 0 in S09,S10 (pairs: 817, max global 0.8%, max tile 34%)
- perf: frame cost p95 0.0 ms, max 1.0 ms (13170 frames); offline check clean. Real 60 fps unverified (host rAF is 30 Hz).

## Blockers (⚠)

(none)

## Questions for the user

- S05 drag island: add a present-mode stop inside Click 2 (`S05.c2a`, box in place) so
  the presenter can drag the piece out and the value back? Default: no.
- S24: also show the other serial order (T2 before T1)? Its result isn't in the
  evidence or fact ledger, so it needs adding there first. Default: no.
- S03 title slide: the three first names and the course are not in the screenplay (casting pending, 00_STATE.md). Stand-ins are the speaker letters A, B, C and no course line. Give the names (and course wording) and they go into `s03-ask-twice.ts` and `04_script.md` prose. Not marked `data-todo`, so the suite will not flag this: resolve before M7.
- S07 display forms of the two `IN` fragments are normalised from the repro file (`t0 )`→`t0)`, `((1))`→`(1)`), matching the screenplay. Say if you want the file's exact forms on screen.
