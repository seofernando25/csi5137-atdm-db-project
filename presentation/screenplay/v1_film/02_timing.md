# Phase 2 — Timing architecture

Concept: A, *Should Not Matter*. Depends on `01_concepts.md`. Locked 2026-12-05.

**Runtime.** Film 18:00 (1,080 s). Q&A 5:00 follows (see `07_qa.md`). The slot is 25:00,
which leaves 2:00 of margin for the room: the introduction, the projector, the first
question.

**Narration budget.** 1,742 words (counted by script from `04_screenplay.md`) across
about 14:30 of spoken time, so about 120 words a minute on average. That average is not used to set any beat's pace.
Each beat uses one of three registers:

| Register | Rate | Used for |
|---|---|---|
| Slow | 120–125 wpm | New ideas the rest of the film depends on: B05, B06, B23, B27, B28 |
| Standard | 130–140 wpm | Exposition while evidence is on screen |
| Fast | 150–155 wpm | Evidence piling up, when the screen already carries the fact: B22, B31 |

**Silence budget.** 128 s (11.9% of runtime). "Silence" here means no narration and no
music, with room tone and one-off machine sounds allowed. Of that, **6 s** is digital
silence (no sound at all), in three places: the 2.065 s wait in B26, the last 2 s of B33
(17:48–17:50), and the last 2 s of B34. `06_sound.md` assigns every second.

**Energy scale.** 1 = still, single idea, room tone. 5 = the most evidence per second the
film allows itself.

## Act budgets

| Act | Start | Duration | Share | Job |
|---|---|---|---|---|
| Cold open | 00:00 | 65 s | 6% | Make the audience fail to judge an answer |
| I — The missing answer | 01:05 | 165 s | 15% | The oracle problem, the method, exactly what we did |
| II.1 — How it is written (CODDTest) | 03:50 | 150 s | 14% | First thing that should not matter; told forward |
| II.2 — How it was built (DDLCheck) | 06:20 | 160 s | 15% | Second; told backward from the error |
| II.3 — What it is stored with (Radar) | 09:00 | 170 s | 16% | Third; pays off the cold open |
| Turn | 11:50 | 40 s | 4% | From "same answer" to "allowed answer" |
| II.4 — When it ran (transaction replay) | 12:30 | 190 s | 18% | Fourth; observed in real time |
| III — Synthesis | 15:40 | 95 s | 9% | What our evidence is, and what it is not |
| Final image + end card | 17:15 | 45 s | 4% | The single answer, now seen as incomplete |
| **Total** | | **1,080 s** | 100% | |

Chapters II.1–II.3 grow by 10 s each because the thing being varied grows (one
subquery, three statements, an index). II.4 gets the most time because it is the
hardest idea and needs a different kind of oracle, not because it comes last.

## Beat table

Knowledge column: what the audience knows at the end of the beat that it did not know at
the start, in one clause. Silence column: seconds of silence inside the beat.

