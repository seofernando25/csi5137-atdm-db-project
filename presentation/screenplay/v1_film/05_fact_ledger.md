# Phase 5 (appendix) — Fact ledger

Every factual claim in the narration or on screen, mapped to its source. `[Fnn]` tags in
`04_screenplay.md` point here. Paths are relative to the repository root.

**Source tiers.**

- **R** = a result file captured by our scripts.
- **S** = a script or case file in this repository.
- **P** = a paper. The PDFs are in `obsidian/PDFs/`; Radar's is not stored locally, and its
  citation comes from `README.md` and `papers/README.md`.
- **D** = repository documentation written by us (`README.md`, `repro/README.md`).
- **E** = external documentation, checked before recording.

A claim sourced only to D or E is weaker than R or S, and is listed under "Open checks"
until verified.

| ID | Claim as used | Where used | Source | Tier |
|---|---|---|---|---|
| F01 | All reproductions run against MySQL 8.0.32 in Docker. Our scripts run `SELECT VERSION();` | SC 01, 07, 33, 34 | `results/*.txt` line `version=8.0.32`; `compose.yaml`; `repro/*.sh` (`SELECT VERSION();`) | R, S |
| F02 | Cold-open query text, exactly: `SELECT COUNT(*) FROM t0 WHERE (IFNULL(-1123870957, '')) IN (t0.c0);` | SC 01, 18, 19, 20 | `repro/radar_110125.sh`, variable `QUERY` | S |
| F03 | The indexed database returns `1` | SC 01, 18, 20 | `results/radar_110125.txt`: `indexed_rows=1` | R |
| F04 | The raw copy returns `0` | SC 19, 20 | `results/radar_110125.txt`: `raw_rows=0` | R |
| F05 | Table `t0 (c0 DOUBLE ZEROFILL)`, index `i0 ON t0 (c0 DESC)` on the indexed copy only, one row with value `0` in both | SC 19, 20, 21 | `repro/radar_110125.sh` | S |
| F06 | Logic bugs make DBMSs "silently produce incorrect results" | SC 04 | CODDTest abstract (P) | P |
| F07 | Testing these systems lacks an oracle for the correct result. Generators produce queries automatically | SC 02, 05 | WriteCheck abstract: "we lack an effective test oracle"; CODDTest keywords "test oracle"; CODDTest §4 and DDLCheck §3.2 describe automated generation | P |
| F08 | The four papers, their authors and venues; all four compare two executions that must agree | SC 06, 07, 34 | `papers/README.md`; `README.md` (Papers table); each paper's abstract | P, D |
| F09 | We reproduced one representative bug per paper; we did not rerun the papers' campaigns or evaluations | SC 07 | `README.md` ("reproduces representative bugs"); `AGENTS.md` ("these demos do not replicate the papers' full evaluations") | D |
| F10 | The #104833 replay uses Troc's test case and Troc's MVCC-based oracle, not WriteCheck. Troc pinned at `a6d50e3f596b356137d2f8c3c8b31a61bf7fe2c5` | SC 07, 24, 29, 34 | `repro/README.md` ("Transaction replay", "Troc version"); `results/writecheck_104833.txt` ("MVCC-based oracle") | D, R |
| F11 | Troc is an earlier tool. The #104833 tracker entry is restricted, so the public test case is Troc's | SC 07, 24 | WriteCheck §8 and evaluation cite Troc [39] as prior work; `README.md` ("currently restricted") | P, D |
| F12 | CODDTest is inspired by compiler constant folding and propagation | SC 08 | CODDTest abstract | P |
| F13 | CODDTest runs the fixed-value part alone (auxiliary query A), substitutes the result (folded query F), and the original O and F must agree. A non-correlated subquery counts as an independent expression | SC 08, 09 | CODDTest §3.1 "Folding Independent Expressions" | P |
| F14 | `CREATE TABLE t0(c0 BOOL); INSERT INTO t0 VALUES (true);` `SELECT MIN(t0.c0) FROM t0` returns `1`. MySQL stores BOOL as TINYINT(1), true = 1 | SC 09, 11 | `repro/coddtest_111241.sh`; `results/coddtest_111241.txt`: `folded_value=1`; MySQL manual, "Numeric Data Type Syntax" (BOOL is a synonym for TINYINT(1)) | S, R, E |
| F15 | Folded form returns the row (`1`); original (subquery) form returns nothing | SC 10, 11 | `results/coddtest_111241.txt`: `constant_form=1`, `subquery_form=<empty>` | R |
| F16 | The two queries share their first 129 and last 4 characters, and differ only in `(1)` (3 characters) versus `SELECT MIN(t0.c0) FROM t0 ` (26 characters) | SC 10 | Computed from the two query strings in `repro/coddtest_111241.sh` (character diff, 2026-12-05) | S |
| F17 | DDL history: `CREATE TABLE t0 (c2 FLOAT8, PRIMARY KEY (c2))`; `CREATE TABLE t1 (c1 FLOAT8 UNIQUE, FOREIGN KEY (c1) REFERENCES t0(c2) ON UPDATE CASCADE)`; `ALTER TABLE t0 RENAME AS t2, ALGORITHM COPY`; `INSERT INTO t2 (c2) VALUES (1)`; then `INSERT INTO t1 (c1) VALUES (1)`. After the rename no table `t0` exists | SC 13, 14 | `repro/ddlcheck_114904.sh` | S |
| F18 | `SHOW CREATE TABLE t1` reports `REFERENCES `t2``. Read with F19, something in the server still uses the old name | SC 13, 14 | `results/ddlcheck_114904.txt`: `visible_schema=`; `repro/README.md` ("error still refers to stale table t0") | R, D |
| F19 | The insert fails with `ERROR 1452 (23000) … REFERENCES `t0` (`c2`) …` | SC 13, 14 | `results/ddlcheck_114904.txt`: `evolved_insert_error=` | R |
| F20 | The same final schema created directly accepts the insert; value `1` is stored | SC 15 | `repro/ddlcheck_114904.sh` (direct build); `results/ddlcheck_114904.txt`: `direct_schema_inserted_value=1` | S, R |
| F21 | DDLCheck generates a complex DDL sequence `seq_gen`, synthesises a CREATE-only `seq_syn` with the same schema, runs the same SQL on both databases and treats any discrepancy as a schema-related logic bug | SC 16 | DDLCheck abstract; §3 (`genSeq` grammar) | P |
| F22 | Radar copies the data without the metadata and runs the same query text on both databases | SC 19 | Radar title ("…via Raw Database Construction", PVLDB 2024); `repro/README.md` ("Radar compares two databases that hold the same data but different metadata") | P, D |
| F23 | ZEROFILL makes a numeric column UNSIGNED. A negative number can never equal an unsigned value | SC 20, 21 | MySQL 8.0 manual, "Numeric Data Type Attributes" (ZEROFILL adds UNSIGNED) | E |
| F24 | With an index, MySQL's range access works out a range of index entries to read. In #110125 the index range scan treats the out-of-range comparison as possible instead of impossible | SC 21 | MySQL 8.0 manual, "Range Optimization" (general); `repro/README.md` (bug-specific) | E, D |
| F25 | #110125 is rated S1 (Critical), affects every 8.0.x release including 8.0.32, and is fixed in 26.7.0 | SC 22 | `repro/README.md`; bug page https://bugs.mysql.com/bug.php?id=110125 — **open check 1** | D (E pending) |
| F26 | `DOUBLE ZEROFILL` is deprecated since 8.0.17, which is part of why the report stayed open. The paper's test case uses it. The underlying fault is an indexed unsigned DOUBLE compared against a negative string-typed constant | SC 22 | `repro/README.md`; MySQL 8.0 manual (ZEROFILL deprecation note) | D, E |
| F27 | Troc case: `CREATE TABLE t(a INT, b INT)`; rows `(NULL,1),(2,2),(NULL,3)`; T1 `UPDATE t SET a = 10` at RC; T2 `UPDATE t SET b = 20 WHERE a` at RC; schedule `1-1-2-2-1-2` | SC 24, 25, 28 | `repro/writecheck_104833.case.txt`; `results/writecheck_104833.txt` (transaction listing) | S, R |
| F28 | In MySQL, `WHERE a` holds when `a` is non-zero and non-NULL | SC 24 | MySQL 8.0 manual, "Logical Operators" (non-zero is true, NULL is unknown) | E |
| F29 | Troc's step names (`1-0` = T1 BEGIN, …). Executed order `[1-0, 1-1, 2-0, 2-1(B), 1-2, 2-1, 2-2]`, where `(B)` marks the blocked step | SC 25, 26, 27, 28 | `results/writecheck_104833.txt`: `Order:` line | R |
| F30 | Log timestamps `23:17:11.958` ("Check new schedule") and `23:17:14.023` ("2-1: time out"), a 2.065 s gap. The later capture shows 2.073 s | SC 26 | `results/writecheck_104833.txt`; `results/writecheck_104833.latest.txt` (`20:01:38.906` → `20:01:40.979`) | R |
| F31 | Observed final state `[10, 1, 10, 20, 10, 20]`, so row 1 = (10, 1) and row 3 = (10, 20) | SC 28 | `results/writecheck_104833.txt`: first `FinalState:` | R |
| F32 | MVCC-based oracle final state `[10, 20, 10, 20, 10, 20]` | SC 27 | `results/writecheck_104833.txt`: "MVCC-based oracle result … FinalState" | R |
| F33 | Verdict `Error: Inconsistent final database state` | SC 28 | `results/writecheck_104833.txt`, last line | R |
| F34 | WriteCheck: write-specific serializability means a concurrent schedule should give the same final state as a corresponding serial schedule. Empirical study of 35 critical transaction bugs from six DBMSs. 22 violations found on six DBMSs, 11 confirmed as new critical bugs | SC 29, 31 | WriteCheck abstract; §5 "Detecting WSS Violations" | P |
| F35 | Serial T1;T2 gives `[10,20,10,20,10,20]`. Serial T2;T1 gives `[10,1,10,20,10,3]`. The observed state matches neither | SC 29 | Worked by hand from F27 (labelled on screen as hand-worked). T2 first: `WHERE a` holds only for row 2, then T1 sets every `a` = 10 | S (derived) |
| F36 | Per-bug PASS lines, as printed by the runners | SC 30 | `repro/*.sh` `echo "PASS: …"` lines; `results/*.txt` | S, R |
| F37 | Final suite line `PASS: 4/4 representative MySQL bugs reproduced on MySQL 8.0.32.` | SC 30 | `scripts/run_all.sh` (last `echo`) | S |
| F38 | CODDTest: 45 unique previously unknown bugs in five DBMSs, 24 of them logic bugs | SC 31 | CODDTest abstract | P |
| F39 | DDLCheck: 34 bugs in six DBMSs, 29 confirmed previously unknown, 9 fixed | SC 31 | DDLCheck abstract | P |

