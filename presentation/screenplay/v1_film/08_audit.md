# Phase 7 — Adversarial audit

My review of my own screenplay. Each item is marked **Fixed** (the screenplay was
changed, and the change is described) or **Kept** (with the reason). Item IDs are
referenced from the other files.

## 1. Accuracy: claims that went beyond the evidence

| ID | Problem | Status |
|---|---|---|
| A1 | The brief gives the CODDTest example as `SELECT COUNT(*) FROM t0 WHERE c0 IN (SELECT 1);`. **That is not the query we reproduced.** `repro/coddtest_111241.sh` uses `t0(c0 BOOL)` with one `true` row, and a 136/159-character predicate with `t0.c0 IN ((1))` against `t0.c0 IN (SELECT MIN(t0.c0) FROM t0 )`. The brief's version would put text on screen that no script ever ran. | **Fixed.** SC 09–11 use the real queries. The visual difficulty of a long query became the scene's idea: 133 shared characters (SC 10). |
| A2 | First draft: "differ only in 18 characters". The measured diff is `(1)` (3 characters) against `SELECT MIN(t0.c0) FROM t0 ` (26). | **Fixed** after a character diff of the two strings (F16). |
| A3 | S1 severity and the 26.7.0 fix come only from our own `repro/README.md`. | **Kept with an open check** (ledger F25, open check 1). If the tracker disagrees, only the SC 22 card and two sentences change. |
| A4 | The brief says #110125 "stayed open for years". We have no filing date. | **Fixed.** The narration says "Part of the reason it lasted", which is supported by the deprecation note, and gives no duration. |
| A5 | The 2.065 s in SC 26 could be read as a measured lock wait. It is the gap between two Troc log lines, and Troc's own timeout decides when the second is written. | **Fixed.** Both ends of the clock carry the log's own words, the director's note says what it is, and the narration says "as Troc's log recorded it", not "how long MySQL waited". |
| A6 | SC 29's serial orders are our arithmetic, not a WriteCheck run. Presenting them in mono would make them look like machine output. | **Fixed.** They are set in serif with a `WORKED BY HAND FROM THE CASE FILE` label (ledger F35). |
| A7 | SC 21 first draft: "With an index, MySQL doesn't check rows one at a time". The optimiser may choose not to use an index. | **Fixed:** "can avoid checking every row". |
| A8 | SC 19 first draft: Radar strips "no indexes, no extra structure, just the rows". We have not verified exactly what Radar's raw construction removes beyond the index in our case. | **Fixed:** "the same data, with the metadata stripped away", which is the paper's title claim. The case itself says "here the original table has an index". |
| A9 | SC 31 first draft listed "different versions" among the reasons the counts differ. Not verified. | **Fixed:** replaced with "different tools". |
| A10 | SC 02: "A test generator has already written the next one" is a characterisation, not a measured rate. | **Kept.** It makes no numerical claim, and both CODDTest §4 and DDLCheck §3.2 describe automated generation (F07). |
| A11 | SC 33: "Every answer you have had from a database arrived like this one: alone." This is a generalisation about the audience. | **Kept.** It is addressed to the viewer's own experience, not offered as a fact about databases, and the next line ("You trusted it because nothing told you not to") makes the register clear. |
| A12 | SC 14: "Something inside the server is still using the old name." This could be read as a root-cause claim. | **Kept.** The error text itself contains the old name (F19), so the sentence describes the evidence and claims no mechanism. |
| A13 | Radar's bug total is not quoted. A viewer may read that as evasive. | **Kept.** SC 31 prints `not quoted — not checked for this film`, which is the true reason. |

## 2. Repetition