| # | Beat | Start | Dur | Cum | Audience now knows… | E | Sil | Words | Transition out → job |
|---|---|---|---|---|---|---|---|---|---|
| B01 | One answer | 00:00 | 32 | 32 | a real query returned `1` on MySQL 8.0.32 with no error | 2 | 15 | 33 | **Hold**, no cut: the question stays on the same frame |
| B02 | You are the oracle | 00:32 | 23 | 55 | they cannot judge that answer without the table and hand calculation | 1 | 8 | 30 | **Hard cut into the title, in silence**: emotional reset |
| B03 | Title | 00:55 | 10 | 65 | the film's name, its course and that it is a student project | 1 | 10 | 0 | **Hard cut**: register change from question to definition |
| B04 | Wrong, not broken | 01:05 | 35 | 100 | a logic bug returns a plausible wrong result and raises no error | 2 | 0 | 67 | **Evidence handoff**: the wrong row carries into the test harness |
| B05 | The missing column | 01:40 | 35 | 135 | testing needs an expected answer, and nobody has one for generated SQL | 2 | 3 | 61 | **Inversion**: the empty "expected" slot is filled with a second query instead of an answer |
| B06 | Ask twice | 02:15 | 40 | 175 | disagreement between two executions proves a bug; agreement proves nothing | 3 | 0 | 65 | **Hard cut**: register change to the plain record |
| B07 | What we did, exactly | 02:55 | 55 | 230 | four papers, four bugs, one pinned version; the transaction case uses Troc's oracle, not WriteCheck | 2 | 0 | 107 | **Match on token**: "CODDTest" in the record opens chapter 1 |
| B08 | Folding | 03:50 | 35 | 265 | CODDTest evaluates part of a query and substitutes the value; the results must not change | 3 | 0 | 68 | **Scale jump in**: from the idea to the real table |
| B09 | One row, one value | 04:25 | 25 | 290 | the subquery evaluates to `1` on this table | 2 | 0 | 44 | **Evidence handoff**: the value `1` is carried into the folded query |
| B10 | 133 characters in common | 04:50 | 45 | 335 | two queries sharing 133 characters and differing only in `(1)` versus a 26-character subquery return `1` and nothing | 4 | 6 | 66 | **Hold**, no cut: the reading of the result changes, the frame does not |
| B11 | Which one is wrong | 05:35 | 25 | 360 | the tool does not need to know which form is wrong to report the bug | 3 | 0 | 52 | **The List enters**: first line written |
| B12 | List, line 1 | 06:00 | 20 | 380 | "how a query is written" should not matter | 2 | 0 | 25 | **Hard cut, inversion of order**: chapter 2 begins at its end |
| B13 | The error first | 06:20 | 35 | 415 | the error names `t0`; the schema says `t2` | 3 | 6 | 54 | **Time jump backward**: the history rewinds |
| B14 | Rewind | 06:55 | 40 | 455 | the schema reached its state through three statements, and `t0` is from the first | 3 | 0 | 70 | **Fork**: the timeline splits into a direct build |
| B15 | The direct build | 07:35 | 35 | 490 | the same final schema built directly accepts the same insert | 4 | 4 | 47 | **Scale jump out**: from this case to DDLCheck's method |
| B16 | Two sequences | 08:10 | 30 | 520 | DDLCheck does this automatically: a generated DDL history vs a synthesized CREATE-only one | 2 | 0 | 64 | **The List grows**: second line |
| B17 | List, line 2 | 08:40 | 20 | 540 | "how a schema was built" should not matter | 2 | 0 | 32 | **Match cut** to the cold-open frame |
| B18 | The return | 09:00 | 25 | 565 | the film is coming back to the opening `1`, and now has a way to test it | 3 | 5 | 41 | **Pull-back reveal**: the second pane arrives |
| B19 | The raw copy | 09:25 | 35 | 600 | the same data without the index returns `0` | 4 | 5 | 55 | **Scale jump in**: into the table's one row |
| B20 | Open the table | 10:00 | 30 | 630 | one row holding 0; `0` is right, so the opening `1` was wrong | 4 | 0 | 64 | **Depth descent**: into the index |
| B21 | Inside the index | 10:30 | 40 | 670 | the index range scan treats an impossible comparison as possible | 4 | 0 | 77 | **Time jump forward**: from the scan to the bug's record |
| B22 | S1, 8.0.x, 26.7.0 | 11:10 | 40 | 710 | rated critical, affects every 8.0.x, fixed in 26.7.0, in a deprecated type | 5 | 0 | 99 | **Hard cut to silence**: the turn |
| B23 | No query left | 11:50 | 40 | 750 | for transactions the oracle is a set of allowed outcomes, not one answer | 1 | 6 | 56 | **Register change**: the page becomes a timeline |
| B24 | The cast | 12:30 | 35 | 785 | the table, the two transactions and READ COMMITTED | 2 | 0 | 69 | **Continuity**: the table compresses into a strip under the schedule |
| B25 | The schedule | 13:05 | 35 | 820 | `1-1-2-2-1-2` means T2's update starts while T1 is still open | 3 | 0 | 60 | **Freeze**: real time begins |
| B26 | The wait | 13:40 | 15 | 835 | T2's update stops and stays stopped; the log puts the gap at 2.065 s | 4 | 10 | 9 | **Release**: evidence handoff to the derivation |
| B27 | What was allowed | 13:55 | 35 | 870 | after T1 commits every `a` is 10, so the oracle expects `b = 20` everywhere | 3 | 0 | 52 | **Inversion**: the expected rows are overwritten by the observed ones |
| B28 | The Twins | 14:30 | 45 | 915 | rows 1 and 3 had the same history and ended differently; the state is not allowed | 5 | 12 | 48 | **Scale jump out**: from two rows to the paper |
| B29 | What WriteCheck asks | 15:15 | 25 | 940 | WriteCheck's own oracle compares against a serial schedule; ours is Troc's | 2 | 0 | 52 | **Time jump**: to our own run |
| B30 | The fifth comparison | 15:40 | 40 | 980 | `PASS: 4/4` is itself an agreement and proves only that the reports reproduce | 3 | 2 | 57 | **Evidence handoff**: the numeral 4 to the papers' counts |
| B31 | Numbers that don't add | 16:20 | 30 | 1010 | the papers' counts are not comparable and do not rank databases | 2 | 0 | 60 | **The List returns at full size** |
| B32 | The open list | 16:50 | 25 | 1035 | the list has a blank fifth line: the method is a template | 3 | 5 | 36 | **Match on token**: the blank line becomes the empty slot |
| B33 | Final image | 17:15 | 35 | 1070 | every answer they have had from a database arrived without a second one | 1 | 21 | 22 | **Hard cut** to end card (no fade) |
| B34 | End card | 17:50 | 10 | 1080 | sources, pins and the repository | 1 | 10 | 0 | **Cut to the Q&A board** |
| | **Total** | | **1,080** | | | | **128** | **1,742** | |

