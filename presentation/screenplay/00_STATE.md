# Screenplay — working state

Resume here. Update this file at the end of every working session.

## Current version: v2 — live talk, three speakers (2026-12-05)

v1 was a narrated 18-minute film for one voice. It is archived, unchanged, in
`v1_film/`. v2 follows the professor's guidance:

- slides with little text: show, don't read;
- present the **papers**, with our reproductions used only as examples and one live demo;
- students' natural speech, not narration;
- three speakers with transitions that nobody announces.

## Constraints (do not relax)

- Do not open `presentation/video/` or borrow the v2 deck's structure or phrasing.
- Facts only from `repro/`, `results/`, the READMEs and the papers (three PDFs in
  `obsidian/PDFs/`; Radar from its public VLDB PDF). Every claim goes in
  `05_fact_ledger.md`.
- Talk 18:00 + Q&A 5:00, inside 25:00. Presentation on 7 December 2026.
- Honesty: the Troc swap is said before the example (S21); counts are never ranked
  (S24); no root causes beyond what a paper states.
- Speech rules in `09_speech_audit.md` §2 apply to every new line.

## Files

| File | Status (v2) |
|---|---|
| `01_concepts.md` | Unchanged; concept A still governs. v2 drops A's "fifth comparison" synthesis. |
| `02_timing.md` | **v2** — 26 scenes, speaker split, checkpoints |
| `03_visual_grammar.md` | **v2** — show-don't-read law, slide motion, device ledger |
| `04_script.md` | **v2 main deliverable** — the live script |
| `05_fact_ledger.md` | **v2** — G01–G49 |
| `06_sound.md` | **v2** — no music, planned silences |
| `07_qa.md` | **v2** — owners, rules, professor-level answers |
| `08_audit.md` | **v2** — professor, class, grading, risks |
| `09_speech_audit.md` | **new** — v1 diagnosis, rules, v2 measurements |
| `10_speakers_and_handoffs.md` | **new** — roles, handoffs, how to rehearse |
| `v1_film/` | Archive of the v1 film (02, 03, 04, 05, 06, 07, 08) |

## Locked decisions (v2)

- Speakers: **A** 00:00–06:00 (vote, oracle problem, CODDTest), **B** 06:00–11:50
  (DDLCheck, Radar, live demo), **C** 11:50–18:00 (transactions, WriteCheck, ending).
- Two handoffs by object: H1 is the table nobody touched; H2 is the clock icon. Nobody
  announces the next speaker.
- The audience does two things: the S01 vote (paid off in S15) and the S25 fifth slot.
- One live demo: `./repro/radar_110125.sh`, with a recorded fallback.
- Under 40 words of prose on slides in the whole talk.

## Key numbers (keep in sync)

- Spoken words about 2,160 (A 751, B 704, C 705). Mean sentence 11.9 words; 8.8% under
  5 words. Measured 2026-12-05; method in `09_speech_audit.md`.
- 32 clicks. 5 red marks. 2 handoffs.

## Open items before 7 December

1. **G33:** confirm the 26.7.0 fix version on the #110125 bug page.
2. **G27, G29, G35, G42:** confirm the MySQL manual sections.
3. **Casting:** put first names into `04_script.md` (replace A/B/C) and onto the title
   slide.
4. **Personalise the four lines** listed in `09_speech_audit.md` §6.
5. **Build the slides** to `03_visual_grammar.md`. Record the demo fallback.
6. **Three timed run-throughs** against the checkpoints in `02_timing.md`, including one
   where the demo fails on purpose.
7. After rehearsal, re-measure the speech if lines changed a lot (method in
   `09_speech_audit.md`).

## Next action if resuming

Open items 1–3, then build the slides. If the script changes, keep `05_fact_ledger.md`
in step: any new ◆ line needs a G-number.
