# Fact ledger — v2 (live talk)

Every factual claim in `04_script.md`, mapped to its source. `[Gnn]` tags are listed at
the end of each scene in the script. The v1 ledger (F-numbers, for the film) is in
`v1_film/05_fact_ledger.md`.

**Source tiers.**

- **R** = a result file captured by our scripts (`results/*.txt`).
- **S** = a script or case file in this repository.
- **P** = a paper. PDFs are in `obsidian/PDFs/`; Radar is public at
  https://www.vldb.org/pvldb/vol17/p1884-song.pdf. Sections below were checked against
  extracted text on 2026-12-05.
- **D** = our own documentation (`README.md`, `repro/README.md`).
- **E** = external reference (the MySQL manual, a bug tracker), still to be checked.

| ID | Claim (as spoken or shown) | Scene | Source | Tier |
|---|---|---|---|---|
| G01 | Runs on MySQL 8.0.32 in Docker; `SELECT VERSION()` → `8.0.32` | S01, S04, S26 | `results/*.txt` `version=8.0.32`; `compose.yaml`; `repro/*.sh` | R, S |
| G02 | The opening query text, and its answer `1` on the indexed table | S01 | `repro/radar_110125.sh` (`QUERY`); `results/radar_110125.txt` `indexed_rows=1` | S, R |
| G03 | Logic bugs: the query runs, the result is silently wrong | S02 | CODDTest abstract ("silently produce incorrect results"); WriteCheck §3, Finding 1 ("silent failures") | P |
| G04 | No oracle for generated queries; tools generate queries automatically | S02 | WriteCheck abstract ("we lack an effective test oracle"); CODDTest §4; Radar §3.2 (generation based on SQLancer) | P |
| G05 | All four papers compare two executions that must agree. The general technique is called metamorphic testing | S03 | Each abstract. The term is the standard one in software testing. If asked, we say the papers frame themselves as test oracles for logic bugs (CODDTest keywords). | P, E |
| G06 | Four papers: CODDTest (SIGMOD 2025), DDLCheck (VLDB 2025), Radar (VLDB 2024), WriteCheck (VLDB 2025) | S04–S19 | `papers/README.md`; paper headers | P |
| G07 | One real MySQL bug per paper, rebuilt in Docker on 8.0.32; results on slides came from that server | S04 | `README.md`; `results/*.txt`; `scripts/run_all.sh` | D, R |
| G08 | CODDTest takes its idea from compiler constant folding | S05 | CODDTest abstract | P |
| G09 | Run the fixed-value piece alone (auxiliary query), paste the result back (folded query), and expect the same result | S05 | CODDTest §3.1 | P |
| G10 | Row-dependent pieces: compute per row, keep a mapping, swap it in; this covers correlated subqueries | S06 | CODDTest §3.2 ("each row… represents a map entry"; Listing 2, correlated subquery) | P |
| G11 | `t0(c0 BOOL)`, one row `true`; `MIN(t0.c0)` = `1` | S07 | `repro/coddtest_111241.sh`; `results/coddtest_111241.txt` `folded_value=1` | S, R |
| G12 | The two queries share 129 + 4 = 133 characters ("about 130") and differ only at the end | S07 | Character diff of the two strings in `repro/coddtest_111241.sh` | S |
| G13 | Folded returns the row; original returns nothing | S07 | `results/coddtest_111241.txt` `constant_form=1`, `subquery_form=<empty>` | R |
| G14 | About four months, on and off; SQLite, MySQL, CockroachDB, DuckDB, TiDB; 45 previously unknown bugs, 24 logic; most via non-correlated subqueries, their initial focus | S08 | CODDTest abstract; §4.1 ("intermittently ran… four months"; "non-correlated subqueries were our initial test focus") | P |
| G15 | DDLCheck asks whether the DDL history matters for an equivalent schema | S09 | DDLCheck abstract; §1 | P |
| G16 | Insert fails: `ERROR 1452 … REFERENCES `t0`` | S10 | `results/ddlcheck_114904.txt` | R |
| G17 | `SHOW CREATE TABLE` says `REFERENCES `t2``; no table `t0` exists after the rename | S10 | `results/ddlcheck_114904.txt`; `repro/ddlcheck_114904.sh` | R, S |
| G18 | The three statements, including `ALGORITHM COPY` | S11 | `repro/ddlcheck_114904.sh`; DDLCheck Listing 4 | S, P |
| G19 | ◆ "MySQL doesn't properly refresh its internal schema information after you rename a table that a foreign key points to" | S11 | DDLCheck §4.3, Listing 4 ("MySQL does not promptly refresh schema-related information after renaming a table that is referenced by a FOREIGN KEY constraint") | P |
| G20 | The directly built schema accepts the insert | S12 | `results/ddlcheck_114904.txt` `direct_schema_inserted_value=1` | R |
| G21 | Generate a complex DDL sequence, synthesise a CREATE-only one, run the same statements on both | S12 | DDLCheck abstract | P |
| G22 | ◆ 20 of the 21 schema bugs analysed were triggered by the complex sequence | S12 | DDLCheck §4 ("Among 21 schemaBugs, 20… are triggered by complex DDL sequences") | P |
| G23 | A graph of table-structure changes avoids testing similar histories; 34 bugs, 29 new, six DBMSs; MariaDB had a similar rename/foreign-key bug (MDEV#34105) | S12 | DDLCheck §3.5 (DSTG); abstract; §4.3 Listing 3 | P |
| G24 | Radar, DDLCheck, WriteCheck and Troc all come from the Institute of Software, Chinese Academy of Sciences, Beijing | S13, S19, S21 | Author affiliations in each paper; DDLCheck footnote ("University of CAS, Beijing"); Radar reference [38] (Troc authors) | P |
| G25 | Metadata = indexes, constraints and similar. A raw copy keeps the data and wipes the metadata, then the same query runs on both; a difference means a bug in a metadata-related optimisation | S13 | Radar abstract; §2.2 | P |
| G26 | Demo output `indexed_rows=1`, `raw_rows=0` | S14 | `repro/radar_110125.sh`; `results/radar_110125.txt` | S, R |
| G27 | One row with value 0; `DOUBLE ZEROFILL`; ZEROFILL makes the column UNSIGNED | S15 | `repro/radar_110125.sh`; MySQL 8.0 manual, numeric attributes | S, E |
| G28 | The constant −1,123,870,957 ("minus 1.1 billion") | S15 | `repro/radar_110125.sh` | S |
| G29 | With an index, MySQL can compute a range of values to read | S16 | MySQL 8.0 manual, "Range Optimization" | E |
| G30 | ◆ The range scan treats the comparison as possible and returns the row | S16 | `repro/README.md`; Radar §4.6.1 (the predicate should evaluate to FALSE, but MySQL returns the row) | D, P |
| G31 | ◆ 1,663 bug reports, about three weeks, 42 unique bugs | S17 | Radar §4.2 | P |
| G32 | ◆ Radar tested MySQL 8.0.32 | S17 | Radar §4.1 ("MySQL 8.0.32, SQLite 3.41.0…") | P |
| G33 | ◆ MySQL rated this bug Critical; fixed in 26.7.0 | S17 | Radar §4.2 ("MySQL developers classified 1 bug as Critical"); `repro/README.md` (S1, 26.7.0) — **open check 1** | P, D |
| G34 | Head to head with DQE, NoREC and TLP: 15 bugs found only by Radar | S17 | Radar §4.4.2 ("15 metaBugs were only detected by Radar") | P |
| G35 | What a transaction is; isolation levels; READ COMMITTED sees only committed data | S18 | Course material; MySQL 8.0 manual, "Transaction Isolation Levels" | E |
| G36 | WriteCheck, VLDB 2025, from the same group | S19 | WriteCheck header | P |
| G37 | ◆ 35 critical transaction bugs from six DBMSs; 91.4% silent; almost all triggerable with ≤5 transactions of ≤5 statements | S19, S24 | WriteCheck abstract; §3 Findings 1 and 4 | P |
| G38 | Only the final state is compared with a serial ("taking turns") execution, which is write-specific serializability | S19 | WriteCheck abstract | P |
| G39 | ◆ "Whoever committed first goes first" infers the serial order, and works for every violation studied, with no expected answer needed | S20 | WriteCheck §3, Finding 2 (First Commit/Rollback First Scheduled) | P |
| G40 | ◆ The #104833 report is restricted; we used Troc's public test case and Troc's checker, not WriteCheck's | S21 | `README.md`; `repro/README.md`; `results/writecheck_104833.txt` | D, R |
| G41 | Troc is an earlier tool from the same group (ICSE 2023) | S21 | Radar reference [38]: Dou, Cui, … Song, … "Detecting Isolation Bugs via Transaction Oracle Construction", ICSE 2023 | P |
| G42 | Table `t(a,b)` with rows (NULL,1), (2,2), (NULL,3); T1 `SET a = 10`; T2 `SET b = 20 WHERE a`; both READ COMMITTED; `WHERE a` holds for non-zero values | S21 | `repro/writecheck_104833.case.txt`; MySQL manual, logical operators | S, E |
| G43 | T2's update blocks while T1 is uncommitted, then continues after T1 commits | S22 | `results/writecheck_104833.txt` (`Order: … 2-1(B), 1-2, 2-1, 2-2`) | R |
| G44 | ◆ About two seconds between the schedule starting and "2-1: time out" (2.065 s; 2.073 s in the later run) | S22 | `results/writecheck_104833.txt`; `results/writecheck_104833.latest.txt` | R |
| G45 | After T1 commits every `a` = 10, so every `b` should be 20 (Troc's oracle `[10,20,10,20,10,20]`) | S23 | `results/writecheck_104833.txt` (MVCC-based oracle FinalState) | R |
| G46 | ◆ Observed: third row b = 20, first row b = 1. Nothing either transaction reads tells the two rows apart | S23 | `results/writecheck_104833.txt` `FinalState: [10, 1, 10, 20, 10, 20]`; reasoning: T1 has no predicate and T2 reads only `a`, equal in both rows | R + reasoning |
| G47 | ◆ In commit order (T1 then T2) every b is 20, so the observed state would be flagged by WriteCheck's rule (worked by hand); Troc flags it too | S24 | Hand derivation from G42 + G39; `results/writecheck_104833.txt` "Inconsistent final database state" | derived, R |
| G48 | ◆ WriteCheck: 22 violations on six DBMSs, 11 confirmed as new critical bugs | S24 | WriteCheck abstract | P |
| G49 | (S25 fallback) Insertion order should not change a query's result unless the query asks for an order | S25 | Relational model: results are multisets, and order is only defined by ORDER BY (standard SQL semantics) | E (reasoning) |

## Claims we deliberately do not make

- Why InnoDB skipped the first row in #104833. We did not investigate it.
- Why the subquery form drops the row in #111241. CODDTest's paper does not discuss this
  bug specifically.
- That WriteCheck itself found #104833. It came from Troc's test case.
- That any count compares tools or databases (said out loud in S24).
- Exact filing dates, or how long a bug stayed open.
- That #111241 appears in the CODDTest paper. It is the MySQL example our repository
  pairs with CODDTest's method.

## Open checks before presenting

1. **G33:** confirm on https://bugs.mysql.com/bug.php?id=110125 that the fix version is
   26.7.0. (Radar confirms one MySQL bug was classified Critical, and our README says
   it is this one.)
2. **G27, G29, G35, G42:** confirm the MySQL manual sections.
3. **G05:** if the professor asks whether this is metamorphic or differential testing,
   see `07_qa.md` Q11.