## Where the five hardest moments sit

Designed first, in `04_screenplay.md`, before the connecting scenes:

1. **B01–B02, the cold open.** The film depends on the audience honestly failing to judge
   one answer.
2. **B06, Ask twice.** The method has to land in 40 s, including its limit.
3. **B18–B20, the return.** The payoff has to feel earned, not like a trick.
4. **B23, the turn.** The oracle changes kind, from equality to permission.
5. **B26–B28, the wait and the twins.** The novel sequence.

## Pacing defence

- **The cold open is slow on purpose.** 33 of its 65 s are silence. The audience is being
  asked to do something (judge an answer), and that takes time. Narration would do the
  judging for them.
- **Act I runs at 2 energy for 165 s.** This is the only stretch with no evidence on
  screen. It is kept short (15%) and ends on a factual record (B07) rather than
  inspiration.
- **Ch3 is the densest stretch.** Ch1 and Ch2 run at about 100 words a minute of
  chapter time (255 and 267 words), and Ch3 at 119 (336 words). Ch3 is where evidence
  piles up: the payoff, the table, the index and the bug's record. B22 is the fastest
  beat in the film (about 152 wpm across its window) because it presents facts, not
  ideas, and every fact is already printed on screen.
- **The turn drops to energy 1 straight after the film's only energy-5 run of evidence
  (B21–B22).** The contrast is what marks it as the turn. Its speed (120 wpm) matches
  B06, which is the idea it revises.
- **Ch4 is the slowest chapter per second** even though it holds the novel sequence. The
  idea of a permitted state is harder than an equal answer, and the twins need 12 s of
  silence to be seen rather than told.
- **The ending gives back time.** B33 is 35 s for 22 words. The film has asked for
  attention for 17 minutes, and the last image needs it once more, without words.
