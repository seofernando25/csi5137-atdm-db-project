# *Should Not Matter* — screenplay

Phases 4 and 5 together: the shot list and the narration, scene by scene. Depends on
`02_timing.md` (beat B*nn* = scene SC *nn*) and `03_visual_grammar.md` (device IDs V, C,
T, Y). Fact references `[Fnn]` point to `05_fact_ledger.md`. Sound cue IDs `Snn` and
`Mnn` point to `06_sound.md`.

**Running time 18:00.** Narration is read by one voice (the presenter), recorded in
advance. Captions burned in throughout (not repeated below).

**How to read a scene.**

- The header gives the scene's time slot, energy (E) and seconds of silence.
- **Changes:** what the audience knows at the end of the scene that it did not know at
  the start.
- The shot table gives each shot. "Cut in" and "Cut out" name the semantic job of the
  transition (`02_timing.md` has the full map).
- **V.O.** is the narration, timecoded. `[—n s—]` marks silence and `[F..]` marks a fact
  reference. The word count is given at the end of each block.
- `mono` means verbatim machine text in IBM Plex Mono, copied exactly from the named
  file.

---

## COLD OPEN

### SC 01 · One answer · 00:00–00:32 (32 s) · E2 · silence 15 s

**Changes:** a real query returned `1` on MySQL 8.0.32, with no error.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 01A | 00:00 | 2 | Blank paper, ledger rule. Top-left in sans: `MYSQL 8.0.32`. A mono cursor blinks at the optical centre. | Locked. Nothing to reveal yet. The empty page is the subject. | First frame, no fade-in. | — | Room tone S01 |
| 01B | 00:02 | 6 | The query is typed at 12 characters a second, the only typing in the film (V1): `SELECT COUNT(*) FROM t0 WHERE (IFNULL(-1123870957, '')) IN (t0.c0);` [F02] | Locked. The typing is the motion. | Continuous | — | Key ticks S02, one per character |
| 01C | 00:08 | 24 | One line below, printed whole in one frame: `1` [F03]. Nothing else: no table border, no timing line, because the script's client prints only the value (`-Nse`). | Locked for 24 s. The camera refuses to help by moving. It holds the same framing to the end of SC 02. | Continuous | **Hold** into SC 02 (no cut) | Print tick S03 on `1`, then room tone |

**V.O.**

```
[—00:00–00:10 silence: room tone, typing, print tick—]
00:10  This query ran on MySQL 8.0.32, in a Docker container, for this
       project. [F01][F02] It finished. It printed one number, and the
       number is one. [F03] No error. No warning.
00:22  [—2 s—]
00:24  Is that the right answer?
00:27  [—00:27–00:32 silence—]
```

Words: 33.

---

### SC 02 · You are the oracle · 00:32–00:55 (23 s) · E1 · silence 8 s

**Changes:** the audience cannot judge that answer without the table and an afternoon.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 02A | 00:32 | 23 | Same frame as 01C, still. At 00:44 a graphite label prints beside `t0`: `CONTENTS: NOT SHOWN`. | Locked. The 18 s hold (from 00:08 to 00:55 the frame never changes, apart from the label) is the longest the audience has been asked to look at one number. | **Hold** from SC 01 | **T2: hard cut into silence** → title. Emotional reset. | Room tone only. No music has played yet. |

**V.O.**

```
00:32  Take your time.
00:34  [—3 s—]
00:37  You can't tell. Neither could we. You'd need the contents of t0, and
       an afternoon with the query. A test generator has already written the
       next one. [F07]
00:50  [—00:50–00:55, 5 s silence—]
```

Words: 30.

**Director's note.** The label `CONTENTS: NOT SHOWN` is the only on-screen hint, and it
is true. The table is hidden from the audience, not misrepresented. It is shown in
SC 20.

---

### SC 03 · Title · 00:55–01:05 (10 s) · E1 · silence 10 s

**Changes:** the film's title, and that it is a student project.

| Shot | Time | Dur | On screen | Camera | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 03A | 00:55 | 10 | Paper. Centred serif 96 pt: **Should Not Matter**. Below, sans 20 pt graphite: `A CSI 5137 PROJECT · UNIVERSITY OF OTTAWA · [AUTHORS]`. | Locked. | **T2** from SC 02 | **T1: register change**, from question to definition | Room tone, 1 s lower than in SC 02 |

No V.O.

The subtitle names the course and not the content. A title that listed the four papers
would summarise the film (rule 9).

---

## ACT I — THE MISSING ANSWER

### SC 04 · Wrong, not broken · 01:05–01:40 (35 s) · E2

**Changes:** a logic bug returns a plausible wrong result and raises no error.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 04A | 01:05 | 16 | A ledger page headed in sans `HOW A DATABASE FAILS`. Two entries print in serif as they are named: `Crash — the server stops.` and `Error — a code and a message.` | Locked. A list being written needs no camera. | **T1** from title | — | Print tick S03 per entry |
| 04B | 01:21 | 19 | Third entry: `Logic bug — a result.` Next to it, the `1` from SC 01, small, in its original mono. Below in graphite serif: `same type · same format · nothing to report` | Locked. | Continuous | **T4: evidence handoff**. The `1` stays exactly where it is as the page around it changes. | Print tick |

**V.O.**

```
01:06  Most failures announce themselves. A crash stops the server. An error
       comes with a code and a message.
01:15  A logic bug is a different kind of failure. The query succeeds, and the
       result is wrong. It has the right type and the right format, and it
       looks exactly like a correct result. The papers in this project call
       these bugs silent [F06], because nothing tells you they happened.
01:38  [—2 s—]
```

Words: 67.

---

### SC 05 · The missing column · 01:40–02:15 (35 s) · E2 · silence 3 s

**Changes:** testing needs an expected answer, and nobody has one for generated SQL.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 05A | 01:40 | 35 | A three-column ruled table, headers in sans: `QUERY · EXPECTED · ACTUAL`. QUERY holds the SC 01 query (mono, shortened with `[…]`). ACTUAL holds `1`, unmoved from 04B. **EXPECTED is empty.** | Locked. The empty cell is the subject, and nothing on screen may compete with it. | **T4** from SC 04 | **T7: inversion**. The empty cell is filled with a question, not an answer. | Room tone. 3 s of silence while the empty cell holds |

**V.O.**

