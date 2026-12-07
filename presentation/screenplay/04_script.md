# *Should Not Matter* — live script, three speakers

v2. Replaces the narrated film in `v1_film/04_screenplay.md`. Timing is in
`02_timing.md`, the handoffs in `10_speakers_and_handoffs.md`, the slide rules in
`03_visual_grammar.md`. Source IDs `[Gnn]` point to `05_fact_ledger.md`.

**How each scene is laid out**

- **Screen**: what the slide shows. Any words on screen are listed with a count. The
  limit is 6 words of prose per slide; verbatim SQL and numbers don't count toward it.
- **Clicks**: what each click builds.
- **They learn**: what the audience knows by the end of the scene, in one clause.
- **Beats**: the order of ideas. Rehearse from this.
- **Lines**: suggested wording. Say it your way.
- **◆ Must-say**: lines that carry a fact. Say them as written.

---

## SPEAKER A · 00:00–06:00

### S01 · The vote · 00:00–00:55

**Screen.** Paper background. Small, top-left: `MySQL 8.0.32`. In the middle, in mono,
the query `SELECT COUNT(*) FROM t0 WHERE (IFNULL(-1123870957, '')) IN (t0.c0);` and
under it, large: `1`. Prose on screen: 0 words.

**Clicks.** None. The slide is up before A starts speaking.

**They learn.** A real query returned `1`, and they can't tell whether it's right.

**Beats.** Real query, real server → vote: right / wrong / no idea → most say "no idea"
→ that's the honest answer → we'll come back to it.

**Lines.**

> A: Okay, quick poll before we start. This is a real query that we ran on a real MySQL
> server, and that's what it gave back: one.
>
> Hands up if you think that's the right answer. *[wait]* Hands up if you think it's
> wrong. *[wait]* And hands up if you've got no idea. *[wait]*
>
> Yeah. Honestly, that's the only fair vote, because you'd need to know what's in the
> table, and then sit down and work it out. We couldn't tell either, at first. Hold on to
> your vote, we'll come back to it in about ten minutes.

Sources: G01, G02.

---

### S02 · No answer key · 00:55–02:00

**Screen.** Click 1: the query and `1` shrink to the top-left corner. Click 2: an exam
page appears, hand-drawn style, question 3 with a student answer and an empty box
labelled `answer key`. Prose on screen: 2 words.

**They learn.** What a logic bug is, and that the missing expected answer (the oracle)
is what makes it hard to find.

**Beats.** Crashes announce themselves → these bugs don't, the result is just wrong →
"logic bugs" → you need the right answer to catch one → exam with no answer key →
"oracle" → generating queries is easy, checking them isn't.

**Lines.**

> A: When a database crashes, at least you know about it. You get an error, someone
> gets paged, it gets fixed. The bugs in these four papers are the annoying kind, where
> the query runs fine, it comes back quickly, and the answer is just wrong. A row is missing,
> or a count is off. They're called logic bugs.
>
> And they're hard to catch for a really basic reason. To notice an answer is wrong, you
> need to know the right one. It's like grading an exam when nobody gave you the answer
> key. In testing, that answer key is called the oracle, and for random queries over
> random data there just isn't one. Tools can generate queries all day long. Knowing what
> each one should return is the hard part.

Sources: G03, G04.

---

### S03 · Ask twice · 02:00–03:00

**Screen.** Click 1: the exam page gets a second question, question 7, which is question
3 reworded. The student wrote `1` for one and `0` for the other. Click 2: a red mark
between the two answers. Click 3 (5 s): the title slide, *Should Not Matter*, with the
three first names and the course. Click 4: back to the exam. Prose on screen: title (3
words) + names.

**They learn.** Two ways of asking that must agree can catch a bug without an answer
key. Agreement proves nothing.

**Beats.** TA spots a reworded question → different answers → at least one is wrong →
that's the trick in all four papers → its name → title → it only works in one
direction.

**Lines.**

> A: But even without the key, you can still catch some mistakes. Say you're the TA, and
> you notice question 3 and question 7 are secretly the same question, just worded
> differently. If a student writes 1 for one of them and 0 for the other, you don't know
> which is right, but you know at least one of them is wrong.
>
> All four papers use that move on databases. You ask the same thing two ways that
> have to agree, and if the answers come back different, you've found a bug without ever
> knowing the right answer. The textbook name is metamorphic testing.
>
> *[title slide, 5 s, no talking over the title]*
>
> One limit, though, and it's important. If both answers agree, that doesn't prove anything.
> The student could be consistently wrong.