| ID | Repetition | Status |
|---|---|---|
| R1 | The bug ID was read aloud in the same way three times ("MySQL bug one-one-…" in SC 09, 13, 24). That is three times at the same size. | **Fixed.** Read in full once (SC 09). SC 13 says "the second bug" and SC 24 "the fourth bug". The sans tag on screen carries the ID each time. |
| R2 | A "same X, same Y" sentence pattern appeared three times (SC 10, 15, 28). | **Fixed.** Removed from SC 10. SC 15 keeps the four-item list (its longest use), and SC 28 inverts it ("Same history. Two endings."). |
| R3 | The phrase "should not matter" appears in the title, SC 12, 17, 18 and 32. | **Kept.** It is the thesis, used as a refrain. Each use attaches it to a new noun (writing, history, an answer we couldn't check, the list itself). |
| R4 | Scale jumps (T6) are used five times, over the three-use guide in the brief. | **Kept.** Each goes to a different target (a table, a method, a row, a page, a paper) and they alternate in and out. Cutting one would mean using a camera move to change scale, which breaks motion law 4 and costs time. |
| R5 | Every chapter ends on a red cut plus M1. | **Fixed by design.** The red arrives at a different point in each chapter: 56% of the way through Ch1, 16% in Ch2 (its opening scene), 28% in Ch3 and 72% in Ch4. M1 is different at each statement (`06_sound.md`). |
| R6 | The camera is locked for most of the film. | **Kept.** 8 camera moves and 2 paper moves in 18 minutes. Stillness is the default, so each move means something. The longest holds rise to the final 35 s. |
| R7 | The print tick sounds hundreds of times. | **Kept.** It is the sound of the material (paper), not a device, like room tone. Its spacing varies; its timbre does not. |
| R8 | The List could become a chapter-card habit. | **Fixed by design.** It appears at a different point each time (after Ch1, at the end of Ch2, at the start of the turn, in the synthesis) and at a larger size each time. Ch3 has no List scene of its own: its line is added at the turn. |
| R9 | The citation tag appears in nearly every scene at the same size. | **Kept.** It is a citation, and citations should look the same every time. Escalating it would make it decoration. |

## 3. Unmotivated or empty moves

| ID | Move | Status |
|---|---|---|
| M1 | SC 09B push-in to `1`. | **Kept.** It isolates the value that SC 10 builds on, and it ends on the handoff object. |
| M2 | SC 19A pull-back. | **Kept.** It reveals the empty half before anything fills it, so the audience sees the place for the second answer before the answer. The same idea returns, inverted, in SC 33. |
| M3 | SC 21 descent. | **Kept, but labelled.** It is the only depth move, and it goes into a real data structure. The page is schematic and says so on screen. Without the label, the move would claim we had dumped InnoDB pages, which we did not. |
| M4 | SC 22 returns to the flat plane by a cut, not by reversing the descent. | **Kept.** Reversing would end in the same framing that the move started from (rule 6). |
| M5 | SC 29 pull-back from the twins. | **Kept.** It adds information: the full vectors and the hand-worked lines. |
| M6 | SC 32 pull-back to the widest frame. | **Kept.** It reveals the blank fifth line, the only new information in the scene. |
| M7 | Was any move made just to keep the image alive? I checked every scene and found none. The longest static stretches (SC 07, 55 s; SC 28C, 29 s) hold printed evidence that is still being read. | — |

## 4. Places where the picture only illustrates the words

| ID | Scene | Problem | Status |
|---|---|---|---|
| I1 | SC 04 | Entries print as they are spoken. | **Kept as a deliberate redundant pair.** The film has to work muted and blind. Each channel adds something the other doesn't: the screen adds the `1` and "nothing to report", and the voice adds "the papers call these bugs silent". |
| I2 | SC 07 | The record prints as it is read. | **Kept.** This is the accountability record, and it has to be readable muted. The screen adds `NOT DONE` in a form a viewer can screenshot, and the V10 label. |
| I3 | SC 08B | The three folding steps print as they are spoken. | **Kept** for the same reason as I1. The screen adds the citation (§3.1), and the voice adds the compiler example's punchline ("the program must not notice"). |
| I4 | SC 10C | The voice repeats the result. | **Kept, delayed.** The screen holds the result alone for 7 s first (see the SC 10 note). |
| I5 | SC 22 | The record card and the narration carry the same facts. | **Kept.** This is the fast-register burst. The card lets the audience read ahead while the voice reads behind, which is what an evidence pile-up should feel like. |

Every other scene's picture carries something the voice doesn't (a value, a red cut, a
label, a clock), or the voice carries something the picture doesn't (an inference, a
limit).

