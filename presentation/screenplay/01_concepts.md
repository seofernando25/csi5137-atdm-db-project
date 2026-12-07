# Phase 1 — Three concepts

> **v2 note (2026-12-05).** Concept A still governs the live three-speaker version. Two
> parts of it changed: the talk now presents the papers, with our reproduction as the
> example, and beat 5 ("our PASS line is the same move once more") is cut. See
> `00_STATE.md`.

Depends on: the facts in `05_fact_ledger.md`. Nothing else.

Three films, each with a different answer to the question "what is this film about?"
A is about the idea. B is about evidence. C is about our own reproduction.

---

## A. *Should Not Matter*

**Thesis.** Nobody can tell you the right answer to an arbitrary query, but you can change
something that should not matter and watch whether the answer moves.

**Spine in five beats.**

1. A query returns `1`, calmly, and the audience is asked whether that is right. They
   cannot say.
2. The method: do not predict the answer; run a second execution that must agree with the
   first. Agreement proves little. Disagreement proves a bug.
3. Three things that should not matter, each larger than the last: how the query is
   written (CODDTest), how the schema was built (DDLCheck), what the table is stored with
   (Radar). The third pays off the opening `1`: it was wrong.
4. The turn: with transactions there is no single query to rephrase. The oracle stops
   being "the same answer" and becomes "an answer a correct system was allowed to give."
   Two identical rows receive the same two transactions and end differently.
5. Our `PASS: 4/4` line is the same move once more: our run is a second execution of four
   bug reports, and it agreed with them. It shows they reproduce on one pinned version. It
   does not measure the tools or rank MySQL. The final frame is a single answer with an
   empty slot beside it.

**Signature sequence, "The Twins".** The transaction table holds three rows; rows 1 and 3
are both `(NULL, n)`. The camera frames only those two rows, side by side, while the
schedule `1-1-2-2-1-2` plays as a single lane of ticks. When the second transaction's
update stops, the film holds in silence for 2.065 seconds: the gap in Troc's log
between "Check new schedule" and "2-1: time out". After both commits, row 3 reads `b = 20` and row 1
still reads `b = 1`: the same start and the same transactions gave two different endings.

**What it risks.** An essay structure can feel like a lecture with better lighting. The
four chapters can turn into four reruns of one beat ("two panes, one red"). The film
deals with this by giving each chapter a different narrative form (forward, backward,
callback, real time) and by never showing the two-execution layout at the same size
twice.

**Why it fits these facts.** The four papers really do share one structure. They differ
only in what each holds constant and what each varies, and those varied things grow
neatly in size from one subquery, to three DDL statements, to an index, to an
interleaving. The Radar query can be checked by hand once you see the table, so the
opening can pose a question the film answers later without cheating.

---

## B. *The Second Witness*

**Thesis.** A logic bug is a crime with no eyewitness, so the only evidence against the
database is its own contradictory testimony.

**Spine in five beats.**

1. The scene: a wrong row, no error, no witness who knows the true answer.
2. The legal problem: you cannot convict on a single statement you cannot check.
3. The procedure: depose the system twice under conditions that must yield the same
   statement. Four depositions, one per paper, each a cross-examination transcript.
4. The hostile witness: the transaction case, where the two statements are not answers
   but end states, and the court has to rule on what was *permitted*.
5. The verdict that is not one: four contradictions on record, which convict four bugs and
   not the system.

**Signature sequence, "The Transcript".** The DDLCheck case is staged as a deposition
transcript: numbered lines, a stenographer's monospace, Q and A columns. The database is
asked "What does t1 reference?" and answers `t2`. It is asked to accept a valid row and
refuses, citing `t0`. The transcript scrolls back to line 1 and highlights the three DDL
statements as prior testimony.

**What it risks.** Treating the database as a person who lies. The legal metaphor breaks
in the transaction chapter, where there is no statement, only a state. Jokes about the
courtroom can push the facts aside, and a professor may read the film as a gimmick.

**Why it fits these facts.** The error message in #114904 really does contradict the
schema the same system reports, so the contradiction is visible on screen without
interpretation. "Admissible evidence" is a fair way to explain why disagreement needs
no oracle.

---

## C. *Pinned*

**Thesis.** A bug report is a claim about one version of one system, and reproducing it is
the same experiment the papers run on databases: a second execution that has to agree.

**Spine in five beats.**

1. The pin: `8.0.32`, a Docker image, a Troc commit hash. Why we froze them.
2. Four claims arrive as text: three public bug pages and one restricted tracker entry.
3. Four reruns. Each is shown as a provenance chain: paper → bug ID → script line →
   result file line.
4. The restricted entry: #104833 cannot be read publicly, so the evidence moves to Troc's
   public test case at a pinned commit, and the oracle changes with it.
5. The final line, `PASS: 4/4`, and exactly what it does and does not establish.

**Signature sequence, "Chain of Custody".** Each bug is traced as a single unbroken
camera move along a printed chain: the paper's page, the tracker ID, the line of shell
script, the container, the result file, the asserted line. The only break in any chain
is #104833, where the move hits the restricted page and has to jump to a different
document. The break is the honesty caveat, staged as an event the audience can see.

**What it risks.** The film becomes about us and our scripts rather than about the
ideas. The papers' insights get one sentence each. Provenance is rigorous and dull.

**Why it fits these facts.** The repository records exactly this chain (scripts, pinned
commit, reference captures versus `.latest` captures), and the Troc substitution is the
most important honesty point in the project.

---

## Recommendation: A, *Should Not Matter*

A is the only concept whose structure is the thesis. The four chapters are four answers
to one question ("what should not matter?"), and the order builds itself from the size of
the thing being varied. B needs a metaphor that fails in the fourth chapter. C is
accurate but spends its runtime on our process instead of the papers' ideas, which is
what the audience is there to learn.

**What A gives up.**

- From B: the deposition vocabulary and the comedy that comes with it. A keeps one dry
  line about the error message, and that is all.
- From C: full provenance chains. A keeps C's best idea as its synthesis (our run is
  itself a second execution, SC 30) and moves the provenance detail into the Q&A drawers
  (`07_qa.md`), where the professor can open it on request.
- Breadth: A covers one bug per paper and never shows a fuzzing campaign. That matches
  what we did.