Sources: G05.

---

### S04 · Four knobs · 03:00–03:40

**Screen.** The red mark shrinks into the first of four slots in a row. Each slot gets
an icon as it is named: a pencil, a crane, an index tab, a clock. No labels. Small,
bottom-right, from click 5: `rebuilt in Docker · MySQL 8.0.32`. Prose on screen: 5
words.

**They learn.** Each paper changes one thing that shouldn't matter, and the examples on
screen really ran.

**Beats.** Each paper picks something that shouldn't change the answer → four things,
one per icon → we rebuilt one real bug per paper → one of them runs live later.

**Lines.**

> A: So each of these papers picks one thing that shouldn't change the answer, changes
> it, and checks whether the answer moves. How you write the query. How the tables were
> built. Extra stuff attached to the table, like indexes. And when things run, when
> two people write at the same time.
>
> ◆ For each paper we picked one real MySQL bug and got it running again in Docker on
> MySQL 8.0.32. So the query results on these slides really came out of that server,
> and we'll run one of them live later, fingers crossed.

Sources: G06, G07.

---

### S05 · Folding · 03:40–04:25

**Screen.** Click 1: `60 × 60 × 24` turns into `86400`. Click 2: a SQL query shown as a
grey bar of text with one boxed piece. The box is lifted out, run on its own (a small
arrow to a value) and the value drops back into the gap in blue. Prose on screen: 0
words. Bottom-right tag: `Zhang & Rigger · SIGMOD 2025`.

**They learn.** CODDTest precomputes a piece of the query, pastes the result back, and
expects nothing to change.

**Beats.** Compilers precompute constants → constant folding → optimizers do it too →
CODDTest does it from outside: lift the piece out, run it, paste back, compare.

**Lines.**

> A: The first paper is CODDTest, from SIGMOD 2025, and the idea comes from compilers.
> If your code says sixty times sixty times twenty-four, the compiler works that out
> once and just puts 86,400 there. That's constant folding. Query optimizers do the same
> thing inside the database.
>
> CODDTest does it from the outside. You take a piece of the query that has a fixed
> value, run that piece on its own, paste the result back in where it was, and run the
> whole query again. Nothing about the data changed, so you should get identical rows back.

Sources: G08, G09.

---

### S06 · Per row · 04:25–04:50 ✂

**Screen.** The boxed piece becomes `c0 + c1 > 0` next to a two-row table. Each row gets
its own small result (`true`, `false`), and the pair turns into a little two-column
lookup table that drops into the gap. Prose on screen: 0 words.

**They learn.** It also works for pieces whose value depends on the row.

**Beats.** Sometimes the piece depends on the row → compute it per row → keep a lookup
table → swap that in.

**Lines.**

> A: It even works when the piece depends on the row. Then they compute it for every row
> first, keep the results as a small lookup table, and swap that in instead. That's how
> they deal with things like correlated subqueries.

✂ If behind at 03:00: say only the first sentence and move on.

Sources: G10.

---

### S07 · The fork · 04:50–05:40

**Screen.** Click 1: a one-row table, column `c0`, value `1`, and a small tag
`BOOL · true`. Click 2: the query as a long grey bar, with a thin label above it:
`identical · 133 chars`. At its end the bar forks. Ink, top: `IN (SELECT MIN(t0.c0) FROM t0)`.
Blue, bottom: `IN (1)`. Click 3: results print, top: empty set (red bracket), bottom:
`1`. Prose on screen: 3 words.

**They learn.** Two queries that have to agree return a row and nothing.

**Beats.** One table, one row, true → the folded piece is a subquery, MIN = 1 → two
queries, a long identical middle → only the ending differs → folded returns the row,
original returns nothing → you can tell which is wrong here, but the tool doesn't need to.

**Lines.**

