# Timing — v2, live talk with three speakers

Replaces `v1_film/02_timing.md` (the narrated-film version). Concept and thesis are
unchanged (`01_concepts.md`, concept A).

## What changed from v1, and why

| Change | Reason |
|---|---|
| Recorded narration → three live speakers | Graded on how we present to the class. |
| Papers first, our reproduction as the example | The professor asked us to present the papers. The reproductions appear as evidence on screen and in one live demo. The v1 scenes about our own run (the "PASS 4/4" synthesis) are cut. |
| Much less text on screen | The professor asked for slides with little text: show, not read. See `03_visual_grammar.md` §2. |
| More paper content | Each paper now gets its mechanism, one design detail and its results. v1 had mostly the example bug. |
| Plain spoken language | See `09_speech_audit.md`. |
| Two audience moments | A show-of-hands vote (S01, paid off in S15) and an open question (S25). |

## Budget

- **Talk 18:00 + Q&A 5:00 = 23:00**, inside a 25:00 slot.
- **Per speaker:** A 6:00 (00:00–06:00) · B 5:50 (06:00–11:50) · C 6:10 (11:50–18:00).
  The difference between speakers is under 20 s.
- **Speaking time** is about 16:00. The other 2:00 is the vote, the live demo running,
  two planned pauses, and the class question.
- **Words:** the suggested lines total about 2,150 (`09_speech_audit.md` §4 has the
  exact count). At 135 words a minute, a comfortable pace for a nervous student, that is
  about 16:00. Speakers will not read the lines word for word (see
  `10_speakers_and_handoffs.md` §3), so the timing is controlled by **checkpoints**,
  not word counts.

## Beat table

E = energy, 1–5.

| # | Scene | Speaker | Start | Dur | Audience now knows… | E | Out → job |
|---|---|---|---|---|---|---|---|
| S01 | The vote | A | 00:00 | 55 | a real query returned `1`, and they could not judge it | 3 | Hold: the `1` stays on screen |
| S02 | No answer key | A | 00:55 | 65 | what a logic bug is, and why the missing expected answer (oracle) is the problem | 2 | Morph: the exam sheet stays, a second question appears |
| S03 | Ask twice | A | 02:00 | 60 | two ways of asking that must agree catch bugs without an oracle; agreement proves nothing | 3 | Morph: the red cross shrinks into the first of four slots |
| S04 | Four knobs | A | 03:00 | 40 | four papers, each changing one thing that should not matter; the examples really ran | 2 | Token match: pencil icon → CODDTest |
| S05 | Folding | A | 03:40 | 45 | CODDTest precomputes a part of the query, pastes it back, and expects no change | 3 | Push-in to the box |
| S06 | Per row | A | 04:25 | 25 | it also works for row-dependent pieces, through a lookup table | 2 | Cut to the real table |
| S07 | The fork | A | 04:50 | 50 | two queries that must agree return a row and nothing | 4 | Hold |
| S08 | CODDTest results | A | 05:40 | 20 | 45 bugs, 24 logic, five systems, mostly via subqueries | 2 | **Handoff H1**: the table stays and B picks it up |
| S09 | Tables have a history | B | 06:00 | 35 | schemas are built in steps, and the steps should not matter | 2 | Cut to the error |
| S10 | The error | B | 06:35 | 35 | MySQL complains about table `t0`, which no longer exists | 4 | Rewind |
| S11 | Three statements | B | 07:10 | 40 | the history behind it, and the cause per the paper (stale schema info after a rename) | 3 | Fork into a clean build |
| S12 | DDLCheck | B | 07:50 | 60 | the method, why messy histories matter, the dedup graph, results | 3 | Same-lab link to Radar |
| S13 | Strip it | B | 08:50 | 40 | what metadata is, and Radar's raw-copy idea | 3 | Cut to the terminal |
| S14 | Live demo | B | 09:30 | 40 | the opening query: indexed `1`, raw `0` | 5 | Cut to the table |
| S15 | Open the table | B | 10:10 | 30 | `0` is right, so the opening `1` was wrong (vote payoff) | 4 | Descent into the index |
| S16 | Inside the index | B | 10:40 | 30 | the range scan treats an impossible comparison as possible | 3 | Cut to numbers |
| S17 | Radar results | B | 11:10 | 40 | 1,663 reports → 42 bugs; MySQL rated it Critical; 15 found only by Radar | 3 | **Handoff H2**: a clock joins the icon row and C picks it up |
| S18 | Two at once | C | 11:50 | 45 | transactions, isolation, READ COMMITTED; with concurrency several outcomes are fine | 2 | Morph into the study |
| S19 | The study | C | 12:35 | 55 | 35 bugs studied, 91% silent, tiny tests suffice; check the final state against turn-taking | 3 | Hold |
| S20 | Whose turn | C | 13:30 | 25 | the turn order is commit order, so no expected answer is needed | 2 | Cut to the example |
| S21 | The cast | C | 13:55 | 35 | the Troc test case (disclosed), the table and the two transactions | 2 | The lane starts |
| S22 | The wait | C | 14:30 | 35 | T2 blocks on T1, a real two-second pause, then T1 commits | 4 | Release |
| S23 | The twins | C | 15:05 | 45 | rows 1 and 3, identical to start with, end differently | 5 | Pull back |
| S24 | Verdict | C | 15:50 | 40 | commit order predicts b = 20 everywhere; flagged; WriteCheck's results; counts don't rank | 3 | The icon row returns |
| S25 | The fifth slot | C | 16:30 | 35 | the method is a template; the class proposes a fifth | 3 | Token match: the blank slot → empty pane |
| S26 | One answer | C | 17:05 | 55 | every answer they get from a database comes alone | 1 | "Questions?" → Q&A board |

## Checkpoints (for rehearsal and for the timekeeper)

If a speaker is more than 20 s behind at a checkpoint, they take the cut marked ✂ in
their next scene.

| Time | Must be on | ✂ available next |
|---|---|---|
| 03:00 | S04 | S06 (25 s) can drop to one sentence |
| 06:00 | Handoff H1 | S12: drop the MariaDB aside (8 s) and the dedup graph (10 s) |
| 09:30 | S14 demo starts | If the demo fails, the recording is 15 s shorter |
| 11:50 | Handoff H2 | S19: drop the 91% figure (8 s) |
| 15:05 | S23 | S25: skip the class answer and go straight to the fallback |
| 18:00 | "Questions?" | — |

## Pacing defence

- **The opening is interactive and slow.** The vote costs about 20 s of not talking. It
  pays off at 10:10, when B tells the room which vote was right.
- **Energy peaks twice, once per half:** the live demo (S14) and the twins (S23). The
  second peak is quieter (silence instead of a terminal) and comes later, so the talk
  does not peak too early.
- **Each speaker's section starts at energy 2** and builds. This keeps every speaker
  from opening at a sprint, and gives the audience a reset at each handoff without
  anyone announcing one.
- **The ending gives back time:** S26 is 55 s for about 70 words.
