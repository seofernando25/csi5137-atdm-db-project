# Speech audit — why v1 sounded generated, and what v2 does instead

v1 was a narrated film, written to be read in one voice. Read aloud by students it would
sound like a trailer voice-over, or like a chatbot. This file measures why, sets rules,
and checks the v2 script against them.

**Method.** Counts come from a small script run over the spoken text only (stage
directions, ◆ and ✂ marks removed), in `v1_film/04_screenplay.md` and `04_script.md`.
A sentence ends at `.`, `?` or `!`. Rates are per 1,000 words, so a 1,700-word and a
2,100-word script can be compared. Rerun the count after any script edit. The method
here is enough to reproduce it.

## 1. What was wrong with v1

| Measure | v1 film | What it sounds like |
|---|---|---|
| Sentences under 5 words | 17.5% (31 of 177) | Staccato. "It finished." "No error." "No warning." "One row." "It isn't." |
| Back-to-back short fragments | 6 runs | A documentary narrator delivering a punchline. |
| "same" | 10.9 per 1,000 words | "Same table, same row", "Same history. Two endings." The parallel phrasing gets noticed. |
| Colon reveals ("X: Y") | 9.2 per 1,000 | "Three entries, one shape: hold…", "So: one begins." Writing for a page, not for a mouth. |
| The word "one" | 25.8 per 1,000 | "Transaction one", "row one", "returns one", "one row". Spoken aloud, nobody can tell a number from an ordinal from a pronoun. |
| Sentences opening with a spoken connective (and / but / so / then) | 9.6% | Each sentence starts cold. Students talking naturally chain sentences. |
| Clause links inside sentences (and / but / which / because / where) | 0.39 per sentence | Ideas set side by side with no reasoning between them. |
| Contractions | 16.1 per 1,000 | Formal register. |

**Quoted patterns that read as generated** (all from v1):

- **Aphorism closers.** "The disagreement is the report." "Agreement proves less than
  disagreement." "Judging is the hard one." "It took a copy without the index to expose a
  bug that lives in the index." Each tries to be the last line of a TED talk.
- **Contrast frames.** "Most failures announce themselves… A logic bug is a different
  kind of failure." "Generating is the easy half. Judging is the hard one." These are
  the "it's not X, it's Y" family.
- **Director imperatives.** "Take your time." "So go back." "Now look only at rows one
  and three." This is a film narrator ordering the viewer around. A student would say
  "look at the first and third rows for a second."
- **Undefined jargon.** constant folding, auxiliary query, metadata, range scan,
  unsigned, READ COMMITTED, MVCC, serial schedule and oracle were all used either before
  being explained or without being explained at all.

**On-screen text.** v1 put about 800 words of quoted text on screen, and the
lab-notebook record pages added more. That is roughly 45 words a minute to read while
someone is also talking.

## 2. Rules for v2

1. **Say it the way you'd explain it to a classmate at the whiteboard.** Contractions,
   "so", "basically", "which means". Chain sentences when the ideas chain.
2. **No more than one fragment in a row.** A short sentence is fine. Two in a row
   starts to sound like a performance. (The one exception: reading terminal output,
   "Indexed: one. Raw copy: zero.")
3. **Banned constructions:**
   - "It's not X, it's Y" / "X isn't about Y, it's about Z"
   - "X doesn't work because Y" as a setup line
   - "Here's the thing", "This is where it gets interesting", "The catch is", "Turns
     out", "In other words", "Let that sink in", "The answer?"
   - A one-line aphorism to close a section
   - Triplets of parallel fragments ("Same X. Same Y. Different Z.")
   - A colon used for a reveal ("The reason is simple: …")
   - "As you can see", "moving on", "to summarise", "without further ado", "I'll now
     hand over to…"
   - Adverbs that only perform: simply, quietly, crucially, fundamentally
4. **Show, explain, then name.** Every term is introduced in that order, and the
   technical name comes last and once: the exam analogy → "that answer key is called the
   oracle"; 60×60×24 → "that's constant folding"; the TA catching a contradiction →
   "the textbook name is metamorphic testing". After that, either form is fine. This is
   how 3Blue1Brown introduces notation, and it also shows the professor we know the
   vocabulary without hiding behind it.
5. **Numbers aloud are rounded unless the exact number is the point.** Say "minus 1.1
   billion"; put `−1,123,870,957` on screen. Paper results are said exactly (45, 34, 42,
   22), because those are the facts.
6. **Call transactions T1 and T2, rows "first" and "third", and values by their
   number.** This removes the v1 problem with "one".
7. **Humour comes from the material, never from added jokes.** An error blaming a table
   that doesn't exist. Three weeks of triage. "If you voted right, sorry." One dry line
   per speaker at most.
8. **Questions to the room are real and get a real wait** (S01, S25). Rhetorical
   questions: at most one per speaker.

## 3. Jargon → what we say