> A: This is the MySQL bug we rebuilt for this paper. One table, one boolean column,
> one row, set to true. The piece that gets folded is a subquery, the minimum of that
> column, and MySQL says that's 1.
>
> So we get two queries. This grey bar is about 130 characters of strange condition the
> tool generated, and it's identical in both. The only difference is at the end, where one
> asks for the minimum with a subquery, the other just says 1. *[click]*
>
> ◆ The folded one returns the row. The original returns nothing.
>
> Here you can actually work out which one's wrong, because the row is right there and
> it matches. The tool doesn't have to, though. Two answers that should match and
> don't is enough to file the bug.

Sources: G11, G12, G13.

---

### S08 · CODDTest results · 05:40–06:00

**Screen.** Large: `45`. Under it, smaller: `24 logic · 5 systems · 4 months`. Prose on
screen: 5 words.

**They learn.** 45 previously unknown bugs, 24 of them logic bugs, in five systems,
mostly through subqueries.

**Lines.**

> A: ◆ They ran it on and off for about four months against SQLite, MySQL, CockroachDB,
> DuckDB and TiDB, and found 45 bugs nobody knew about, 24 of them logic bugs like this
> one. Most of those came in through subqueries, partly because that's where they
> started looking.

**→ Handoff H1.** A hands over the clicker while saying "started looking". The one-row
table from S07 slides back to the centre.

Sources: G14.

---

## SPEAKER B · 06:00–11:50

### S09 · Tables have a history · 06:00–06:35

**Screen.** The one-row table rises and shows a stack of blank cards underneath (its
history). The cards fan out into a short timeline: `CREATE`, `ALTER`, `RENAME`, `ADD
FOREIGN KEY` (verbatim keywords, mono). Bottom-right tag: `Song et al. · VLDB 2025`.
Prose on screen: 0 words.

**They learn.** Schemas are built in steps, and the steps shouldn't matter.

**Beats.** Every example so far: the table is created once and never touched → real
projects: renames, keys, migrations → the schema has a history → DDLCheck: should the
history matter? → no → so test it.

**Lines.**

> B: Every example so far had the table created once and then left alone. Think about
> any project you've actually built, though. You create your tables, then two weeks later
> you rename one, add a foreign key, drop a column. The database you end up with has a
> history.
>
> DDLCheck, from VLDB 2025, asks a pretty reasonable question. If two databases end up
> with exactly the same schema, should it matter how they got there? Obviously not. So
> they test whether it does.

Sources: G15.

---

### S10 · The error · 06:35–07:10

**Screen.** Click 1: the real error line, in mono, every word faded to 20% except
`foreign key constraint fails` and `REFERENCES `t0``. Click 2: above it, MySQL's own
description of the same table, faded except `REFERENCES `t2``. Click 3: the `t0` turns
red. Prose on screen: 0 words (all verbatim).

**They learn.** MySQL rejects a valid insert and blames table `t0`, which doesn't
exist.

**Beats.** MySQL refuses a normal insert, and the parent row exists → the error blames
t0 → ask MySQL to describe the table: it says t2 → there is no t0.

**Lines.**

> B: This is MySQL refusing an insert. A completely normal one, the parent row is
> there. The error says the foreign key points at a table called t0. *[click]* Then we
> ask MySQL to describe that table, and it says the foreign key points at t2.
>
> ◆ And there is no t0 in this database anymore. It's blaming a table that doesn't
> exist.

Sources: G16, G17.

---

### S11 · Three statements · 07:10–07:50

**Screen.** Three blocks build left to right: a box labelled `t0`; a box `t1` with an
arrow to `t0`; then the `t0` label flips over like a card to read `t2`, and the arrow
follows it. Under the third block, in mono: `ALGORITHM COPY`. Prose on screen: 0 words.

**They learn.** The history behind it, and the cause the paper gives.

**Beats.** Create t0 → create t1 pointing at t0 → rename t0 to t2, by copying → paper:
MySQL doesn't refresh its internal schema info after renaming a table a foreign key
points to → so part of it still thinks the parent is t0.

**Lines.**

> B: This is how it got there. Create a table t0. Create t1, with a foreign key
> pointing at t0. Then rename t0 to t2, and the test case tells MySQL to do the rename by
> copying the table. Three statements, that's all.
>
> ◆ According to the DDLCheck paper, MySQL doesn't properly refresh its internal schema
> information after you rename a table that a foreign key points to.
>
> So some part of MySQL still thinks the parent is called t0, and the insert fails.

