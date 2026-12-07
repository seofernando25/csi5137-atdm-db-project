# Audit — v2: how the room will react

The v1 adversarial audit (for the film) is in `v1_film/08_audit.md`. This audit asks
the question the professor's guidance raises. With three students live in front of a
data-management class, does the talk look like we understand the papers, does it
present well, and does it leave something behind, without looking like we tried too
hard?

## 1. Professor (she has read all four papers)

Walked through scene by scene, from her chair.

| When | What she's checking | Does the script hold up? | Fix or note |
|---|---|---|---|
| S01 vote | "Is this a gimmick?" | Holds, because it pays off: at 10:10 B tells the room which vote was right, and the payoff shows the oracle problem in the room. | B **must** do the callback in S15, or the vote was a gimmick after all. |
| S02–S03 | Do they know the terminology, or only analogies? | Each analogy ends with the real term (oracle, metamorphic testing). | Q11 is ready for "isn't this differential testing?" |
| S04 | Are they presenting the papers or their own project? | The reproduction gets one sentence plus the demo. The papers own the structure. | — |
| S05–S08 CODDTest | Did they read beyond the abstract? | The per-row lookup (§3.2), the four months, and "subqueries were their starting focus" (§4.1) all come from inside the paper. | — |
| S11 | Root cause: do they understand it, or did they guess? | It's quoted from the paper (Listing 4) and attributed: "according to the DDLCheck paper". | — |
| S12 | Do they know what makes DDLCheck more than "rerun the schema"? | Complex vs synthesised sequences, the 20-of-21 finding, the graph for deduplication. | — |
| S13–S17 Radar | Metadata defined properly? Evaluation understood? | Metadata is defined and the raw copy explained. Triage (1,663 → 42), the version tested and the head-to-head result are all mentioned. | — |
| S18–S20 WriteCheck | The hardest one. Do they actually get write-specific serializability? | Explained as "ignore what was read, compare the final table with taking turns in commit order". That is the abstract's definition plus Finding 2. The study's numbers come before the method, which is the paper's own order. | Risky point: "taking turns" must not be confused with "any serial order". The script says commit order in S20. |
| S21 | Is the Troc swap honest, and said early enough? | It is said before the example begins, with a source tag on screen for its whole length. Calling Troc "an earlier tool by the same group" is accurate (G41) and makes the swap reasonable instead of suspicious. | — |
| S24 | Numbers presented responsibly? | One sentence: "please don't line them up and rank anything." | — |
| Overall | Depth vs breadth | About 2.5 minutes of real mechanism per paper. That is a survey talk, which suits four papers in 18 minutes. | If she wants depth, Q&A drawers 1–5 hold it. |

**Biggest risk with her: casual language read as shallow knowledge.** The fix is built
in: casual explanation first, then the exact term, then an exact number from the paper.
Every speaker has at least three ◆ must-say facts. Casual framing next to precise facts
reads as confidence; casual framing with vague facts reads as not knowing. The second
case does not occur anywhere in the script.

## 2. The class (grad students who know SQL and transactions)

| When | Likely state | Script's response |
|---|---|---|
| 00:00 | Polite, half-attentive | Asked to do something within 15 s: raise a hand. |
| 01:00–03:00 | Settling in, testing whether this will be boring | The exam/TA analogy is something every grad student has been through, on one side of the desk or the other. |
| 05:00 | First real SQL | The query is a grey bar, not a wall of text. Only the ending differs, so it's readable at a glance. |
| 06:00 | Natural attention dip at about 6 minutes | New voice, and a relatable problem (your own project's migrations). |
| 09:30 | Peak | Live demo, then "if you voted right, sorry". The room has a personal stake in the answer. |
| 11:50 | Second dip; transactions are heavy | New voice, a refresher pitched at "it's been a while", and the material slows down. |
| 15:05 | Second peak, a quiet one | The twins. Anyone can check by eye that two identical rows ended up different. |
| 16:30 | Ready to stop listening | Asked to contribute (the fifth slot). |
| 17:05 | End | No recap, one image, "Questions?" |

## 3. Grading criteria → where the script earns them

| Criterion | Where |
|---|---|
| How the presentation looks | Under 40 words of prose on slides in total, one visual idea per slide, a consistent palette with meaning (red = disagreement, blue = the comparison), one live demo with a fallback. |
| How well we seem to know the topic | Three or more ◆ facts per speaker from inside the papers (not abstracts only); Q&A ownership by subject; prepared answers for the professor's likely probes (Q11–Q14). |
| How well we present to the class | Two interactions (vote, fifth slot), no reading (beats, not sentences), handoffs without announcements, planned silences. |
| Lasting message | One idea from start to finish: *you can catch a wrong answer without knowing the right one, by asking twice in a way that should agree*. It is carried by the vote and the empty pane, not by a closing summary. |
| Not trying too hard | No music, no effects, no slogans or aphorism closers (see `09_speech_audit.md`), humour only from the material, and an ending of "That's it from us. Questions?" |

## 4. Repetition and AI-cliché check (v2)

| Item | Status |
|---|---|
| "It's not X, it's Y" and the other banned constructions in `09_speech_audit.md` §2 | Scanned. None in spoken lines. |
| Aphorism closers | Removed. Each section ends on a fact (results) or a question. |
| "same" overuse (B was 21 per 1,000 words) | Fixed (9.9). |
| Colon reveals | Down from 9.2 to 1.4 per 1,000; the remaining ones are a speaker reading terminal output. |
| Handoff phrases ("and now X will…") | None. Two object handoffs, defined in `10_speakers_and_handoffs.md` §2. |
| "The same group" said three times (S13, S19, S21) | **Kept.** Each time it adds information: Radar is a sibling of DDLCheck; WriteCheck too; Troc is that group's earlier tool, which justifies the swap. Speakers may vary the wording ("the same lab", "them again"). |
| Every paper section ends with a big number | **Kept, varied.** Each number has a different visual form (V5) and a different spoken frame: CODDTest's months of running, DDLCheck's messy histories, Radar's triage, WriteCheck's study. |
| Red used five times | Each time on a deeper object (V3). |

## 5. Things that can still go wrong

| Risk | Mitigation |
|---|---|
| The demo fails | Recording on the next slide. A clicks, and B says one sentence. Rehearse the failure once. |
| Nobody raises a hand in S01 | A: "No hands at all is also a vote for 'no idea', which is fair." Then continue. |
| Nobody answers in S25 | Scripted fallback (insertion order). |
| A speaker runs long | Checkpoints and ✂ cuts in `02_timing.md`. |
| The professor interrupts mid-talk with a question | The speaker answers in one sentence if it's quick ("yes, commit order"), otherwise: "Good question, can we take it at the end? It's drawer five." |
| Lines sound memorised | `10_speakers_and_handoffs.md` §3: rehearse from beats, and cross out lines you never say naturally. |
| The 26.7.0 fix version is wrong | Open check G33 before the talk. If it can't be confirmed, B says "it was fixed later" and nothing more. |