| Term | First said as | Then named? |
|---|---|---|
| Logic bug | "the query runs fine… and the answer is just wrong" | yes, S02 |
| Test oracle | "the answer key" | yes, S02 |
| Metamorphic testing | the TA spotting a reworded question | yes, S03 |
| Constant folding | 60 × 60 × 24 → 86,400 | yes, S05 |
| Auxiliary / folded query | "run that piece on its own, paste the result back" | no; the paper's term isn't needed aloud |
| Dependent expression | "when the piece depends on the row" | no |
| Schema evolution / DDL sequence | "you rename one, add a foreign key…", "history" | "DDL histories", once |
| DSTG | "a graph of how each table changed" | no |
| Metadata | "everything attached to a table that isn't the data itself" | yes, S13 |
| Range scan | "works out a range of values to look at and reads only those" | yes, S16 |
| UNSIGNED / ZEROFILL | "can't hold negative numbers" | both, S15 |
| Isolation level | "how much of other people's unfinished work you get to see" | yes, S18 |
| READ COMMITTED | "you only ever see what others have already committed" | yes, S18 |
| Serial schedule | "taking turns, one at a time" | no |
| Write-specific serializability | "ignore what was read, look only at the final table, compare with taking turns" | yes, S19 |
| FCRFS | "whoever committed first goes first" | no |
| MVCC | not said; Troc's checker is just "Troc's checker" | no (Q&A only) |

## 4. v2 measured

| Measure | v1 | v2 all | v2 A | v2 B | v2 C | Target |
|---|---|---|---|---|---|---|
| Words | 1,743 | 2,160 | 751 | 704 | 705 | balanced within 10% ✔ |
| Sentences | 177 | 181 | 59 | 60 | 62 | — |
| Mean sentence length (words) | 9.8 | 11.9 | 12.7 | 11.7 | 11.4 | 11–15 ✔ |
| Spread (std. dev.) | 6.0 | 6.9 | 7.6 | 6.4 | 6.6 | higher = more natural ✔ |
| Sentences under 5 words | 17.5% | 8.8% | 6.8% | 11.7% | 8.1% | ≤ 12% ✔ |
| Back-to-back fragments | 6 | 2 | 0 | 1 (demo readout) | 1 | ≤ 1 per speaker ✔ |
| Sentences of 20+ words | 6.8% | 14.4% | 23.7% | 11.7% | 8.1% | some ✔ |
| "same" per 1,000 | 10.9 | 6.5 | 5.3 | 9.9 | 4.3 | ≤ 10 ✔ (B was 21.3 before the fix) |
| Colon reveals per 1,000 | 9.2 | 1.4 | 1.3 | 2.8 | 0 | ≤ 2 ✔ (B: the demo readout) |
| Contractions per 1,000 | 16.1 | 33.3 | 37.3 | 28.4 | 34.0 | ≥ 25 ✔ |
| Sentences opening with a connective | 9.6% | 16.0% | — | — | — | 12–25% ✔ |
| Clause links per sentence | 0.39 | 0.51 | — | — | — | higher ✔ |
| Adjacent sentences differing by ≥ 8 words | 28.4% | 40.6% | — | — | — | higher = less monotone ✔ |
| "So" as a sentence opener | 4 | 11 | 3 | 4 | 4 | ≤ 4 per speaker ✔ |
| Banned-phrase scan | several | "Here's" twice (B, C), used as plain pointing, not as "here's the thing" | | | | ✔ |

**The speakers sound different, as planned.** A uses the longest sentences and builds
puzzles (23.7% of sentences are 20+ words). B is the most clipped, with the demo and the
errors (11.7% short sentences). C asks the most questions (3) and has no colon reveals,
which keeps the hardest material plain.

## 5. Transitions: cadence and frequency

**Between sentences.** v1 moved from idea to idea mostly by full stop (9.6% connective
openers, 0.39 links per sentence). It sounded like a list of findings. v2 roughly
doubles both, which is how people actually reason out loud: "so", "which means", "and
then".

**Between slides.** v2 has 32 numbered clicks over 18 minutes, about 1.8 a minute.
That's slow enough that no click lands while the audience is still reading, which is
easy since there is almost nothing to read. Two stretches are deliberately click-free:
the vote (S01, 55 s) and the demo (S14, 40 s).

**Between speakers.** Two handoffs and one handover to the class (S25). At 06:00 and
11:50 the speakers change about every six minutes, which is long enough for each person
to build a section and short enough that the room hears a change of voice before
attention drops. More handoffs (ping-ponging every scene) would look rehearsed.
Fewer (two speakers carrying nine minutes each) would make the third person a guest.

**Places in the script with no transition at all, by design:**

- S03 → title → S03: the title interrupts A for 5 s, and A picks up mid-thought. Nobody
  says "so, our talk is called…".
- S14 → S15: the demo output stays on screen, and B speaks about the table as the slide
  opens it.
- S23: the click and the 3-second pause are the transition into the result.

## 6. Places that still need a human pass

These lines are correct but are where a script most often stays "ours" rather than the
speaker's. Each speaker should rewrite them in rehearsal:

- A, S02, the exam analogy. Use your own TA or exam memory if you have one.
- B, S09, "any project you've actually built". Name a real one of yours if possible.
- C, S18, the refresher. Pitch it at what this class actually covered in the course.
- Everyone: the first sentence of your own section. It's the one you'll be most nervous
  about, so make it one you'd naturally say.