Sources: G18, G19.

---

### S12 · DDLCheck · 07:50–08:50

**Screen.** Click 1: two stacks of cards side by side. Left, in ink: the three-step
history, ending in the red `t0`. Right, in blue: two clean `CREATE` cards, and the inserted
value `1` sitting in the table (success shown by the stored value; no green). Click 2: the two stacks
shrink to icons: a long messy stack and a short neat one, both with arrows into `same
statements` → `compare`. Click 3: large `34`, smaller `29 new · 6 systems`. Prose on
screen: 7 words across three clicks.

**They learn.** The method in general, why the messy history matters, how they avoid
repeats, and the results.

**Beats.** Build the same schema directly → the insert works → that's DDLCheck in one
example → the tool: a long messy history, plus the shortest CREATE-only version →
the messy one is where the bugs are (20 of 21) → a graph to avoid testing the same
history twice → 34 bugs, 29 new, six systems → MariaDB had its own version.

**Lines.**

> B: Now build the same final schema directly. Create t2, create t1 pointing at t2, no
> renaming. Run that insert again, and it works fine. That's DDLCheck in one example.
>
> The real tool generates long, messy DDL histories, then writes the simplest version
> that should give you the same schema, just CREATE statements, and runs one set of
> statements against both. ◆ And the messy histories really are where the bugs are. In their
> analysis, 20 of the 21 schema bugs were triggered by the complicated sequence.
>
> ✂ They also keep a graph of how each table changed, so they don't waste time on a history
> they've basically already tested.
>
> ◆ In total, 34 bugs across six databases, 29 of them new. ✂ MariaDB, by the way, had
> its own version of this rename bug.

Sources: G20, G21, G22, G23.

---

### S13 · Strip it · 08:50–09:30

**Screen.** The table from S07 appears with three small tags stuck on it: an index tab,
a padlock (constraint) and a ruler (column settings). Click: a blue copy slides in to
the right, and the tags peel off it, leaving bare rows. Bottom-right tag: `Song et al.
· VLDB 2024`. Prose on screen: 0 words.

**They learn.** What metadata is, and Radar's raw-copy idea.

**Beats.** Same group in Beijing, flipped idea → metadata = everything that isn't the
data → the optimizer uses it for shortcuts → a raw copy: same data, metadata wiped →
same query on both → if they differ, a shortcut is broken.

**Lines.**

> B: Radar is from the same group, at the Institute of Software in Beijing, and it
> flips the idea around. Instead of building one database two ways, you take one
> database and strip it.
>
> Everything attached to a table that isn't the data itself, so indexes, constraints,
> that kind of thing, is metadata, and the optimizer uses it to take shortcuts. ◆ Radar
> makes a raw copy with the same data and the metadata wiped out, and runs the query, word for
> word, on both. If they disagree, one of those shortcuts is broken.

Sources: G24, G25.

---

### S14 · Live demo · 09:30–10:10

**Screen.** A terminal, light theme to match the paper, 28 pt font, already in the repo
folder. B types `./repro/radar_110125.sh` and runs it. The output ends with
`indexed_rows=1`, `raw_rows=0`, `PASS`. Prose on screen: 0 words.

**Fallback.** A clicks to the next slide, a recording of the same run. B says "Let's
just watch the recording" and nothing more. Don't apologise.

**They learn.** The opening query gives `1` on the indexed table and `0` on the raw copy.

**Beats.** The opening query is back → run it on both → indexed 1, raw 0.

**Lines.**

> B: And the query from the start of the talk is one of Radar's. I'll run it now, that
> query against the table with the index and against the raw copy. *[run, let it
> finish without talking]*
>
> Indexed: one. Raw copy: zero. And it's the same data in both.

Sources: G26.

---

### S15 · Open the table · 10:10–10:40

**Screen.** The table, finally opened: one row, value `0`, column tag
`DOUBLE ZEROFILL`, and next to it a small `≥ 0` mark. Large on the right, in serif:
`−1,123,870,957`. On the line about the vote, the vote slide's `1` comes back small in
the top-left corner and turns red (cut, no fade). Prose on screen: 0 words.

**They learn.** `0` is right, so the opening `1` was wrong (the vote payoff).