```
01:41  A test is a comparison: what the system did, against what it should
       have done. Write a test for the query we started with, and this
       column stays empty. Nobody wrote down the expected answer, because
       nobody knows it. [F07]
01:56  [—3 s—]
01:59  That is the test oracle problem. For generated queries over generated
       data, generating is the easy half. Judging is the hard one.
```

Words: 61.

---

### SC 06 · Ask twice · 02:15–02:55 (40 s) · E3 · **hard moment 2**

**Changes:** a disagreement between two executions proves a bug without an oracle, and an
agreement proves very little.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 06A | 02:15 | 14 | The EXPECTED cell fills, in blue serif (V4, first comparator): `a second execution that must give the same answer`. | Locked. | **T7** from SC 05 | — | **Motif M1, first statement:** one note, then the same note again (unison) as the blue text prints |
| 06B | 02:29 | 14 | Under the table, two outcome lines print in serif: `differ → at least one is wrong` and `agree → both may still be wrong` | **C2 not used.** Locked. Both outcomes must be on screen together, since the limit is half of the method. | Continuous | — | Print ticks |
| 06C | 02:43 | 12 | The page holds. Bottom-right citation tag: `CODDTEST · DDLCHECK · RADAR · WRITECHECK`. | Locked. | Continuous | **T1: register change** to the plain record | Room tone |

**V.O.**

```
02:16  The four papers in this project take the same way out. Don't predict
       the answer. Build a second execution that has to give the same answer
       as the first, run both, and compare. [F08]
02:30  If they disagree, at least one of them is wrong, and you know that
       without knowing which.
02:37  If they agree, you've learned very little. Both could be wrong in the
       same way. [R1]
02:45  [—room tone to 02:55; motif does not repeat—]
```

Words: 65.

**Why this is hard.** The method needs 40 s, and its limit has to arrive in the same
breath as the method. If the limit came later it would sound like a disclaimer. Here it
is half of the idea. The unison of M1 is the sound of agreement. The audience hears it
once now, and the film detunes it at the first disagreement (SC 10).

---

### SC 07 · What we did, exactly · 02:55–03:50 (55 s) · E2

**Changes:** four papers, four bugs, one pinned version, assertion scripts; not the
papers' campaigns; the transaction case uses Troc's oracle, not WriteCheck.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 07A | 02:55 | 30 | A lab-notebook record page, sans headings, serif entries, printing as they are spoken:<br>`PAPERS` — CODDTest · Zhang & Rigger · PACMMOD/SIGMOD 2025 / DDLCheck · Song et al. · PVLDB 2025 / WriteCheck · Cui et al. · PVLDB 2025 / Radar · Song et al. · PVLDB 2024<br>`BUGS` — MySQL #111241 · #114904 · #104833 · #110125<br>`SYSTEM` — MySQL 8.0.32 in Docker, pinned<br>`CHECK` — one script per bug that asserts the disagreement | Locked. A record is read top to bottom. The camera does not lead the eye. | **T1** from SC 06 | — | Print tick per entry |
| 07B | 03:25 | 25 | A fifth entry prints: `NOT DONE` — the papers' testing campaigns · the papers' evaluations. Then the lower-third V10 makes its first appearance, under the #104833 entry: `TRANSACTION REPLAY · TROC MVCC ORACLE · a6d50e3 · NOT WRITECHECK`. | Locked. | Continuous | **T3: match on token**. Everything cuts away except the word `CODDTest`, which stays in place and opens chapter 1. | Print tick. Lower-third arrives without sound, the same way it will leave. |

**V.O.**

```
02:56  Here is what we did, so you can hold us to it.
02:59  We read four recent papers: CODDTest, from SIGMOD 2025; DDLCheck and
       WriteCheck, from VLDB 2025; and Radar, from VLDB 2024. [F08] For each,
       we took one MySQL bug of the kind its check is built to catch, and
       reproduced it in Docker against one pinned version, MySQL 8.0.32,
       with a script that fails unless the disagreement shows up. [F01][F09]
03:25  We did not rerun the papers' testing campaigns, or their evaluations.
       [F09]
03:30  And one substitution, stated now. The transaction case replays a
       published test case from an earlier tool, Troc, and checks it with
       Troc's oracle, not with WriteCheck. [F10][F11]
03:47  [—3 s—]
```

Words: 107.

---

## ACT II.1 — HOW IT IS WRITTEN (CODDTest) · told forward

### SC 08 · Folding · 03:50–04:25 (35 s) · E3

**Changes:** CODDTest evaluates part of a query and substitutes the value, and the results
must not change.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 08A | 03:50 | 14 | `CODDTest` stays where it was in 07B. Above it in serif: `60 × 60 × 24` then, on the next line, `86400`. Graphite label: `CONSTANT FOLDING (COMPILERS)`. | Locked. | **T3** from SC 07 | — | Print tick |
| 08B | 04:04 | 21 | The compiler lines go graphite. Three serif steps print: `1  take a part of the query with a fixed value` / `2  run that part alone` / `3  put the value back in its place`. Citation tag: `ZHANG & RIGGER · PACMMOD 2025 · §3.1`. | Locked. | Continuous | **T6: scale jump in**, from the idea to the real table | Print ticks |

**V.O.**

```
03:51  CODDTest borrows from compilers. A compiler that sees sixty times
       sixty times twenty-four writes eighty-six thousand four hundred, and
       the program must not notice. That's constant folding. [F12]
04:04  CODDTest does it to SQL. Take a part of a query that has a fixed
       value, run that part on its own, and paste the value back in. The
       original query and the folded one have to return the same rows. [F13]
```

Words: 68.

---

### SC 09 · One row, one value · 04:25–04:50 (25 s) · E2