## 5. Pacing check

Counted by script from `04_screenplay.md` (the code is not kept; rerun the count after
any narration edit). Speaking window = scene duration minus scored silence. It includes
pauses between sentences, so delivery inside a sentence runs about 15–25% faster than
the wpm shown.

| Scene | Beat | Dur | Silence | Speaking window | Words | wpm |
|---|---|---|---|---|---|---|
| SC 01 | One answer | 32 | 15 | 17 | 33 | 116 |
| SC 02 | You are the oracle | 23 | 8 | 15 | 30 | 120 |
| SC 03 | Title | 10 | 10 | 0 | 0 | — |
| SC 04 | Wrong, not broken | 35 | 0 | 35 | 67 | 115 |
| SC 05 | The missing column | 35 | 3 | 32 | 61 | 114 |
| SC 06 | Ask twice | 40 | 0 | 40 | 65 | 98 |
| SC 07 | What we did, exactly | 55 | 0 | 55 | 107 | 117 |
| SC 08 | Folding | 35 | 0 | 35 | 68 | 117 |
| SC 09 | One row, one value | 25 | 0 | 25 | 44 | 106 |
| SC 10 | 133 characters in common | 45 | 6 | 39 | 66 | 102 |
| SC 11 | Which one is wrong | 25 | 0 | 25 | 52 | 125 |
| SC 12 | List, line 1 | 20 | 0 | 20 | 25 | 75 |
| SC 13 | The error first | 35 | 6 | 29 | 54 | 112 |
| SC 14 | Rewind | 40 | 0 | 40 | 70 | 105 |
| SC 15 | The direct build | 35 | 4 | 31 | 47 | 91 |
| SC 16 | Two sequences | 30 | 0 | 30 | 64 | 128 |
| SC 17 | List, line 2 | 20 | 0 | 20 | 32 | 96 |
| SC 18 | The return | 25 | 5 | 20 | 41 | 123 |
| SC 19 | The raw copy | 35 | 5 | 30 | 55 | 110 |
| SC 20 | Open the table | 30 | 0 | 30 | 64 | 128 |
| SC 21 | Inside the index | 40 | 0 | 40 | 77 | 116 |
| SC 22 | S1, 8.0.x, 26.7.0 | 40 | 0 | 40 | 99 | 148 |
| SC 23 | No query left | 40 | 6 | 34 | 56 | 99 |
| SC 24 | The cast | 35 | 0 | 35 | 69 | 118 |
| SC 25 | The schedule | 35 | 0 | 35 | 60 | 103 |
| SC 26 | The wait | 15 | 10 | 5 | 9 | 108 |
| SC 27 | What was allowed | 35 | 0 | 35 | 52 | 89 |
| SC 28 | The Twins | 45 | 12 | 33 | 48 | 87 |
| SC 29 | What WriteCheck asks | 25 | 0 | 25 | 52 | 125 |
| SC 30 | The fifth comparison | 40 | 2 | 38 | 57 | 90 |
| SC 31 | Numbers that don't add | 30 | 0 | 30 | 60 | 120 |
| SC 32 | The open list | 25 | 5 | 20 | 36 | 108 |
| SC 33 | Final image | 35 | 21 | 14 | 22 | 94 |
| SC 34 | End card | 10 | 10 | 0 | 0 | — |

| ID | Finding | Status |
|---|---|---|
| P1 | SC 22 is the fastest, at 148 wpm over its window (about 165 within sentences). That is fast for a non-native audience. | **Kept.** Every fact is also on the card, so a listener who falls behind can read. If the table read shows it rushed, cut the sentence "We kept it because the paper's test case uses it" (13 words) and move it to Q&A drawer 3. |
| P2 | SC 12 (75 wpm) and SC 33 (94) are the slowest speaking scenes. | **Kept.** Both are deliberately slow: the first List entry needs space, and SC 33 is the ending. |
| P3 | SC 16, 20 and 29 run at 125–128 wpm over the window, close to the ceiling for the standard register. | **Watch** in the table read (`00_STATE.md`, open item 3). |
| P4 | The early stretch (01:05–03:50) has no evidence on screen. | **Kept, and kept short** (165 s). It ends on a factual record (SC 07), not on encouragement. |