**Beats.** One row, zero → ZEROFILL means unsigned, no negatives → the query asks
whether −1.1 billion is in the column → no → the answer is 0 → back to the vote.

**Lines.**

> B: Here's the table. One row, and the value is zero. ◆ The column is ZEROFILL, which
> in MySQL also makes it unsigned, so it can't hold negative numbers at all.
>
> The query is asking whether minus 1.1 billion is in that column. It isn't. So the
> right answer is zero. *[look at the room]* So if you voted "right" at the start,
> sorry. "No idea" was the correct vote.

Sources: G27, G28.

---

### S16 · Inside the index · 10:40–11:10

**Screen.** The index as a small stack of cards (pages). The camera tilts and goes down
to the bottom card. A bracket shows the range being searched. The bracket should be
empty, but it covers the `0` entry. Graphite label: `schematic`. Prose on screen: 1
word.

**They learn.** The range scan treats an impossible comparison as possible.

**Beats.** With an index, MySQL computes a range to read → no negative number can match
an unsigned column → the range should be empty → MySQL treats it as possible, reads the
row, counts it → the raw copy has no range to get wrong.

**Lines.**

> B: Why does the indexed version get it wrong? With an index, MySQL doesn't have to
> check every row. It works out a range of values to look at and reads only those. A
> negative number can't match an unsigned column, so that range should be empty.
> ◆ MySQL's range scan treats the comparison as possible, reads the row anyway, and
> counts it. The raw copy has no index, so there's no range to get wrong.

Sources: G29, G30.

---

### S17 · Radar results · 11:10–11:50

**Screen.** Click 1: a funnel. `1,663` at the top, `42` at the bottom, `~3 weeks` along
the side. Click 2: a small tag `MySQL 8.0.32` lights up next to the funnel. Click 3: the
row of icons returns at the bottom of the frame (pencil, crane, index tab). Prose on
screen: 2 words.

**They learn.** 1,663 reports became 42 unique bugs, Radar tested the same MySQL
version we used, MySQL rated this bug Critical, and 15 bugs were found only by Radar.

**Beats.** 1,663 reports → three weeks → 42 unique bugs (fuzzer-triage joke) → they
tested MySQL 8.0.32, the same as us → rated Critical, fixed in 26.7.0 → head-to-head:
15 found only by Radar.

**Lines.**

> B: ◆ Their tool produced 1,663 bug reports, and it took them about three weeks to boil
> those down to 42 unique bugs. If you've ever had to go through fuzzer output, that
> sounds about right.
>
> ◆ They tested MySQL 8.0.32 too, the same version we used. MySQL rated this bug
> Critical, and the fix only shipped in version 26.7.0. And when they ran Radar head to
> head against three existing approaches, 15 of the bugs were found only by Radar.

**→ Handoff H2.** On "only by Radar", a clock drops into the fourth slot of the icon row.
C clicks it.

Sources: G31, G32, G33, G34.

---

## SPEAKER C · 11:50–18:00

### S18 · Two at once · 11:50–12:35

**Screen.** The clock grows and becomes a timeline running left to right. Two lanes
above one small table, labelled `T1` and `T2`. A grey band on T1's lane shows "not
committed yet". Prose on screen: 0 words (T1/T2 are labels).

**They learn.** What transactions and isolation levels are, what READ COMMITTED means,
and that with concurrency several outcomes can be correct.

**Beats.** Everything so far was one query at a time → real databases: many writers →
transactions → the isolation level decides what you see of others' unfinished work →
READ COMMITTED: only committed stuff → so there isn't one right answer anymore.

**Lines.**

> C: Everything so far happened one query at a time. Real databases have lots of people
> writing at once, and that's what transactions are for. Quick refresher, since it's
> been a while since undergrad for some of us. A transaction is a group of statements
> that should look like they happened all at once, and the isolation level decides how
> much of other people's unfinished work you get to see. In our example it's READ
> COMMITTED, which basically means you only ever see what others have already committed.
>
> That makes testing harder. With two transactions running together, there isn't a
> single right answer anymore. A few different outcomes can all be fine.

Sources: G35.

---

### S19 · The study · 12:35–13:30