## Reasoning claims (not empirical)

| ID | Claim | Where used | Justification |
|---|---|---|---|
| R1 | Agreement between two executions proves little: both could be wrong in the same way. Disagreement proves at least one is wrong | SC 06, 30 | Follows from the construction. Two equal outputs are consistent with both being correct or both being wrong, while two unequal outputs cannot both be correct when the executions must agree. No paper is cited for it, because it is logic, not a finding. |
| R2 | In SC 11, the original query is the wrong one | SC 11 | From F14 and F15: the folded query returns the row, so the row satisfies the shared part of the condition, and `1 IN (1)` holds. The original must therefore return it too. |
| R3 | In SC 28, nothing either transaction reads tells rows 1 and 3 apart | SC 28 (director's note) | T1 has no predicate, and T2 reads only `a`, which starts `NULL` in both rows and is set to `10` in both by T1 (F27). |

## Claims the film deliberately does not make

- **Any root cause beyond the cited one-line descriptions.** We do not explain why
  InnoDB skipped row 1 (#104833), why the subquery form drops the row (#111241), or which
  cache holds the stale `t0` name (#114904). We did not establish any of these.
- **That our runs evaluate the tools.** We ran four reproductions, not detection
  campaigns.
- **That WriteCheck found #104833.** The test case is Troc's.
- **That bug counts compare tools or databases.** SC 31 exists to rule that out.
- **Radar's bug total.** The Radar PDF is not in the repository, so the film does not
  quote a figure it has not checked.
- **A date for when any bug was filed**, or how long one stayed open in years. "Stayed
  open for years" in `repro/README.md` is reduced in the film to "lasted", with
  deprecation given as part of the reason.

## Open checks before recording

1. **F25.** Open https://bugs.mysql.com/bug.php?id=110125 and confirm severity S1 and the
   26.7.0 fix version. If either differs, change SC 22's card and narration. Nothing else
   depends on it.
2. **F14, F23, F24, F26, F28.** Confirm the MySQL manual sections named above. If a
   section has moved, update the ledger, not the film.
3. **F30.** If the recording machine produces a fresh run, keep the reference capture's
   timestamps on screen. Do not re-time SC 26 from a new run.