## 6. The muted check

I read the screenplay with the V.O. blocks hidden, using only the "On screen" column and
the burned-in captions.

| Where | What breaks | Status |
|---|---|---|
| SC 06 | Hearing M1 in unison is what teaches "agreement". Muted, that is lost. | **Acceptable.** The printed outcome lines (`agree → both may still be wrong`) carry the meaning. |
| SC 26 | Muted, the 2.065 s silence is just a clock running. | **Works.** The clock and log line are the evidence, and the silence only adds weight. |
| SC 22, 31 | Fast captions (up to about 2.5 words a second). | **Acceptable.** The card and boxes print the same facts, so a muted viewer can read the card instead of the captions. |
| SC 33 | The missing second note is lost. | **Works.** The empty blue pane is the same statement in the picture. |
| Overall | **Nothing essential is carried by sound alone.** Every M1 statement coincides with a red cut, a blue print or printed text (`06_sound.md` §6). | — |

## 7. The blind check

I read only the V.O. blocks, in order, as a listener who cannot see the screen.

| Where | What breaks | Status |
|---|---|---|
| SC 01 | The listener never hears the query text. | **Acceptable.** What the query asks is explained in SC 20 ("whether minus one billion… is in that column"), which is where it matters. |
| SC 10 | First draft: the result was never said, only interpreted. | **Fixed:** "The folded one returns the row. The original returns nothing." |
| SC 19 | First draft: the raw copy's `0` was never said. | **Fixed:** "The raw copy says zero." |
| SC 26 | 2 s of digital silence may sound like a playback fault. | **Mitigated.** The line just before it ("Here is that wait, as Troc's log recorded it") frames the silence as intended. |
| SC 28 | The twins are fully stated: "Row three has its twenty. Row one still has its one." | **Works.** |
| SC 31B | The disappearing `+` joke is visual only. | **Acceptable.** The narration states the point ("They don't add up"). |
| Overall | A listener can follow the whole argument. Lost without sight: the 133-character comparison and the index schematic, neither of which carries a claim the voice doesn't also make. | — |

## 8. Against the brief's hard rules

| Rule | How it is met |
|---|---|
| 1 One thesis | Stated in `00_STATE.md`. Every scene's "Changes" line serves either "change something that shouldn't matter" or "watch whether the answer moves". The honesty scenes (SC 07, 30, 31) serve the second half: what moved, and what that does and does not mean. |
| 2 Timing first | `02_timing.md` was written before any narration. The phase gate was waived by the user; see `00_STATE.md`. |
| 3 Every beat changes knowledge | One-clause "Changes" line on every scene. SC 03 (title) and SC 34 (end card) are the weakest: they change knowledge only about the film itself. Both are under 10 s. |
| 4 Device ledger | `03_visual_grammar.md` §6 and `06_sound.md` §4. Exceptions R4, R6, R7 and R9 are defended above. |
| 5 Transitions are arguments | Every "Cut out" cell names a job. No dissolves or fades. |
| 6 Moves motivated | §3 above. |
| 7 Silence scored | 128 s, placed in `06_sound.md` §5. No music under the cold open, the turn or the transaction chapter. |
| 8 Hardest five first | Marked in the screenplay: SC 01–02, 06, 18–20, 23, 26–28. Each has a "Why this is hard" note or a director's note. |
| 9 No summary open, no recap close, no thanks | The title carries no content summary. The final scene introduces a new image (the empty pane) instead of recapping. The Q&A board opens with one sentence and no thanks. |
| 10 One novel sequence | SC 28, The Twins: a symmetry argument the audience can check by eye, built from this test case's exact values. |