**Screen.** Click 1: `35` (a stack of small bug cards). Click 2: `91%` of the cards
flip to show a blank face (no crash). Click 3: a small icon `≤5 × ≤5` (five lanes, five
ticks each). Click 4: two final tables side by side, `concurrent` and `one at a time`,
with a `=?` between them. Bottom-right tag: `Cui et al. · VLDB 2025`. Prose on screen: 4
words.

**They learn.** WriteCheck studied 35 critical bugs: 91% silent, almost all triggered
by tiny tests. Its oracle compares the final table with a one-at-a-time run.

**Beats.** WriteCheck starts with a study → 35 real critical bugs, six databases → 91%
silent → almost all triggerable with ≤5 transactions of ≤5 statements → hence the title
→ so they only check the final table → would a one-at-a-time run give this table? →
the name.

**Lines.**

> C: WriteCheck, also VLDB 2025 and also from that group, starts with a study. ◆ They
> collected 35 real critical transaction bugs from six databases and looked at what they
> had in common. About 91% of them were silent, so no crash, just a wrong final state.
> And almost all of them could be triggered by tiny tests, at most five transactions,
> at most five statements each.
>
> That's where the title comes from, *Simple Testing Can Expose Most Critical
> Transaction Bugs*. So their check is simple too. They ignore what the queries read
> along the way and look only at the final table. Would running the same transactions
> one at a time, taking turns, give you this table? If it wouldn't, something's off.
> They call that write-specific serializability.

✂ If behind at 11:50: drop the 91% sentence.

Sources: G36, G37, G38.

---

### S20 · Whose turn · 13:30–13:55

**Screen.** The two lanes again. As each transaction commits, its lane slides into a
single-file queue on the right in commit order. Prose on screen: 0 words.

**They learn.** The turn order is the commit order, so no expected answer is needed.

**Lines.**

> C: The obvious question is which order they take turns in. ◆ Their study found that
> "whoever committed first goes first" works for every violation they looked at. So
> that's what they use, and they never need to know the correct answer in advance.

Sources: G39.

---

### S21 · The cast · 13:55–14:30

**Screen.** Click 1: a small source tag `Troc · ICSE 2023 · public test case` sits
top-right, in graphite, and stays until S24. Click 2: the table, three rows: `NULL 1`,
`2 2`, `NULL 3`, columns `a` and `b`. Click 3: two cards, `T1: a = 10` and
`T2: b = 20 where a`, in mono. Prose on screen: 0 words beyond the tag.

**They learn.** Where the example comes from (disclosed), the table and the two
transactions.

**Beats.** Honest note: the bug report is restricted → we used Troc's public test case
and Troc's checker → Troc: an earlier tool by the same group → the table → T1 → T2 →
"where a" means non-zero → READ COMMITTED.

**Lines.**

> C: ◆ One honest note about this example. The MySQL bug report for it is restricted,
> so we used the public test case from Troc, an earlier tool by the same group from
> ICSE 2023, and we checked it with Troc's checker, not with WriteCheck's.
>
> The setup is tiny. A table with columns a and b, three rows, and the first and third
> rows have no value for a. T1 sets a to 10 everywhere. T2 sets b to 20 wherever a is
> true, which in MySQL means wherever a is a non-zero number. Both run at READ
> COMMITTED.

Sources: G40, G41, G42.

---

### S22 · The wait · 14:30–15:05

**Screen.** The two lanes, with the steps as ticks passing a reading line. When T2's
update reaches the line, everything stops. A small clock readout,
`23:17:11.958 → 23:17:14.023`, runs for real. Then the line `2-1: time out` appears in
mono. Prose on screen: 0 words.

**They learn.** T2 blocks on T1, the pause is real (about two seconds in Troc's log),
then T1 commits.

**Beats.** T1 starts and updates every row → T2 starts, tries its update, has to wait →
(two seconds of real silence) → that's the real pause from the log → T1 commits, T2
continues.

**Lines.**

> C: Here's the order they run in. T1 starts and updates every row. T2 starts and tries
> its update, but T1 hasn't committed yet, so T2 has to wait. *[click, then say nothing
> while the clock runs, about 2 seconds]*
>
> ◆ That pause is the real one from Troc's log. About two seconds after the
> schedule starts, it marks T2's update as timed out. Then T1 commits, and T2 goes ahead.