**Changes:** on this table, the subquery evaluates to `1`.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 09A | 04:25 | 10 | mono: `CREATE TABLE t0(c0 BOOL); INSERT INTO t0 VALUES (true);` [F14] Under it, a one-cell ruled grid: header `c0`, value `1`. Sans tag: `MYSQL #111241`. | Locked. | **T6** from SC 08 | — | Print tick |
| 09B | 04:35 | 15 | Labelled `A — AUXILIARY QUERY` (the paper's term): mono `SELECT MIN(t0.c0) FROM t0;` and its result `1` (blue: this is the value that will build the comparator). | **C2 push-in #1**: 4 s, from the full table and query to just the `1`. It reveals the value the next scene depends on, and stops when the `1` is the largest object in frame. | Continuous | **T4: evidence handoff**. The blue `1` stays fixed and the folded query is built around it. | Print tick |

**V.O.**

```
04:26  The case we reproduced is MySQL bug one-one-one-two-four-one. One
       table, one boolean column, one row, set to true. [F14]
04:35  The part CODDTest folds is a subquery: the smallest value in that
       column. Run it alone and MySQL answers one, which is how it stores
       true. [F13][F14]
```

Words: 44.

---

### SC 10 · 133 characters in common · 04:50–05:35 (45 s) · E4 · silence 6 s

**Changes:** two queries that share 133 characters and differ only in `(1)` against a
26-character subquery return a row and nothing.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 10A | 04:50 | 14 | mono 28 pt across two lines: the shared text of both queries, printed once: `SELECT t0.c0 FROM t0 WHERE (('0') NOT REGEXP ((((t0.c0)) NOT LIKE (CASE t0.c0 WHEN 76 THEN 0.7 ELSE t0.c0 END ))) AND (t0.c0 IN (` … `)));` with a gap where they differ. [F15][F16] | **C1 lateral track, the only one in the film**: 11 s along the 129-character prefix at reading pace (about 12 characters a second). It reveals that the queries really are the same for that whole length, and it stops at the first character that differs. | **T4** from SC 09 | — | Room tone |
| 10B | 05:04 | 10 | At the gap the line forks (V2, smallest size): left branch in ink, labelled `O — ORIGINAL`: `SELECT MIN(t0.c0) FROM t0 `. Right branch in blue, labelled `F — FOLDED`: `(1)`. Graphite underline (V11 #1) under each branch. | Locked on the fork. | Continuous | — | Print tick for each branch |
| 10C | 05:14 | 21 | Results print under each branch. F: `1`. O: `<empty>` (verbatim from the result file). **Cut** (not animated): `<empty>` turns vermilion (V3 #1). The first red in the film. | Locked. | Continuous | **Hold**, no cut. The meaning changes and the frame does not. | Print ticks, then **M1 detuned**: the motif's second note comes a semitone flat, at the cut to red. Then 6 s silence. |

**V.O.**

```
04:51  Now the two queries. Read along with the camera. They share their
       first hundred and twenty-nine characters, and their last four. [F16]
05:03  In between, the original asks for the smallest value in t0. The
       folded query just says one. Two queries that must agree.
05:14  [—print, red, detuned motif; 05:14–05:20, 6 s silence—]
05:21  The folded one returns the row. The original returns nothing. [F15]
       The answer depends on how the question was written, and on nothing
       else.
```

Words: 66.

**Visual job.** The screen gives the result 7 s before the voice does. For 6 s the only
information is the red `<empty>` under `O` against the `1` under `F`, which is enough
muted. The voice then states the result in ten words, for listeners who cannot see
the screen (`08_audit.md` §4), and adds what it means.

---

### SC 11 · Which one is wrong · 05:35–06:00 (25 s) · E3

**Changes:** you can work out that the original is wrong here, but the tool does not need
to.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 11A | 05:35 | 25 | Same frame as 10C. At 05:40 the one-cell grid from 09A reprints small, top-right, value `1`, so the row is visible while it is reasoned about. | Locked. | **Hold** from SC 10 | **T1**. The List enters at the bottom-left (SC 12). | **M2 "Fold"** under (entered 05:30) |

**V.O.**

```
05:36  Which one is wrong? The row is in the table, its value is one, and
       the rest of the condition is the same in both queries. The folded
       query shows the row passes it. The original lost a row. [F14][F15]
05:52  But CODDTest never has to make that argument. The disagreement is the
       report.
```

Words: 52.

---

### SC 12 · List, line 1 · 06:00–06:20 (20 s) · E2

**Changes:** the first thing that should not matter is how a query is written.

| Shot | Time | Dur | On screen | Camera | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 12A | 06:00 | 20 | The SC 10 frame goes graphite. Bottom-left, the List (V5 #1, serif 36 pt). Heading in sans: `SHOULD NOT MATTER`. Line: `1  how a query is written`. | Locked. | **T1** | **T7: inversion of order**. Hard cut into chapter 2, which starts at its end. | Print tick. M2 continues and is cut with the picture at 06:20. |

**V.O.**

```
06:01  So: a first entry for a list. How a query is written should not change
       its answer.
06:08  The next entry is bigger than a subquery.
06:12  [—2 s—]
```

Words: 25.

---

## ACT II.2 — HOW IT WAS BUILT (DDLCheck) · told backward

### SC 13 · The error first · 06:20–06:55 (35 s) · E3 · silence 6 s

**Changes:** the error names `t0`, and the schema says `t2`.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 13A | 06:20 | 14 | Hard cut. Full frame, mono 28 pt, **in ink**: the verbatim error from `results/ddlcheck_114904.txt` [F19]:<br>`ERROR 1452 (23000) at line 1: Cannot add or update a child row: a foreign key constraint fails (`ddl114904_evolved_20260928191709_25627`.`t1`, CONSTRAINT `t1_ibfk_1` FOREIGN KEY (`c1`) REFERENCES `t0` (`c2`) ON UPDATE CASCADE)`<br>Sans tag: `MYSQL #114904`. | Locked. The audience reads it in silence (6 s), then the voice comes in. | **T7** from SC 12 | — | Print tick, 6 s room tone |
| 13B | 06:34 | 21 | Above the error, the server's own description of `t1` prints (mono, shortened with `[…]`): `CONSTRAINT `t1_ibfk_1` FOREIGN KEY (`c1`) REFERENCES `t2` (`c2`) ON UPDATE CASCADE` [F18]. Graphite underline (V11 #2) under `t2`. At 06:46, **cut**: `t0` in the error turns vermilion (V3 #2). | Locked. Both texts have to stay readable at once, and any move would crop one. | Continuous | **T5: time jump backward** | Print tick. At the red cut: **M1 detuned, second statement**, quieter than in SC 10. |

**V.O.**

```
06:20  [—6 s silence while the error is read—]
06:26  This is the second bug, and we are starting at the end. An insert into table t1 was refused. The error says the foreign
       key points at a table called t0. [F19]
06:38  Ask the same server to describe t1, and it says the key points at t2.
       [F18] There is no table t0 in this database. [F17]
06:48  [—red cut, detuned motif—]
```

Words: 54.

The run ID in the database name is printed exactly as captured. Shortening it would mean
editing the machine's words.

---

### SC 14 · Rewind · 06:55–07:35 (40 s) · E3

**Changes:** the schema reached this state through three statements, and the name `t0`
comes from the first.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 14A | 06:55 | 3 | **The paper scrolls backward** (V7 #1): the error and schema slide down and off, and the page above them comes into view. | Camera locked. The paper moves, because time is moving in the subject: this is the history being rewound. | **T5** from SC 13 | — | Paper slide S04, reversed |
| 14B | 06:58 | 37 | The history prints forward, one statement at a time, numbered in sans, mono 28 pt [F17]:<br>`1  CREATE TABLE t0 (c2 FLOAT8, PRIMARY KEY (c2));`<br>`2  CREATE TABLE t1 (c1 FLOAT8 UNIQUE, FOREIGN KEY (c1) REFERENCES t0(c2) ON UPDATE CASCADE);`<br>`3  ALTER TABLE t0 RENAME AS t2, ALGORITHM COPY;`<br>`4  INSERT INTO t2 (c2) VALUES (1);`<br>then `INSERT INTO t1 (c1) VALUES (1);` and the 1452 error, small, in ink, with `t0` in vermilion. | Locked. Each statement prints as it is named. | Continuous | **Fork**: the page splits down the middle, into SC 15 | Print tick per statement |

**V.O.**

```
06:56  So go back.
06:59  The database was built in three statements. Create a parent table, t0.
       Create t1, with a foreign key into t0. Then rename t0 to t2, and tell
       MySQL to do it by copying the table. [F17]
07:13  Put the value one into t2. Then insert one into t1. That insert should
       succeed: the parent row exists. [F17]
07:23  The rename happened. Something inside the server is still using the
       old name. [F18][F19]
```

Words: 70.

---

### SC 15 · The direct build · 07:35–08:10 (35 s) · E4 · silence 4 s

**Changes:** the same final schema, built directly, accepts the same insert.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 15A | 07:35 | 20 | Paired frame (V2, half-frames). Left in ink, labelled `db_gen — GENERATED HISTORY`: the SC 14 history, shortened with `[…]`, ending in the red `t0`. Right in blue, sliding in from the right (motion law 3), labelled `db_syn — CREATED DIRECTLY`: mono `CREATE TABLE t2 (c2 FLOAT8, PRIMARY KEY (c2));` / `CREATE TABLE t1 (c1 FLOAT8 UNIQUE, FOREIGN KEY (c1) REFERENCES t2(c2) ON UPDATE CASCADE);` / `INSERT INTO t2 (c2) VALUES (1);` / `INSERT INTO t1 (c1) VALUES (1);` [F20] | Locked. | **Fork** from SC 14 | — | Print ticks on the right |
| 15B | 07:55 | 15 | Under the right half, mono: `direct_schema_inserted_value=1` [F20]. | Locked. | Continuous | **T6: scale jump out**, from this case to DDLCheck's method | Print tick, then 4 s room tone |

**V.O.**

```
07:36  Now build the same final schema directly. Create t2 first, then t1,
       pointing at it. No rename. Same tables, same columns, same key, same
       rows. [F20]
07:50  [—print; 4 s silence—]
07:56  The insert goes through. [F20] Two databases with the same final
       schema, and they disagree about whether one row is allowed to exist.
```

Words: 47.

---

### SC 16 · Two sequences · 08:10–08:40 (30 s) · E2

**Changes:** DDLCheck automates this. It compares a generated DDL history with a
synthesised CREATE-only history.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 16A | 08:10 | 30 | The two halves shrink to labelled boxes in a serif diagram, taken from the paper's own terms: `seq_gen` (long, many kinds of DDL) → `db_gen`; `seq_syn` (only CREATE) → `db_syn`; both → `same SQL statements` → `compare results`. Citation: `SONG ET AL. · PVLDB 2025 · ABSTRACT, §3`. | **C3 is not used.** This is a cut to a new scale, not a pull-back: the method is a different object from the case, not a wider view of it. | **T6** from SC 15 | **T1**. The List returns. | Print ticks |

**V.O.**

```
08:11  DDLCheck does this automatically. It generates a long DDL history with
       many kinds of statements, then synthesises a short one, made only of
       CREATE statements, that should produce the same schema. Then it runs
       the same SQL on both databases. [F21]
08:26  Any difference in what comes back is a schema-related bug. Our case
       needs three statements. The histories in the paper are far more
       complex. [F21]
```

Words: 64.

---

### SC 17 · List, line 2 · 08:40–09:00 (20 s) · E2

**Changes:** the second thing that should not matter is how a schema was built.

| Shot | Time | Dur | On screen | Camera | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 17A | 08:40 | 20 | The List (V5 #2), now 44 pt and lower-centre: `1  how a query is written` / `2  how a schema was built`. | Locked. | **T1** | **T3: match on token**. The whole cold-open frame returns, at full size. | Print tick |

**V.O.**

```
08:41  Second entry: how a schema came to be should not change what it does.
08:47  The third entry takes us back to the start of this film, to a number we
       couldn't check.
08:55  [—5 s—]
```

Words: 32.

---

## ACT II.3 — WHAT IT IS STORED WITH (Radar) · callback

### SC 18 · The return · 09:00–09:25 (25 s) · E3 · silence 5 s · **hard moment 3, part 1**

**Changes:** the film is returning to the opening `1`, and now has a way to test it.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 18A | 09:00 | 25 | **The SC 01 frame, exactly** (V6 #2): `MYSQL 8.0.32`, the query, `1`. The query is already printed: nobody is typing it this time. | Locked for 25 s. | **T3** from SC 17 | **C3 pull-back reveal** into SC 19 | Room tone identical to SC 01 (the same recording, so the audience recognises the room) |

**V.O.**

```
09:00  [—5 s silence: recognition—]
09:05  This is the query from the start, and the number it returned.
09:09  Then, all we could do was look at it. Now we know what to do with an
       answer we can't check: ask again, with something changed that
       shouldn't matter.
```

Words: 41.

---

### SC 19 · The raw copy · 09:25–10:00 (35 s) · E4 · silence 5 s · **hard moment 3, part 2**

**Changes:** the same data without the index returns `0`.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 19A | 09:25 | 4 | The cold-open frame slides left to fill the left half. Its label appears above it: `INDEXED · t0 WITH INDEX i0`. | **C3 pull-back #1**: 4 s. It reveals the empty right half where a second database will go, and stops when that half is entirely in frame. | Continuous from SC 18 | — | Paper slide S04 |
| 19B | 09:29 | 18 | The right half, in blue (V2 at full-frame size, the largest pair in the film): label `RAW COPY · SAME ROWS, NO INDEX`. The same query text prints whole in one frame, not typed. | Locked. | Continuous | — | Print tick |
| 19C | 09:47 | 13 | Under the right query: `0` [F04]. **Cut**: the left `1` turns vermilion (V3 #3). | Locked. | Continuous | **T6: scale jump in**, into the table | Print tick. At the red cut, **M1 detuned, third statement**: both notes now sustained, longer than before. Then 5 s silence. |

**V.O.**

```
09:26  Radar's idea is to build a raw copy: the same data, with the metadata
       stripped away. Then run identical query text on both. [F22]
09:36  Here the original table has an index on its column. The raw copy
       doesn't. [F05]
09:47  [—print 0, red cut, motif; 09:47–09:52, 5 s silence—]
09:52  The raw copy says zero. One of these two is the answer you couldn't
       judge nine minutes ago. [F04]
```

Words: 55.

---

### SC 20 · Open the table · 10:00–10:30 (30 s) · E4

**Changes:** the table holds one row with the value 0. So `0` is right, and the opening
`1` was wrong.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 20A | 10:00 | 30 | Under the paired frame: mono `CREATE TABLE t0 (c0 DOUBLE ZEROFILL);` / `INSERT INTO t0 (c0) VALUES (0);` [F05], with a one-cell grid holding `0`. To its right, in serif, the constant from the query: `−1,123,870,957`. The label `CONTENTS: NOT SHOWN` from SC 02 is reprinted in graphite and then replaced by `CONTENTS: ONE ROW`. | **C2 push-in #2**: 4 s, from both halves to the table and the constant. It reveals what SC 02 hid, and stops when the row and the constant fill the frame. | **T6** from SC 19 | **C4 depth descent** into the index | Print ticks. **M3 "Range"** enters at 10:21, after "Zero is right." |

**V.O.**

```
10:01  Now open the table. One row. Its value is zero. [F05] The column is a
       DOUBLE with ZEROFILL, which in MySQL also makes it unsigned. [F23]
10:11  The query asks whether minus one billion, one hundred and twenty-three
       million and change is in that column. It isn't. Zero is right. [F02]
10:21  The one at the start of this film was wrong, and you had no way to
       know. [F03][F04]
```

Words: 64.

---

### SC 21 · Inside the index · 10:30–11:10 (40 s) · E4

**Changes:** the index range scan treats an impossible comparison as possible.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 21A | 10:30 | 8 | The left half's label `INDEX i0 ON t0 (c0 DESC)` [F05] lifts into a stack of cards: root page, one leaf page (V8). Graphite sans label, fixed to the frame: `SCHEMATIC — NOT A PAGE DUMP`. | **C4 tilt and descent, the only depth move in the film**: 7 s. The camera tilts off the plane and descends through the root card to the leaf. It stops when the leaf entry `0` is centred. It reveals that the index is a separate structure with its own route to the row. | **C4** from SC 20 | — | Paper slide S04, lower in pitch (only use). M3 continues. |
| 21B | 10:38 | 32 | On the leaf: entry `0`. Two serif annotations print beside it. In blue: `correct range: none — no unsigned value equals a negative number`. In ink: `range used: includes the entry — row returned`. Graphite underline (V11 #3) under the second annotation's "includes". Citation: `MYSQL #110125 · BUG REPORT`. | Locked at depth. | Continuous | **T5: time jump forward**, from the moment of the scan to the bug's record | Print ticks. M3 is cut with the picture at 11:10. |

**V.O.**

```
10:31  The only difference is the index, so go inside it.
10:36  With an index, MySQL can avoid checking every row. It works out the
       range of index entries that could match, and reads only those. [F24]
10:46  A negative number can never equal an unsigned column, so the correct
       range here is empty. MySQL's range scan treated the comparison as
       possible, and came back with the row. [F23][F24]
10:59  The raw copy has no index, and so no range to get wrong.
```

Words: 77.

---

### SC 22 · S1, 8.0.x, 26.7.0 · 11:10–11:50 (40 s) · E5

**Changes:** the bug is rated critical, affects every 8.0.x release, is fixed in 26.7.0,
and lives in a deprecated type.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 22A | 11:10 | 40 | Flat again (the descent ends with a cut, not a reverse move). A record card in sans and serif, printing one line every ~5 s, faster than anywhere else in the film:<br>`MYSQL #110125`<br>`SEVERITY  S1 (CRITICAL)`<br>`AFFECTED  every 8.0.x release — 8.0.32 pinned here`<br>`FIXED IN  26.7.0`<br>`DOUBLE ZEROFILL  deprecated since 8.0.17`<br>`SOURCE  Radar paper's test case`<br>Citation: `MYSQL BUG #110125 · REPRO/README`. | Locked. The burst is carried by the printing, not by the camera. | **T5** from SC 21 | **T2: hard cut into silence**: the turn | Print tick per line, the closest spacing in the film. **No music.** |

**V.O.** (fast register, 155 wpm)

```
11:11  MySQL's developers confirmed it and rated it S1, critical. [F25]
       Every 8.0 release is affected, including the one we pinned. The fix
       arrived in version 26.7.0. [F25]
11:22  Part of the reason it lasted is where it lives. ZEROFILL has been
       deprecated since MySQL 8.0.17, so this is a corner that new schemas
       are told to avoid and older schemas may still contain. [F26]
11:34  We kept it because the paper's test case uses it. The underlying fault
       is an indexed unsigned double compared against a negative constant.
       [F26] It took a copy without the index to expose a bug that lives in
       the index.
```

Words: 99.

---

## THE TURN

### SC 23 · No query left · 11:50–12:30 (40 s) · E1 · silence 6 s · **hard moment 4**

**Changes:** for transactions the oracle becomes a set of allowed outcomes, not one
equal answer.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 23A | 11:50 | 6 | Hard cut from the busiest frame in the film to the List (V5 #3, 56 pt, centred): `1  how a query is written` / `2  how a schema was built` / and, printing now, `3  what the data is stored with`. | Locked. | **T2** from SC 22 | — | Print tick, then **6 s silence** (room tone only). The sharpest drop in sound in the film. |
| 23B | 11:56 | 34 | Line 4 prints slowly. First `4  when it ran` appears; 3 s later a graphite qualifier prints after it: `— within what isolation allows`. The whole List holds. | Locked. | Continuous | **T1: register change**. The page becomes a timeline. | Print tick for line 4; a second, softer tick for the qualifier |

**V.O.** (slow register, 120 wpm)

```
11:50  [—6 s silence—]
11:56  Three entries, one shape: hold the question fixed, change
       something nobody can see, compare.
12:04  The fourth has no single question to hold. Two transactions overlap,
       and the order they overlap in is allowed to change the result, but
       only within limits.
12:16  So the oracle stops asking "is it the same?" and starts asking "was it
       allowed?"
12:23  [—to 12:30—]
```

Words: 56.

**Why this is hard.** Everything up to here has trained the audience to expect equality.
The turn has to break that training without making the first three chapters look naive.
"Within limits" and the qualifier printed after line 4 do that work: the new oracle is
the old idea with a set in place of a single answer. The turn is staged as typography
because it is a change in a definition. A camera move would claim it is a change in
place.

---

## ACT II.4 — WHEN IT RAN (transaction replay) · in real time

The lower-third V10 `TRANSACTION REPLAY · TROC MVCC ORACLE · a6d50e3 · NOT WRITECHECK`
stays on screen from SC 24 to the end of SC 29.

### SC 24 · The cast · 12:30–13:05 (35 s) · E2

**Changes:** the table, the two transactions and the isolation level.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 24A | 12:30 | 15 | mono 28 pt, verbatim from `repro/writecheck_104833.case.txt` [F27]: `CREATE TABLE t(a INT, b INT)` / `INSERT INTO t VALUES(NULL, 1), (2, 2), (NULL, 3)`. Below, a ruled grid with rows numbered 1–3 in sans: `NULL 1` / `2 2` / `NULL 3`. Sans tag: `MYSQL #104833 · TROC TEST CASE`. V10 appears. | Locked. | **T1** from SC 23 | — | Print ticks. V10 arrives without sound. |
| 24B | 12:45 | 20 | Two transaction cards print side by side: `T1 · RC · BEGIN · UPDATE t SET a = 10 · COMMIT` and `T2 · RC · BEGIN · UPDATE t SET b = 20 WHERE a · COMMIT` (mono from the case file, set as cards). | Locked. | Continuous | **Continuity**: the grid compresses into a strip at the bottom of the frame | Print ticks |

**V.O.**

```
12:31  This is Troc's published test case for the fourth bug, replayed with
       Troc's own checker. [F10][F11][F27]
12:38  A table with two columns, a and b, and three rows. Two of the rows have
       no value for a. [F27]
12:46  Transaction one sets a to ten, everywhere. Transaction two sets b to
       twenty wherever a is true, which in MySQL means wherever a is a number
       other than zero. Both run at READ COMMITTED. [F27][F28]
```

Words: 69.

---

### SC 25 · The schedule · 13:05–13:40 (35 s) · E3

**Changes:** `1-1-2-2-1-2` means T2's update starts while T1 is still open, so it has to
wait.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 25A | 13:05 | 35 | A horizontal lane like chart-recorder paper fills the middle of the frame. **The paper moves right to left at a steady pace** (V7 #2, forward). Ticks pass a fixed graphite reading line at the centre, labelled in mono with Troc's step names [F29]: `1-0 BEGIN` · `1-1 UPDATE` · `2-0 BEGIN` · `2-1 UPDATE`. Above the lane in mono: `1-1-2-2-1-2`. The three-row strip sits under the lane. When `1-1` passes the line, every `a` in the strip prints `10`, in graphite (uncommitted). | **Camera locked; the paper moves.** This is the inversion of C1 in SC 10: there the camera travelled over still text, and here time travels past a still camera. | **Continuity** from SC 24 | **Freeze**: the paper stops dead as `2-1` reaches the reading line | Paper slide S04, continuous and quiet, plus a print tick per step |

**V.O.**

```
13:06  The schedule is written one, one, two, two, one, two. Each digit says
       which transaction takes its next step. [F29]
13:14  So: one begins. One updates every row. Two begins. Two tries to update
       too, but the rows it needs have been changed by one and not yet
       committed. [F27][F29]
13:28  After that, one commits and two finishes. But first, two has to
       wait.
```

Words: 60.

---

### SC 26 · The wait · 13:40–13:55 (15 s) · E4 · silence 10 s · **hard moment 5, part 1**

**Changes:** T2's update stops and stays stopped, and Troc's log puts the gap at 2.065 s.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 26A | 13:40 | 4 | The paper has stopped. Above the frozen lane, a sans clock readout (V9) prints `23:17:11.958 · CHECK NEW SCHEDULE` (from the log [F30]). | Locked. | **Freeze** from SC 25 | — | The paper slide cuts off mid-sound. |
| 26B | 13:44 | 2.065 | **The clock runs in real time** from `11.958` to `14.023`. Nothing else in the frame moves. | Locked. | Continuous | — | **Digital silence: 2.065 s**, the first true zero in the film. |
| 26C | 13:46 | 9 | At `14.023` the log line prints whole, in mono: `09/28 23:17:14.023 INFO troc.TxnPairExecutor Thread-0: 2-1: time out` [F30]. Step `2-1` on the lane gains a sans mark `(B)`, Troc's own notation for blocked [F29]. | Locked for 9 s. | Continuous | **T4: evidence handoff**. The timestamp stays fixed while the paper starts moving again. | Print tick, then room tone, with no music for the rest of the chapter. |

**V.O.**

```
13:40  Here is that wait, as Troc's log recorded it. [F30]
13:44  [—2.065 s digital silence—]
13:46  [—room tone to 13:55; the log line holds—]
```

Words: 9.

**Director's note.** The 2.065 s run from the first log line to the timeout line. It is
not a measured lock wait, and the clock labels both of its ends with the log's own words,
so nobody can mistake it for one. Our second capture (`results/*.latest.txt`) shows
2.073 s. The film uses the committed reference capture.

---

### SC 27 · What was allowed · 13:55–14:30 (35 s) · E3

**Changes:** after T1 commits, every `a` is 10, so the oracle expects `b = 20` in every
row.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 27A | 13:55 | 14 | The paper moves again. `1-2 COMMIT` passes the line: the strip's `a` values turn from graphite to ink (committed): `10 · 10 · 10`. Then `2-1` (resumed) and `2-2 COMMIT` pass. | Camera locked, paper moving. | **T4** from SC 26 | — | Paper slide S04, two print ticks |
| 27B | 14:09 | 21 | The lane stops at its end. To the right of the strip, in blue, labelled `ORACLE · MVCC-BASED (TROC)`: mono `FinalState: [10, 20, 10, 20, 10, 20]` [F32], and under it the same state as a blue three-row grid: `10 20` / `10 20` / `10 20`. | Locked. | Continuous | **T7: inversion**. The observed grid is printed over the expected one in SC 28. | Print tick |

**V.O.** (slow register)

```
13:56  Then one commits, and two goes ahead. By now, every a in the table is
       ten. [F29]
14:04  Two's condition holds for every row, so every b should become twenty.
       Troc's checker gets there by its own route, a model of multi-version
       concurrency, and prints the state it expects: ten and twenty, three
       times. [F32]
```

Words: 52.

---

### SC 28 · The Twins · 14:30–15:15 (45 s) · E5 · silence 12 s · **hard moment 5, part 2 · the novel sequence**

**Changes:** rows 1 and 3 had the same history and ended differently, and that final
state is not one the oracle allows.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 28A | 14:30 | 4 | The blue expected grid moves into the background (graphite). The original three-row grid from 24A reprints in ink, with its starting values `NULL 1` / `2 2` / `NULL 3`. Row 2 is set in graphite. | Locked. | **T7** from SC 27 | — | Print tick |
| 28B | 14:34 | 12 | Rows 1 and 3 only. | **C2 push-in #3, the tightest of the three**: 5 s, from the grid to a frame holding only rows 1 and 3. Row 2 stays in the frame, dimmed, because removing it would misrepresent the table. The move reveals that the two rows are identical, and it stops when their four cells are the only values the audience can read. | Continuous | — | Room tone |
| 28C | 14:46 | 29 | Under the observed row labels, mono from the log: `FinalState: [10, 1, 10, 20, 10, 20]` [F31]. The grid updates in one frame (not animated): row 1 `10 1`, row 3 `10 20`. **Cut**: row 1's `b = 1` turns vermilion (V3 #4, the last red in the film). 12 s of silence. At 15:08 the verdict prints in mono, small, under the grid: `Error: Inconsistent final database state` [F33]. | Locked for 29 s. The longest the camera holds still while evidence is on screen. | Continuous | **T6: scale jump out**, into SC 29 | At the red cut: **M1, the last disagreement**. Both notes together and detuned, held for 4 s, then 8 s of room tone. Print tick on the verdict. |

**V.O.** (slow register)

```
14:31  Now look only at rows one and three.
14:36  Both began with no value for a. Both were given a ten by transaction
       one. Both were then tested by transaction two. [F27][F29]
14:46  [—grid updates, red cut, motif; 14:46–14:58, 12 s silence—]
14:58  Row three has its twenty. Row one still has its one. [F31]
15:04  Same history. Two endings. In one table.
15:08  [—verdict prints; no voice to 15:15—]
```

Words: 48.

**Why it is the novel sequence.** Isolation anomalies are usually explained with two
transactions and abstract read/write arrows. This sequence explains nothing about
mechanism. It gives the audience a controlled experiment hidden inside the bug: two rows
with the same initial value, the same writers and the same predicate, which come out
different. Nothing that either transaction reads tells rows 1 and 3 apart: T1 reads
nothing, and T2 reads only `a`, which is `NULL` in both. That is a symmetry
argument, and the audience can check it with their eyes and no knowledge of InnoDB. We
have not seen it framed this way in a database talk, and the brief would not have
predicted it, because it depends on the exact values in this one test case.

---

### SC 29 · What WriteCheck asks · 15:15–15:40 (25 s) · E2

**Changes:** WriteCheck's own oracle compares against a serial schedule. Neither serial
order produces this state. Our replay used Troc's oracle.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 29A | 15:15 | 25 | Pull-back to the two full state vectors: observed (ink, red cell) on the left, oracle (blue) on the right. Under them, in serif (ours, not the machine's), two lines labelled in graphite sans `WORKED BY HAND FROM THE CASE FILE`: `T1 then T2 → [10, 20, 10, 20, 10, 20]` / `T2 then T1 → [10, 1, 10, 20, 10, 3]`. Citation: `CUI ET AL. · PVLDB 2025 · ABSTRACT, §5`. V10 is still on screen. | **C3 pull-back #2**: 4 s, from the twins to the whole state. It reveals the rest of the evidence and the paper the method comes from. It stops when both vectors and both hand-worked lines are in frame. | **T6** from SC 28 | **T5: time jump** to our own run. V10 leaves on this cut. | Room tone |

**V.O.**

```
15:16  WriteCheck asks a simpler question still: does a serial run of the same
       transactions produce this state? [F34]
15:23  One, then two: every b is twenty. Two, then one: rows one and three
       keep their old b. The observed state is neither. [F35]
15:33  We worked that out by hand. The replay itself used Troc's oracle.
       [F10]
```

Words: 52.

---

## ACT III — SYNTHESIS

### SC 30 · The fifth comparison · 15:40–16:20 (40 s) · E3 · silence 2 s

**Changes:** `PASS: 4/4` is itself an agreement, and it only shows that the reports
reproduce.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 30A | 15:40 | 12 | Paper. Four mono lines print in order, one every 2 s, each shortened with `[…]` before it [F36]: `PASS: MySQL #111241 reproduced.` / `PASS: MySQL #114904 reproduced.` / `PASS: MySQL #104833 reproduced (runner exit=…).` / `PASS: MySQL #110125 reproduced.` | Locked. | **T5** from SC 29 | — | Four print ticks, evenly spaced: the most regular rhythm in the film |
| 30B | 15:52 | 28 | The final line prints, larger (40 pt), **in ink, not green**: `PASS: 4/4 representative MySQL bugs reproduced on MySQL 8.0.32.` [F37] Held for 2 s in silence before the voice. | Locked. | Continuous | **T4: evidence handoff**. The `4` of `4/4` stays in place, and everything else changes. | Print tick, 2 s room tone |

**V.O.**

```
15:52  [—2 s silence—]
15:54  This is the line our suite prints at the end, and it is the same move
       once more. Each bug report is a claim about MySQL. Our scripts are a
       second execution of it, on a pinned version, and they agreed. [F37]
16:08  Agreement proves less than disagreement. [R1] This line says four
       reports reproduce. It doesn't measure the tools.
```

Words: 57.

---

### SC 31 · Numbers that don't add · 16:20–16:50 (30 s) · E2

**Changes:** the papers' counts are not comparable and do not rank databases.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 31A | 16:20 | 18 | The `4` stays. Four boxes print in a row, in serif with sans labels: `CODDTEST · 45 bugs, 24 logic · 5 DBMSs` [F38] / `DDLCHECK · 34 bugs, 29 previously unknown · 6 DBMSs` [F39] / `WRITECHECK · 22 violations, 11 new critical · 6 DBMSs` [F34] / `RADAR · not quoted — not checked for this film`. Between the boxes, `+` signs print (V14). | Locked. | **T4** from SC 30 | — | Print ticks |
| 31B | 16:38 | 12 | **Cut**: the same frame without the `+` signs. Nothing else changes. | Locked. | Hard cut within the scene (the only joke in the film's grammar) | **T1**. The List returns at full size. | **M4 "Open list"** enters at 16:40 |

**V.O.** (fast register)

```
16:21  The papers report their own totals: forty-five bugs for CODDTest,
       thirty-four for DDLCheck, twenty-two violations for WriteCheck.
       [F34][F38][F39]
16:29  They come from different databases, different tools, different
       experiments, different definitions of a bug. They don't add up, and
       they don't rank anything.
16:38  Four bugs on MySQL isn't evidence that MySQL is unusually broken.
       It's evidence that four oracle designs find real disagreements.
```

Words: 60.

---

### SC 32 · The open list · 16:50–17:15 (25 s) · E3 · silence 5 s

**Changes:** the list has a blank fifth line, so the method works as a template.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 32A | 16:50 | 25 | The List (V5 #4), 72 pt. Four lines, as in SC 23, qualifier included. A fifth numeral `5` prints, followed by an empty line outlined in blue. | **C3 pull-back #3, the widest framing in the film**: 5 s. It starts tight on line 4 and pulls back until all five lines fill the frame. It reveals that the list has room for another line, and it stops when the blank line is in frame. | **T1** from SC 31 | **T3: match on token**. The blank blue line becomes the empty slot in SC 33. | Print tick on `5`. M4 resolves on A at 17:10, then 5 s of room tone. |

**V.O.**

```
16:51  Each of these tools is an entry on a list of things that should not
       matter. The list isn't finished. Every entry anyone adds is a new way
       to test a database without knowing the answer.
17:10  [—5 s silence—]
```

Words: 36.

---

## FINAL IMAGE

### SC 33 · One answer, again · 17:15–17:50 (35 s) · E1 · silence 21 s

**Changes:** every answer the audience has had from a database arrived without a second
one.

| Shot | Time | Dur | On screen | Camera — and why | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 33A | 17:15 | 35 | The cold-open layout (V6 #3), inverted. Left: `MYSQL 8.0.32`, then mono `SELECT VERSION();` and its answer `8.0.32`. Our scripts run this query to record the version, and its answer is printed whole: nobody types it [F01]. Right: the blue outline of the empty line from SC 32, now an empty pane the size of the left one, with nothing in it. | **Locked for 35 s, the longest hold in the film.** The camera does not move toward the empty pane, because moving there would suggest something is coming. | **T3** from SC 32 | **Hard cut** to the end card. No fade. | 17:17: **M1, single note. The second note never comes.** See `06_sound.md`. |

**V.O.**

```
17:15  [—2 s silence; the single note sounds at 17:17 and decays by 17:21—]
17:21  Every answer you have had from a database arrived like this one:
       alone.
17:27  You trusted it because nothing told you not to.
17:31  [—17:31–17:50: room tone; 2 s digital silence at 17:48–17:50—]
```

Words: 22.

**Why this ending.** The final query is the most ordinary one in the project, and its
answer is almost certainly right. The image does not accuse it of anything. It shows what
the audience can now see that they couldn't see in SC 01: the place where a second
answer would go. It does not recap and does not thank anyone, and the last sound is the
missing note.

---

### SC 34 · End card · 17:50–18:00 (10 s) · E1 · silence 10 s

| Shot | Time | Dur | On screen | Camera | Cut in | Cut out | Sound |
|---|---|---|---|---|---|---|---|
| 34A | 17:50 | 10 | Graphite sans on paper, left-aligned:<br>`SOURCES` Zhang & Rigger, *Constant Optimization Driven Database System Testing*, PACMMOD/SIGMOD 2025 · Song et al., *Detecting Schema-Related Logic Bugs in Relational DBMSs via Equivalent Database Construction*, PVLDB 2025 · Song et al., *Detecting Metadata-Related Logic Bugs in Database Systems via Raw Database Construction*, PVLDB 2024 · Cui et al., *Simple Testing Can Expose Most Critical Transaction Bugs*, PVLDB 2025<br>`BUGS` MySQL #111241 · #114904 · #110125 · #104833 (via Troc test case)<br>`PINS` MySQL 8.0.32 · Troc a6d50e3f596b356137d2f8c3c8b31a61bf7fe2c5<br>`RUN` `./scripts/run_all.sh`<br>`[AUTHORS] · CSI 5137 · University of Ottawa · 7 December 2026` | Locked. | **Hard cut** | **Hard cut** to the Q&A board (`07_qa.md`) | Room tone to 17:58, then 2 s digital silence |

No V.O. Reading time: the card holds 10 s. It is not meant to be read in full during the
screening, and it stays available as Q&A drawer 0.

---

## Totals

| Act | Scenes | Words |
|---|---|---|
| Cold open | 01–03 | 63 |
| I | 04–07 | 300 |
| II.1 CODDTest | 08–12 | 255 |
| II.2 DDLCheck | 13–17 | 267 |
| II.3 Radar | 18–22 | 336 |
| Turn | 23 | 56 |
| II.4 Transactions | 24–29 | 290 |
| III | 30–32 | 153 |
| Final | 33–34 | 22 |
| **Total** | | **1,742** |

The per-scene counts above replace the word budgets drafted in `02_timing.md`, which has
been updated to match. Each scene's narration was checked against its own spoken window,
not against the film average: no standard-register scene goes over 140 wpm, and the
fast-register scenes (SC 22, SC 31) stay at or under 155 wpm. The check is in
`08_audit.md` §5.
