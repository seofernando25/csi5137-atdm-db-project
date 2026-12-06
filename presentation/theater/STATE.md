# Theater build — STATE

Read this first in every session (the `theater-resume` skill tells you how). Keep it
under about 150 lines: replace stale text instead of appending history. History lives in
git and `DECISIONS.md`.

## Now

- **Milestone:** M1 (next)
- **Current item:** S04 (four knobs)
- **Next action:** read `### S04` in `04_script.md` and its row in `02_timing.md`; the S03 red cross (`mark.cross`) shrinks into the first of four slots; icons pencil/crane/index tab/clock; `rebuilt in Docker · MySQL 8.0.32` from click 5 (check evidence strings). Re-place `vote.query`/`vote.one` (carried). Delete demo.ts from scenes after S04, then M1 commit.
- **Last verified:** M0 on DEMO, 2026-12-05 (numbers below)
- **Harness:** Bun.WebView (`tools/harness/*.ts`, webkit default, `BACKEND=chrome`). Playwright is removed.
- **Last commit:** M0 (see git log)

## Milestones

| M | Status | Commit |
|---|---|---|
| M0 Scaffold + engine + harness | ☑ | see git log |
| M1 S01–S04 | ☐ | |
| M2 S05–S08 + H1 | ☐ | |
| M3 S09–S12 | ☐ | |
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
| S04 | | ☐ | | | | | |
| S05 | | ☐ | | | | | |
| S06 | | ☐ | | | | | |
| S07 | | ☐ | | | | | |
| S08 | | ☐ | | | | | |
| S09 | | ☐ | | | | | |
| S10 | | ☐ | | | | | |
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
- verify:facts: 11 evidence strings verbatim, 4 refs, 0 problems
- verify:script: 26 scenes, 63 caption labels, 4 prose refs, 0 problems
- verify:states: 17 beats, 16 transitions, 0 problems (render() agrees on webkit)
- test:pops: 0 offenders (S02,S03, forward + reverse)
- test:cuts: 0 in S02,S03 (pairs: 1378, max global 2.6%, max tile 53%)
- perf: frame cost p95 0.0 ms, max 1.0 ms (2010 frames); offline check clean. Real 60 fps unverified (host rAF is 30 Hz).

## Blockers (⚠)

(none)

## Questions for the user

- S05 drag island: add a present-mode stop inside Click 2 (`S05.c2a`, box in place) so
  the presenter can drag the piece out and the value back? Default: no.
- S24: also show the other serial order (T2 before T1)? Its result isn't in the
  evidence or fact ledger, so it needs adding there first. Default: no.
- S03 title slide: the three first names and the course are not in the screenplay (casting pending, 00_STATE.md). Stand-ins are the speaker letters A, B, C and no course line. Give the names (and course wording) and they go into `s03-ask-twice.ts` and `04_script.md` prose. Not marked `data-todo`, so the suite will not flag this: resolve before M7.