Sources: G43, G44.

---

### S23 · The twins · 15:05–15:50

**Screen.** Click 1: after T1's commit, every `a` in the table turns to `10`. Click 2:
rows 1 and 3 slide next to each other; row 2 stays dim between them. Click 3: the final
values print, row 3 `10 20` and row 1 `10 1`. Row 1's `1` turns red. Prose on screen: 0
words.

**They learn.** Rows 1 and 3 started identical, went through the same two
transactions, and ended up different.

**Beats.** After T1 commits, every a is 10 → T2's condition is true for every row → so
every b should become 20 → look at rows 1 and 3: identical to begin with, the same
transactions touched both → (pause) → row 3 got 20, row 1 still has 1 → nothing the
transactions read can tell them apart.

**Lines.**

> C: So once T1 commits, every a is 10. T2's condition is true for every row, which
> means every b should end up 20.
>
> Look at the first and third rows for a second. They started out identical, no value
> for a. The same two transactions went through both of them. *[click, pause 3 s]*
>
> ◆ The third row got its 20. The first row still has 1. And nothing either transaction
> reads can tell those two rows apart.

Sources: G45, G46.

---

### S24 · Verdict · 15:50–16:30

**Screen.** Click 1: commit order, `T1 → T2`, gives a blue table with `20` in every
`b`. Next to it, the observed table with the red `1`. Click 2: the Troc tag leaves.
Large `22`, smaller `11 new critical · 6 systems`. Prose on screen: 4 words.

**They learn.** In commit order every b should be 20, so this state gets flagged.
WriteCheck's own results. The talk's counts don't rank anything.

**Beats.** In commit order, T1 then T2, all 20 → MySQL's table doesn't match → that's
what WriteCheck's rule flags (we checked by hand) and Troc flags it too → WriteCheck:
22 violations, 11 new critical, six databases → a word about comparing numbers.

**Lines.**

> C: In commit order, T1 then T2, every b ends up as 20. What MySQL actually left behind
> doesn't match that. ◆ So this is exactly the kind of state WriteCheck's rule would
> flag. We worked that part out by hand, and Troc's checker flags it too.
>
> ◆ WriteCheck itself found 22 of these violations across six databases, 11 confirmed
> as new critical bugs. And one thing about all the numbers today. They come from
> different tools, different systems and different setups, so please don't line them up
> and rank anything.

Sources: G47, G48, G37.

---

### S25 · The fifth slot · 16:30–17:05

**Screen.** The row of four icons comes back, and a fifth slot appears with an empty
blue outline. Prose on screen: 0 words.

**They learn.** The method works as a template, and the class proposes a fifth slot.

**Lines.**

> C: Four things that shouldn't change an answer, four papers. What would you put in the
> fifth slot? *[wait a full 5 seconds; take one answer; respond honestly in one
> sentence]*
>
> *[Fallback]* We argued about this one. The order you insert the rows in. Unless the
> query asks for an order, it shouldn't change anything you get back.

Sources: G49 (fallback).

---

### S26 · One answer · 17:05–18:00

**Screen.** The blue outline of the fifth slot grows into a full empty pane on the
right. On the left, in mono: `SELECT VERSION();` and `8.0.32`. Nothing else, and the
slide holds until "Questions?". Prose on screen: 0 words.

**They learn.** Every answer they get from a database comes alone, with no second
answer to compare it against.

**Beats.** Back to the vote → every answer you've ever gotten looked like this: one
result, nothing next to it → most were probably fine → these papers are about filling
this side → questions.

**Lines.**

> C: Last thing. Think back to the vote at the start. Pretty much every answer you've
> ever gotten from a database looked like this one, a single result with nothing next
> to it to compare against. Even this one, which is literally just the version number.
> Most of them were probably fine. *[point at the empty pane]* These four papers are
> about what you could put over here.
>
> *[pause 2 s]*
>
> That's it from us. Questions?

Sources: G01.

---

## Words on screen, whole talk

Prose words (not SQL, numbers or icons): S02 2 · S03 3 + names · S04 5 · S05 0 ·
S07 3 · S08 5 · S12 7 · S16 1 · S17 2 · S19 4 · S24 4 · plus source tags. About 36
words of prose across 26 scenes, down from about 800 in v1.
